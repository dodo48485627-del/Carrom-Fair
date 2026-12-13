import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  limit,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

export interface BotBrainState {
  v: number;
  locked: boolean;
  shotsObserved: number;
  avgPower: number;
  powerSpread: number;
  breakPower: number;
  cutPref: number;
  bankRate: number;
  pocketRate: number;
  foulRate: number;
  aggression: number;
  avgThinkMs: number;
  avgAimMs: number;
  updatedAtMs: number;
}

export interface CloudGameState {
  uid: string;
  email?: string;
  photoURL?: string;
  displayName: string;
  avatarId: string;
  frameId: string;
  coins: number;
  gems: number;
  xp: number;
  level: number;
  matchesPlayed: number;
  wins: number;
  winStreak: number;
  bestStreak: number;
  coinsEarned: number;
  tokens: number;
  lang: 'en' | 'bn' | 'hi' | 'ar';
  equippedStriker: string;
  powerIndex: number;
  puckIndex: number;
  trailIndex?: number;
  unlockedStrikers: string[];
  strikerLevels: Record<string, number>;
  pieceCounts: Record<string, number>;
  boxes: Array<Record<string, string | number | boolean>>;
  recentMatches: Array<Record<string, string | number | boolean>>;
  settings: {
    sound: boolean;
    music: boolean;
    vibration: boolean;
  };
  botBrain?: BotBrainState;
}

export interface LeaderboardRow {
  uid: string;
  displayName: string;
  photoURL: string;
  avatarId: string;
  frameId: string;
  level: number;
  xp: number;
  wins: number;
  matchesPlayed: number;
  bestStreak: number;
  coinsEarned: number;
}

const VALID_LANGS = new Set(['en', 'bn', 'hi', 'ar']);

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function cleanId(val: unknown, maxLen: number, fallback: string): string {
  if (typeof val !== 'string') return fallback;
  const cleaned = val.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, maxLen);
  return cleaned || fallback;
}

function cleanText(val: unknown, maxLen: number, fallback: string): string {
  if (typeof val !== 'string') return fallback;
  const cleaned = val.replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, maxLen);
  return cleaned || fallback;
}

function cleanPhotoUrl(val: unknown): string {
  if (typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (trimmed.length > 512) return '';
  return /^https:\/\/.*/.test(trimmed) ? trimmed : '';
}

function cleanIntMap(raw: unknown, maxKeys: number, maxKeyLen: number, maxVal: number): Record<string, number> {
  const out: Record<string, number> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  const entries = Object.entries(raw as Record<string, unknown>);
  for (let i = 0; i < entries.length && Object.keys(out).length < maxKeys; i++) {
    const [k, v] = entries[i];
    const key = cleanText(k, maxKeyLen, '');
    if (!key) continue;
    out[key] = clampInt(v, 0, maxVal, 0);
  }
  return out;
}

function cleanMapArray(
  raw: unknown,
  maxItems: number,
  maxKeysPerItem: number
): Array<Record<string, string | number | boolean>> {
  if (!Array.isArray(raw)) return [];
  const out: Array<Record<string, string | number | boolean>> = [];
  for (let i = 0; i < raw.length && out.length < maxItems; i++) {
    const item = raw[i];
    if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
    const cleanItem: Record<string, string | number | boolean> = {};
    let count = 0;
    for (const [k, v] of Object.entries(item as Record<string, unknown>)) {
      if (count >= maxKeysPerItem) break;
      const key = cleanId(k, 24, '');
      if (!key) continue;
      if (typeof v === 'string') {
        cleanItem[key] = cleanText(v, 64, '');
        count++;
      } else if (typeof v === 'number' && Number.isFinite(v)) {
        cleanItem[key] = Math.round(v);
        count++;
      } else if (typeof v === 'boolean') {
        cleanItem[key] = v;
        count++;
      }
    }
    out.push(cleanItem);
  }
  return out;
}

function sanitizeBotBrain(raw: unknown): BotBrainState | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const b = raw as Record<string, unknown>;
  return {
    v: clampInt(b.v, 1, 100, 1),
    locked: Boolean(b.locked),
    shotsObserved: clampInt(b.shotsObserved, 0, 25, 0),
    avgPower: clampInt(b.avgPower, 150, 980, 580),
    powerSpread: clampInt(b.powerSpread, 30, 350, 145),
    breakPower: clampInt(b.breakPower, 500, 980, 845),
    cutPref: clampInt(b.cutPref, 0, 1000, 460),
    bankRate: clampInt(b.bankRate, 0, 1000, 115),
    pocketRate: clampInt(b.pocketRate, 200, 900, 640),
    foulRate: clampInt(b.foulRate, 0, 300, 45),
    aggression: clampInt(b.aggression, 100, 900, 500),
    avgThinkMs: clampInt(b.avgThinkMs, 400, 8000, 1450),
    avgAimMs: clampInt(b.avgAimMs, 350, 5000, 1180),
    updatedAtMs: clampInt(b.updatedAtMs, 0, 9999999999999, 0),
  };
}

function mergeBotBrains(a?: BotBrainState, b?: BotBrainState): BotBrainState | undefined {
  if (!a) return b;
  if (!b) return a;
  if (a.locked && !b.locked) return a;
  if (b.locked && !a.locked) return b;
  if (a.locked && b.locked) return a.updatedAtMs >= b.updatedAtMs ? a : b;
  if (a.shotsObserved !== b.shotsObserved) {
    return a.shotsObserved > b.shotsObserved ? a : b;
  }
  return a.updatedAtMs >= b.updatedAtMs ? a : b;
}

export function sanitizeStateForCloud(user: User, raw: Record<string, unknown>): CloudGameState {
  const uid = cleanId(user.uid, 128, 'unknown');
  const langRaw = typeof raw.lang === 'string' && VALID_LANGS.has(raw.lang) ? raw.lang : 'en';

  const unlockedRaw = Array.isArray(raw.unlockedStrikers) ? raw.unlockedStrikers : ['Classic'];
  const unlockedSet = new Set<string>();
  for (const item of unlockedRaw) {
    if (unlockedSet.size >= 40) break;
    const s = cleanText(item, 64, '');
    if (s) unlockedSet.add(s);
  }
  if (!unlockedSet.size) unlockedSet.add('Classic');

  const rawSettings =
    raw.settings && typeof raw.settings === 'object' ? (raw.settings as Record<string, unknown>) : {};

  const state: CloudGameState = {
    uid,
    displayName: cleanText(raw.displayName || user.displayName, 48, 'Carrom Player'),
    avatarId: cleanId(raw.avatarId, 32, 'av0'),
    frameId: cleanId(raw.frameId, 32, 'fr0'),
    coins: clampInt(raw.coins, 0, 2000000000, 5000),
    gems: clampInt(raw.gems, 0, 2000000000, 20),
    xp: clampInt(raw.xp, 0, 2000000000, 0),
    level: clampInt(raw.level, 1, 200, 1),
    matchesPlayed: clampInt(raw.matchesPlayed, 0, 1000000, 0),
    wins: clampInt(raw.wins, 0, 1000000, 0),
    winStreak: clampInt(raw.winStreak, 0, 10000, 0),
    bestStreak: clampInt(raw.bestStreak, 0, 10000, 0),
    coinsEarned: clampInt(raw.coinsEarned, 0, 2000000000, 0),
    tokens: clampInt(raw.tokens, 0, 1000000, 0),
    lang: langRaw as 'en' | 'bn' | 'hi' | 'ar',
    equippedStriker: cleanText(raw.equippedStriker, 64, 'Classic'),
    powerIndex: clampInt(raw.powerIndex, 0, 100, 0),
    puckIndex: clampInt(raw.puckIndex, 0, 100, 0),
    trailIndex: clampInt(raw.trailIndex, 0, 100, 1),
    unlockedStrikers: Array.from(unlockedSet),
    strikerLevels: cleanIntMap(raw.strikerLevels, 40, 48, 20),
    pieceCounts: cleanIntMap(raw.pieceCounts, 64, 48, 100000),
    boxes: cleanMapArray(raw.boxes, 5, 4),
    recentMatches: cleanMapArray(raw.recentMatches, 15, 8),
    settings: {
      sound: rawSettings.sound !== false,
      music: rawSettings.music !== false,
      vibration: rawSettings.vibration !== false,
    },
  };

  const botBrain = sanitizeBotBrain(raw.botBrain);
  if (botBrain) state.botBrain = botBrain;

  const photo = cleanPhotoUrl(raw.photoURL || user.photoURL);
  if (photo) state.photoURL = photo;
  if (user.email) state.email = cleanText(user.email, 320, '');

  return state;
}

export type OfflineRewardSource =
  | 'bot_match'
  | 'offline_match'
  | 'event_box'
  | 'token_claim'
  | 'reward'
  | 'initial_migration';

export interface OfflineRewardInput {
  rewardId: string;
  source: OfflineRewardSource;
  coins: number;
  gems: number;
  xp: number;
  wins: number;
  matchesPlayed: number;
  earnedAt: number;
}

export interface OfflineRewardSyncResult {
  claimedIds: string[];
  alreadyClaimedIds: string[];
  totalCoinsAdded: number;
  totalGemsAdded: number;
  cloudState: CloudGameState | null;
}

const VALID_REWARD_SOURCES = new Set<OfflineRewardSource>([
  'bot_match',
  'offline_match',
  'event_box',
  'token_claim',
  'reward',
  'initial_migration',
]);
const REWARD_ID_RE = /^[a-zA-Z0-9_-]{4,64}$/;

function xpNeededForLevel(level: number): number {
  return 100 + Math.max(0, level - 1) * 50;
}

function applyXpAndStats(
  state: CloudGameState,
  deltaXp: number,
  deltaWins: number,
  deltaMatches: number
): CloudGameState {
  let level = clampInt(state.level, 1, 200, 1);
  let xp = clampInt(state.xp, 0, 2000000000, 0) + Math.max(0, deltaXp);
  while (level < 200 && xp >= xpNeededForLevel(level)) {
    xp -= xpNeededForLevel(level);
    level += 1;
  }
  if (level >= 200) {
    xp = Math.min(xp, xpNeededForLevel(200));
  }
  const matchesPlayed = clampInt(state.matchesPlayed + Math.max(0, deltaMatches), 0, 1000000, state.matchesPlayed);
  const wins = clampInt(state.wins + Math.max(0, deltaWins), 0, 1000000, state.wins);
  return {
    ...state,
    level,
    xp: clampInt(xp, 0, 2000000000, 0),
    matchesPlayed,
    wins,
  };
}

function sanitizeOfflineRewards(rawRewards: OfflineRewardInput[]): OfflineRewardInput[] {
  if (!Array.isArray(rawRewards)) return [];
  const seen = new Set<string>();
  const out: OfflineRewardInput[] = [];
  for (const item of rawRewards) {
    if (!item || typeof item !== 'object') continue;
    const rewardId = typeof item.rewardId === 'string' ? item.rewardId.trim() : '';
    if (!REWARD_ID_RE.test(rewardId) || seen.has(rewardId)) continue;
    seen.add(rewardId);
    const source = VALID_REWARD_SOURCES.has(item.source) ? item.source : 'reward';
    const coins = clampInt(item.coins, 0, 100000, 0);
    const gems = clampInt(item.gems, 0, 5000, 0);
    const xp = clampInt(item.xp, 0, 50000, 0);
    const wins = clampInt(item.wins, 0, 1, 0);
    const matchesPlayed = clampInt(item.matchesPlayed, 0, 1, 0);
    const earnedAt = clampInt(item.earnedAt, 0, 9999999999999, Date.now());
    if (coins === 0 && gems === 0 && xp === 0 && wins === 0 && matchesPlayed === 0 && source !== 'initial_migration') {
      continue;
    }
    out.push({ rewardId, source, coins, gems, xp, wins, matchesPlayed, earnedAt });
  }
  return out;
}

export function mergeCloudAndLocal(
  cloud: Partial<CloudGameState> | null,
  local: Record<string, unknown>,
  user: User
): CloudGameState {
  if (!cloud) {
    return sanitizeStateForCloud(user, local);
  }
  const cleanCloud = sanitizeStateForCloud(user, cloud as Record<string, unknown>);
  const cloudHasProgress =
    cleanCloud.matchesPlayed > 0 ||
    cleanCloud.wins > 0 ||
    cleanCloud.level > 1 ||
    cleanCloud.xp > 0 ||
    cleanCloud.coinsEarned > 0 ||
    cleanCloud.coins !== 5000 ||
    cleanCloud.gems !== 20 ||
    cleanCloud.tokens > 0 ||
    cleanCloud.unlockedStrikers.length > 1 ||
    Object.keys(cleanCloud.pieceCounts).length > 0 ||
    cleanCloud.avatarId !== 'av0' ||
    cleanCloud.frameId !== 'fr0';

  const mergedBrain = mergeBotBrains(cleanCloud.botBrain, sanitizeBotBrain(local.botBrain));

  // Prefer cloud account whenever it has any saved progress or wallet changes;
  // only seed a brand-new empty cloud profile from local guest progress.
  const localMatches = clampInt(local.matchesPlayed, 0, 1000000, 0);
  const localLevel = clampInt(local.level, 1, 200, 1);
  const localXp = clampInt(local.xp, 0, 2000000000, 0);
  if (!cloudHasProgress && (localMatches > 0 || localLevel > 1 || localXp > 0)) {
    const out = sanitizeStateForCloud(user, local);
    if (mergedBrain) out.botBrain = mergedBrain;
    return out;
  }
  if (mergedBrain) cleanCloud.botBrain = mergedBrain;
  return cleanCloud;
}

export async function loadCloudUserSave(user: User): Promise<Partial<CloudGameState> | null> {
  const path = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  try {
    const isOnline = typeof navigator === 'undefined' || navigator.onLine !== false;
    if (isOnline) {
      try {
        const serverSnap = await getDocFromServer(userRef);
        return serverSnap.exists() ? (serverSnap.data() as Partial<CloudGameState>) : null;
      } catch (serverErr) {
        const msg = serverErr instanceof Error ? serverErr.message : String(serverErr);
        // If transient offline / unavailable, fall back cleanly to Firestore persistent local cache
        if (
          msg.includes('offline') ||
          msg.includes('unavailable') ||
          msg.includes('network') ||
          msg.includes('Failed to get document from server')
        ) {
          const cachedSnap = await getDoc(userRef);
          return cachedSnap.exists() ? (cachedSnap.data() as Partial<CloudGameState>) : null;
        }
        throw serverErr;
      }
    }
    const cachedSnap = await getDoc(userRef);
    return cachedSnap.exists() ? (cachedSnap.data() as Partial<CloudGameState>) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

let cloudSaveQueue: Promise<unknown> = Promise.resolve();

async function saveCloudStateInternal(user: User, rawState: Record<string, unknown>): Promise<CloudGameState> {
  const path = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);
  const state = sanitizeStateForCloud(user, rawState);
  try {
    const payload: Record<string, unknown> = {
      ...state,
      updatedAt: serverTimestamp(),
    };
    if (!state.photoURL) delete payload.photoURL;
    if (!state.email) delete payload.email;

    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      payload.createdAt = serverTimestamp();
      await setDoc(userRef, payload);
    } else {
      await setDoc(userRef, payload, { merge: true });
    }
    return state;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

async function syncLeaderboardInternal(_state: CloudGameState): Promise<void> {
  // Leaderboard is currently disabled per user instruction.
  return;
}

export function saveCloudState(user: User, rawState: Record<string, unknown>): Promise<CloudGameState> {
  const run = cloudSaveQueue.then(
    () => saveCloudStateInternal(user, rawState),
    () => saveCloudStateInternal(user, rawState)
  );
  cloudSaveQueue = run.catch(() => undefined);
  return run;
}

async function syncOfflineRewardsInternal(
  user: User,
  rawRewards: OfflineRewardInput[],
  localBaselineState?: Record<string, unknown>,
  baselineAlreadyAppliedToLocal = false
): Promise<OfflineRewardSyncResult> {
  const rewards = sanitizeOfflineRewards(rawRewards);
  const result: OfflineRewardSyncResult = {
    claimedIds: [],
    alreadyClaimedIds: [],
    totalCoinsAdded: 0,
    totalGemsAdded: 0,
    cloudState: null,
  };

  if (!rewards.length) {
    return result;
  }

  const userRef = doc(db, 'users', user.uid);
  const CHUNK_SIZE = 12;

  for (let offset = 0; offset < rewards.length; offset += CHUNK_SIZE) {
    const batch = rewards.slice(offset, offset + CHUNK_SIZE);
    const txOutcome = await runTransaction(db, async (tx) => {
      const userSnap = await tx.get(userRef);
      const claimRefs = batch.map((r) => doc(db, 'users', user.uid, 'rewardClaims', r.rewardId));
      const claimSnaps = await Promise.all(claimRefs.map((ref) => tx.get(ref)));

      const freshRewards: OfflineRewardInput[] = [];
      const dupIds: string[] = [];
      batch.forEach((r, idx) => {
        if (claimSnaps[idx].exists()) {
          dupIds.push(r.rewardId);
        } else {
          freshRewards.push(r);
        }
      });

      if (!userSnap.exists()) {
        // Brand-new cloud account: if caller's localBaselineState already includes offline guest rewards,
        // create the profile once and record claim receipts atomically so none of them can replay later.
        const seedState = sanitizeStateForCloud(user, localBaselineState || {});
        let finalState = seedState;
        let addedCoins = 0;
        let addedGems = 0;

        if (!baselineAlreadyAppliedToLocal) {
          let sumCoins = 0;
          let sumGems = 0;
          let sumXp = 0;
          let sumWins = 0;
          let sumMatches = 0;
          for (const r of freshRewards) {
            sumCoins += r.coins;
            sumGems += r.gems;
            sumXp += r.xp;
            sumWins += r.wins;
            sumMatches += r.matchesPlayed;
          }
          addedCoins = sumCoins;
          addedGems = sumGems;
          finalState = applyXpAndStats(
            {
              ...seedState,
              coins: clampInt(seedState.coins + sumCoins, 0, 2000000000, seedState.coins),
              gems: clampInt(seedState.gems + sumGems, 0, 2000000000, seedState.gems),
              coinsEarned: clampInt(seedState.coinsEarned + sumCoins, 0, 2000000000, seedState.coinsEarned),
            },
            sumXp,
            sumWins,
            sumMatches
          );
        }

        const createPayload: Record<string, unknown> = {
          ...finalState,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (!finalState.photoURL) delete createPayload.photoURL;
        if (!finalState.email) delete createPayload.email;

        tx.set(userRef, createPayload);

        for (const r of freshRewards) {
          const claimRef = doc(db, 'users', user.uid, 'rewardClaims', r.rewardId);
          tx.set(claimRef, {
            rewardId: r.rewardId,
            uid: user.uid,
            source: baselineAlreadyAppliedToLocal ? 'initial_migration' : r.source,
            coins: baselineAlreadyAppliedToLocal ? 0 : r.coins,
            gems: baselineAlreadyAppliedToLocal ? 0 : r.gems,
            xp: baselineAlreadyAppliedToLocal ? 0 : r.xp,
            wins: baselineAlreadyAppliedToLocal ? 0 : r.wins,
            matchesPlayed: baselineAlreadyAppliedToLocal ? 0 : r.matchesPlayed,
            earnedAt: r.earnedAt,
            claimedAt: serverTimestamp(),
          });
        }

        return {
          freshIds: freshRewards.map((r) => r.rewardId),
          dupIds,
          addedCoins,
          addedGems,
          finalState,
        };
      }

      const currentServer = sanitizeStateForCloud(user, userSnap.data() as Record<string, unknown>);
      if (!freshRewards.length) {
        return {
          freshIds: [] as string[],
          dupIds,
          addedCoins: 0,
          addedGems: 0,
          finalState: currentServer,
        };
      }

      let sumCoins = 0;
      let sumGems = 0;
      let sumXp = 0;
      let sumWins = 0;
      let sumMatches = 0;

      for (const r of freshRewards) {
        sumCoins += r.coins;
        sumGems += r.gems;
        sumXp += r.xp;
        sumWins += r.wins;
        sumMatches += r.matchesPlayed;
      }

      const updatedState = applyXpAndStats(
        {
          ...currentServer,
          coins: clampInt(currentServer.coins + sumCoins, 0, 2000000000, currentServer.coins),
          gems: clampInt(currentServer.gems + sumGems, 0, 2000000000, currentServer.gems),
          coinsEarned: clampInt(currentServer.coinsEarned + sumCoins, 0, 2000000000, currentServer.coinsEarned),
        },
        sumXp,
        sumWins,
        sumMatches
      );

      tx.update(userRef, {
        coins: updatedState.coins,
        gems: updatedState.gems,
        coinsEarned: updatedState.coinsEarned,
        xp: updatedState.xp,
        level: updatedState.level,
        matchesPlayed: updatedState.matchesPlayed,
        wins: updatedState.wins,
        updatedAt: serverTimestamp(),
      });

      for (const r of freshRewards) {
        const claimRef = doc(db, 'users', user.uid, 'rewardClaims', r.rewardId);
        tx.set(claimRef, {
          rewardId: r.rewardId,
          uid: user.uid,
          source: r.source,
          coins: r.coins,
          gems: r.gems,
          xp: r.xp,
          wins: r.wins,
          matchesPlayed: r.matchesPlayed,
          earnedAt: r.earnedAt,
          claimedAt: serverTimestamp(),
        });
      }

      return {
        freshIds: freshRewards.map((r) => r.rewardId),
        dupIds,
        addedCoins: sumCoins,
        addedGems: sumGems,
        finalState: updatedState,
      };
    });

    result.claimedIds.push(...txOutcome.freshIds);
    result.alreadyClaimedIds.push(...txOutcome.dupIds);
    result.totalCoinsAdded += txOutcome.addedCoins;
    result.totalGemsAdded += txOutcome.addedGems;
    result.cloudState = txOutcome.finalState;
  }

  if (result.cloudState && result.claimedIds.length > 0) {
    await syncLeaderboardInternal(result.cloudState);
  }

  return result;
}

export function syncOfflineRewards(
  user: User,
  rawRewards: OfflineRewardInput[],
  localBaselineState?: Record<string, unknown>,
  baselineAlreadyAppliedToLocal = false
): Promise<OfflineRewardSyncResult> {
  const run = cloudSaveQueue.then(
    () => syncOfflineRewardsInternal(user, rawRewards, localBaselineState, baselineAlreadyAppliedToLocal),
    () => syncOfflineRewardsInternal(user, rawRewards, localBaselineState, baselineAlreadyAppliedToLocal)
  );
  cloudSaveQueue = run.catch(() => undefined);
  return run;
}

export async function fetchLeaderboard(user: User | null): Promise<{
  requiresAuth: boolean;
  entries: LeaderboardRow[];
}> {
  if (!user) {
    return { requiresAuth: true, entries: [] };
  }
  const path = 'leaderboard';
  try {
    const q = query(collection(db, path), where('isPublic', '==', true), limit(100));
    const snap = await getDocs(q);
    const rows: LeaderboardRow[] = [];
    snap.forEach((docSnap) => {
      const d = docSnap.data();
      rows.push({
        uid: String(d.uid || docSnap.id),
        displayName: String(d.displayName || 'Player'),
        photoURL: typeof d.photoURL === 'string' ? d.photoURL : '',
        avatarId: String(d.avatarId || 'av1'),
        frameId: String(d.frameId || '0'),
        level: Number(d.level || 1),
        xp: Number(d.xp || 0),
        wins: Number(d.wins || 0),
        matchesPlayed: Number(d.matchesPlayed || 0),
        bestStreak: Number(d.bestStreak || 0),
        coinsEarned: Number(d.coinsEarned || 0),
      });
    });

    rows.sort((a, b) => b.wins - a.wins || b.level - a.level || b.xp - a.xp || b.coinsEarned - a.coinsEarned);
    return { requiresAuth: false, entries: rows.slice(0, 50) };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
