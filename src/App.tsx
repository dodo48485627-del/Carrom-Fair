import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { PWAUpdateBanner } from './components/PWAUpdateBanner';
import { auth, googleProvider } from './firebase';
import { usePWAInstall } from './hooks/usePWAInstall';
import { usePWAUpdate } from './hooks/usePWAUpdate';
import {
  fetchLeaderboard,
  loadCloudUserSave,
  mergeCloudAndLocal,
  saveCloudState,
  syncOfflineRewards,
  type CloudGameState,
  type OfflineRewardInput,
} from './services/cloudSync';

type InboundMessage =
  | { type: 'cf:ready'; state?: Record<string, unknown>; lang?: string; pendingRewards?: OfflineRewardInput[] }
  | { type: 'cf:auth_google'; localState?: Record<string, unknown>; pendingRewards?: OfflineRewardInput[] }
  | { type: 'cf:auth_logout' }
  | { type: 'cf:sync_state'; state: Record<string, unknown>; immediate?: boolean; hasPendingRewards?: boolean }
  | { type: 'cf:offline_rewards_flush'; rewards: OfflineRewardInput[]; localState?: Record<string, unknown> }
  | { type: 'cf:leaderboard_fetch' }
  | { type: 'cf:pwa_install' }
  | { type: 'cf:pwa_check_update' }
  | { type: 'cf:pwa_apply_update' }
  | { type: 'cf:lang_change'; lang?: string }
  | { type: 'cf:match_state'; inMatch?: boolean }
  | { type: 'cf:refresh_google_photo' };

function CarromShell() {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingStateRef = useRef<Record<string, unknown> | null>(null);
  const currentUserRef = useRef<User | null>(null);
  const latestLocalStateRef = useRef<Record<string, unknown>>({});
  const pendingRewardsCacheRef = useRef<OfflineRewardInput[]>([]);
  const rewardsFlushInFlightRef = useRef<Promise<CloudGameState | null> | null>(null);
  const iframeReadyRef = useRef(false);
  const googlePopupInFlightRef = useRef(false);
  const sessionPhotoBustRef = useRef<number>(Date.now());
  const photoReloadInFlightRef = useRef<Promise<void> | null>(null);

  const [lang, setLang] = useState('bn');
  const [inMatch, setInMatch] = useState(false);
  const [showIOSGuideExternal, setShowIOSGuideExternal] = useState(false);

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { updateAvailable, hasPendingUpdate, isUpdating, checkForUpdates, applyUpdate } =
    usePWAUpdate();

  const postToGame = useCallback((message: Record<string, unknown>) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(message, window.location.origin);
  }, []);

  const pwaActionsRef = useRef({
    install,
    checkForUpdates,
    applyUpdate,
    isInstallable,
    isInstalled,
    isIOS,
    hasPendingUpdate,
  });
  pwaActionsRef.current = {
    install,
    checkForUpdates,
    applyUpdate,
    isInstallable,
    isInstalled,
    isIOS,
    hasPendingUpdate,
  };

  useEffect(() => {
    if (!iframeReadyRef.current) return;
    postToGame({
      type: 'cf:pwa_state',
      canInstall: isInstallable,
      isInstalled,
      isIOS,
      hasUpdate: hasPendingUpdate,
    });
  }, [isInstallable, isInstalled, isIOS, hasPendingUpdate, postToGame]);

  const getBestUserPhoto = (user: User | null): string => {
    if (!user) return '';
    if (user.photoURL && typeof user.photoURL === 'string' && user.photoURL.startsWith('http')) {
      return user.photoURL;
    }
    if (Array.isArray(user.providerData)) {
      for (const p of user.providerData) {
        if (p.photoURL && typeof p.photoURL === 'string' && p.photoURL.startsWith('http')) {
          return p.photoURL;
        }
      }
    }
    return '';
  };

  const stripPhotoBust = (url?: string | null): string => {
    if (!url || typeof url !== 'string') return '';
    return url.replace(/([?&])t=\d+/g, '$1').replace(/[?&]$/, '');
  };

  const addPhotoBust = (url: string, ts = Date.now()): string => {
    const clean = stripPhotoBust(url);
    if (!clean) return '';
    return `${clean}${clean.includes('?') ? '&' : '?'}t=${ts}`;
  };

  const isDeviceOnline = () => typeof navigator === 'undefined' || navigator.onLine !== false;

  const buildAuthPayload = (user: User | null, cloudSave: CloudGameState | null) => {
    const authPhoto = getBestUserPhoto(user);
    const cloudPhoto =
      cloudSave && typeof cloudSave.photoURL === 'string' && cloudSave.photoURL.startsWith('https://')
        ? cloudSave.photoURL
        : '';
    const basePhoto = isDeviceOnline() ? authPhoto || cloudPhoto : cloudPhoto || authPhoto;
    const effectivePhoto = basePhoto
      ? isDeviceOnline()
        ? addPhotoBust(basePhoto, sessionPhotoBustRef.current)
        : cloudPhoto || authPhoto
      : '';
    return {
      type: 'cf:auth_state',
      signedIn: Boolean(user),
      user: user
        ? {
            uid: user.uid,
            email: user.email || '',
            displayName: user.displayName || 'Carrom Player',
            photoURL: effectivePhoto,
          }
        : null,
      cloudSave: cloudSave && effectivePhoto ? { ...cloudSave, photoURL: effectivePhoto } : cloudSave,
    };
  };

  const refreshAuthPhotoOnStartup = useCallback(
    async (user: User) => {
      if (!user || !isDeviceOnline()) return;
      if (photoReloadInFlightRef.current) {
        return photoReloadInFlightRef.current;
      }
      const task = (async () => {
        try {
          await Promise.race([
            user.reload(),
            new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 1200)),
          ]);
        } catch {
          // Reload timeout is non-fatal
        }
        const reloaded = auth.currentUser || user;
        currentUserRef.current = reloaded;
        const freshBase = getBestUserPhoto(reloaded);
        if (!freshBase) return;
        sessionPhotoBustRef.current = Date.now();
        const freshPhoto = addPhotoBust(freshBase, sessionPhotoBustRef.current);
        if (latestLocalStateRef.current && Object.keys(latestLocalStateRef.current).length > 0) {
          latestLocalStateRef.current = {
            ...latestLocalStateRef.current,
            photoURL: freshPhoto,
          };
        }
        if (iframeReadyRef.current) {
          postToGame({
            type: 'cf:google_photo_updated',
            ok: true,
            signedIn: true,
            photoURL: freshPhoto,
            selectAvatar: false,
          });
        }
      })();
      photoReloadInFlightRef.current = task;
      try {
        await task;
      } finally {
        photoReloadInFlightRef.current = null;
      }
    },
    [postToGame]
  );

  const mergePendingRewardsCache = (rewards?: OfflineRewardInput[]) => {
    if (!Array.isArray(rewards) || !rewards.length) return pendingRewardsCacheRef.current;
    const byId = new Map<string, OfflineRewardInput>();
    for (const item of pendingRewardsCacheRef.current) {
      if (item && typeof item.rewardId === 'string') byId.set(item.rewardId, item);
    }
    for (const item of rewards) {
      if (item && typeof item.rewardId === 'string') byId.set(item.rewardId, item);
    }
    pendingRewardsCacheRef.current = Array.from(byId.values());
    return pendingRewardsCacheRef.current;
  };

  const flushOfflineRewards = useCallback(
    async (
      user: User,
      rewards?: OfflineRewardInput[],
      localBaselineState?: Record<string, unknown>,
      baselineAlreadyAppliedToLocal = false
    ): Promise<CloudGameState | null> => {
      if (!user || !isDeviceOnline()) return null;
      const list = rewards ? mergePendingRewardsCache(rewards) : pendingRewardsCacheRef.current;
      if (!list.length) return null;

      if (rewardsFlushInFlightRef.current) {
        return rewardsFlushInFlightRef.current;
      }

      const task = (async () => {
        try {
          const snapshot = [...pendingRewardsCacheRef.current];
          const res = await syncOfflineRewards(
            user,
            snapshot,
            localBaselineState || latestLocalStateRef.current,
            baselineAlreadyAppliedToLocal
          );
          const doneIds = new Set([...res.claimedIds, ...res.alreadyClaimedIds]);
          pendingRewardsCacheRef.current = pendingRewardsCacheRef.current.filter((r) => !doneIds.has(r.rewardId));
          if (iframeReadyRef.current) {
            postToGame({
              type: 'cf:rewards_synced',
              claimedIds: res.claimedIds,
              alreadyClaimedIds: res.alreadyClaimedIds,
              totalCoinsAdded: res.totalCoinsAdded,
              totalGemsAdded: res.totalGemsAdded,
              cloudSave: res.cloudState,
            });
          }
          return res.cloudState;
        } catch (error) {
          console.error('Offline reward sync failed (will retry when online):', error);
          return null;
        } finally {
          rewardsFlushInFlightRef.current = null;
        }
      })();

      rewardsFlushInFlightRef.current = task;
      return task;
    },
    [postToGame]
  );

  const flushCloudSave = async (stateToSave?: Record<string, unknown>) => {
    const user = currentUserRef.current;
    const raw = stateToSave || pendingStateRef.current;
    if (!user || !raw) return;
    // Never enqueue raw wallet snapshots while offline or while pending rewards still need atomic transaction sync
    if (!isDeviceOnline() || pendingRewardsCacheRef.current.length > 0) {
      pendingStateRef.current = raw;
      return;
    }
    pendingStateRef.current = null;
    try {
      await saveCloudState(user, raw);
      postToGame({ type: 'cf:sync_ok', at: Date.now() });
    } catch (error) {
      console.error('Cloud save error:', error);
      postToGame({ type: 'cf:sync_err' });
    }
  };

  useEffect(() => {
    const handleOnline = () => {
      if (iframeReadyRef.current) {
        postToGame({ type: 'cf:request_offline_rewards_flush' });
      }
      const user = currentUserRef.current;
      if (user && pendingRewardsCacheRef.current.length > 0) {
        void flushOfflineRewards(user, undefined, latestLocalStateRef.current, false);
      }
    };
    window.addEventListener('online', handleOnline);

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      currentUserRef.current = user;
      if (googlePopupInFlightRef.current) {
        return;
      }
      if (!user) {
        if (iframeReadyRef.current) {
          postToGame(buildAuthPayload(null, null));
        }
        return;
      }

      try {
        const cloud = await loadCloudUserSave(user);
        let merged = mergeCloudAndLocal(cloud, latestLocalStateRef.current, user);
        if (!cloud && isDeviceOnline()) {
          if (pendingRewardsCacheRef.current.length > 0) {
            const synced = await flushOfflineRewards(user, undefined, merged as unknown as Record<string, unknown>, true);
            if (synced) merged = synced;
          } else {
            await saveCloudState(user, merged as unknown as Record<string, unknown>);
          }
        } else if (cloud && isDeviceOnline() && pendingRewardsCacheRef.current.length > 0) {
          const synced = await flushOfflineRewards(user, undefined, merged as unknown as Record<string, unknown>, false);
          if (synced) merged = synced;
        }
        if (iframeReadyRef.current) {
          postToGame(buildAuthPayload(user, merged));
        }
        if (isDeviceOnline()) {
          void refreshAuthPhotoOnStartup(user);
        }
      } catch (error) {
        console.error('Auth state cloud load failed:', error);
        if (iframeReadyRef.current) {
          postToGame(buildAuthPayload(user, null));
        }
      }
    });

    const handleMessage = async (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (event.source !== iframeRef.current?.contentWindow) return;

      const msg = event.data as InboundMessage;
      if (!msg || typeof msg !== 'object' || typeof msg.type !== 'string') return;

      switch (msg.type) {
        case 'cf:ready': {
          iframeReadyRef.current = true;
          if (typeof msg.lang === 'string' && msg.lang) {
            setLang(msg.lang);
          }
          if (msg.state && typeof msg.state === 'object') {
            latestLocalStateRef.current = msg.state;
          }
          if (Array.isArray(msg.pendingRewards)) {
            mergePendingRewardsCache(msg.pendingRewards);
          }
          const user = currentUserRef.current;
          if (user) {
            if (isDeviceOnline()) {
              void refreshAuthPhotoOnStartup(user);
            }
            try {
              const cloud = await loadCloudUserSave(user);
              let merged = mergeCloudAndLocal(cloud, latestLocalStateRef.current, user);
              if (isDeviceOnline() && pendingRewardsCacheRef.current.length > 0) {
                const synced = await flushOfflineRewards(
                  user,
                  undefined,
                  merged as unknown as Record<string, unknown>,
                  !cloud
                );
                if (synced) merged = synced;
              }
              postToGame(buildAuthPayload(user, merged));
            } catch (error) {
              console.error('Initial cloud load failed:', error);
              postToGame(buildAuthPayload(user, null));
            }
          } else {
            postToGame(buildAuthPayload(null, null));
          }
          postToGame({
            type: 'cf:pwa_state',
            canInstall: pwaActionsRef.current.isInstallable,
            isInstalled: pwaActionsRef.current.isInstalled,
            isIOS: pwaActionsRef.current.isIOS,
            hasUpdate: pwaActionsRef.current.hasPendingUpdate,
          });
          break;
        }

        case 'cf:auth_google': {
          if (msg.localState && typeof msg.localState === 'object') {
            latestLocalStateRef.current = msg.localState;
          }
          if (Array.isArray(msg.pendingRewards)) {
            mergePendingRewardsCache(msg.pendingRewards);
          }
          googlePopupInFlightRef.current = true;
          try {
            const cred = await signInWithPopup(auth, googleProvider);
            const user = cred.user;
            currentUserRef.current = user;
            let merged: CloudGameState | null = null;
            try {
              const cloud = await loadCloudUserSave(user);
              merged = mergeCloudAndLocal(cloud, latestLocalStateRef.current, user);
              const pending = pendingRewardsCacheRef.current;
              if (!cloud) {
                if (pending.length > 0 && isDeviceOnline()) {
                  const synced = await flushOfflineRewards(
                    user,
                    pending,
                    merged as unknown as Record<string, unknown>,
                    true
                  );
                  if (synced) merged = synced;
                } else {
                  await saveCloudState(user, merged as unknown as Record<string, unknown>);
                }
              } else if (pending.length > 0 && isDeviceOnline()) {
                const synced = await flushOfflineRewards(
                  user,
                  pending,
                  merged as unknown as Record<string, unknown>,
                  false
                );
                if (synced) merged = synced;
              }
            } catch (syncError) {
              console.error('Post-login cloud sync failed (continuing with Google session):', syncError);
            }
            postToGame({
              ...buildAuthPayload(user, merged),
              type: 'cf:auth_result',
              ok: true,
            });
          } catch (error) {
            const errMsg = error instanceof Error ? error.message : 'Google Sign-In failed.';
            const cancelled = errMsg.includes('popup-closed-by-user') || errMsg.includes('cancelled-popup-request');
            postToGame({
              type: 'cf:auth_result',
              ok: false,
              cancelled,
              error: errMsg,
            });
          } finally {
            googlePopupInFlightRef.current = false;
          }
          break;
        }

        case 'cf:auth_logout': {
          if (syncTimerRef.current) {
            clearTimeout(syncTimerRef.current);
            syncTimerRef.current = null;
          }
          if (isDeviceOnline() && currentUserRef.current && pendingRewardsCacheRef.current.length > 0) {
            await flushOfflineRewards(currentUserRef.current, undefined, latestLocalStateRef.current, false);
          }
          await flushCloudSave();
          await signOut(auth);
          currentUserRef.current = null;
          postToGame(buildAuthPayload(null, null));
          break;
        }

        case 'cf:sync_state': {
          if (!msg.state || typeof msg.state !== 'object') return;
          latestLocalStateRef.current = msg.state;
          if (!currentUserRef.current) return;
          // Hold raw snapshot syncs whenever offline or whenever unsynced offline rewards exist
          // so stale or unmerged wallet amounts never overwrite Firestore or double-add rewards.
          if (!isDeviceOnline() || msg.hasPendingRewards || pendingRewardsCacheRef.current.length > 0) {
            pendingStateRef.current = msg.state;
            if (isDeviceOnline() && pendingRewardsCacheRef.current.length > 0) {
              void flushOfflineRewards(currentUserRef.current, undefined, msg.state, false);
            }
            return;
          }
          pendingStateRef.current = msg.state;
          if (syncTimerRef.current) {
            clearTimeout(syncTimerRef.current);
            syncTimerRef.current = null;
          }
          if (msg.immediate) {
            void flushCloudSave(msg.state);
          } else {
            syncTimerRef.current = setTimeout(() => {
              syncTimerRef.current = null;
              void flushCloudSave();
            }, 1400);
          }
          break;
        }

        case 'cf:offline_rewards_flush': {
          if (msg.localState && typeof msg.localState === 'object') {
            latestLocalStateRef.current = msg.localState;
          }
          const incoming = Array.isArray(msg.rewards) ? msg.rewards : [];
          mergePendingRewardsCache(incoming);
          const user = currentUserRef.current;
          if (user && isDeviceOnline() && pendingRewardsCacheRef.current.length > 0) {
            await flushOfflineRewards(user, undefined, latestLocalStateRef.current, false);
          }
          break;
        }

        case 'cf:leaderboard_fetch': {
          try {
            const res = await fetchLeaderboard(currentUserRef.current);
            postToGame({
              type: 'cf:leaderboard_data',
              ok: true,
              requiresAuth: res.requiresAuth,
              myUid: currentUserRef.current?.uid || '',
              entries: res.entries,
            });
          } catch (error) {
            console.error('Leaderboard fetch error:', error);
            postToGame({
              type: 'cf:leaderboard_data',
              ok: false,
              requiresAuth: !currentUserRef.current,
              myUid: currentUserRef.current?.uid || '',
              entries: [],
            });
          }
          break;
        }

        case 'cf:refresh_google_photo': {
          const user = currentUserRef.current || auth.currentUser;
          if (!user) {
            postToGame({
              type: 'cf:google_photo_updated',
              ok: false,
              signedIn: false,
              photoURL: '',
            });
            break;
          }
          const immediateBase = getBestUserPhoto(user);
          const immediatePhoto = addPhotoBust(immediateBase);
          if (immediatePhoto) {
            latestLocalStateRef.current = {
              ...(latestLocalStateRef.current || {}),
              avatarId: 'av0',
              photoURL: immediatePhoto,
            };
            postToGame({
              type: 'cf:google_photo_updated',
              ok: true,
              signedIn: true,
              photoURL: immediatePhoto,
              selectAvatar: true,
            });
          }
          void (async () => {
            try {
              await Promise.race([
                user.reload(),
                new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), 900)),
              ]);
            } catch {
              // Reload timeout is non-fatal; continue with immediate photo
            }
            const reloaded = auth.currentUser || user;
            currentUserRef.current = reloaded;
            const freshBase = getBestUserPhoto(reloaded) || immediateBase;
            const freshPhoto =
              freshBase && stripPhotoBust(freshBase) === stripPhotoBust(immediatePhoto) && immediatePhoto
                ? immediatePhoto
                : addPhotoBust(freshBase);
            if (freshPhoto) {
              sessionPhotoBustRef.current = Date.now();
              latestLocalStateRef.current = {
                ...(latestLocalStateRef.current || {}),
                avatarId: 'av0',
                photoURL: freshPhoto,
              };
              if (freshPhoto !== immediatePhoto) {
                postToGame({
                  type: 'cf:google_photo_updated',
                  ok: true,
                  signedIn: true,
                  photoURL: freshPhoto,
                  selectAvatar: true,
                });
              }
              void saveCloudState(reloaded, latestLocalStateRef.current);
            } else {
              postToGame({
                type: 'cf:google_photo_updated',
                ok: false,
                signedIn: true,
                photoURL: '',
              });
            }
          })();
          break;
        }

        case 'cf:pwa_install': {
          if (pwaActionsRef.current.isInstallable) {
            await pwaActionsRef.current.install();
          } else if (pwaActionsRef.current.isIOS) {
            setShowIOSGuideExternal(true);
          }
          break;
        }

        case 'cf:pwa_check_update': {
          const hasUpdate = await pwaActionsRef.current.checkForUpdates();
          postToGame({ type: 'cf:pwa_update_checked', hasUpdate });
          break;
        }

        case 'cf:pwa_apply_update': {
          await pwaActionsRef.current.applyUpdate();
          break;
        }

        case 'cf:lang_change': {
          if (typeof msg.lang === 'string' && msg.lang) {
            setLang(msg.lang);
          }
          break;
        }

        case 'cf:match_state': {
          setInMatch(Boolean(msg.inMatch));
          break;
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('message', handleMessage);
      unsubAuth();
      if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    };
  }, [flushOfflineRewards, postToGame, refreshAuthPhotoOnStartup]);

  return (
    <div className="fixed inset-0 w-full h-full bg-[#090314] overflow-hidden">
      <iframe
        ref={iframeRef}
        src={`/carrom-game.html?v=${encodeURIComponent(__APP_BUILD_ID__)}`}
        title="Carrom Fair"
        className="w-full h-full border-0 block"
        allow="autoplay"
      />
      <PWAUpdateBanner
        visible={updateAvailable}
        isUpdating={isUpdating}
        lang={lang}
        onUpdate={() => void applyUpdate()}
      />
      {!updateAvailable && (
        <PWAInstallButton
          isInstallable={isInstallable}
          isInstalled={isInstalled}
          isIOS={isIOS}
          inMatch={inMatch}
          lang={lang}
          showIOSGuideExternal={showIOSGuideExternal}
          onCloseIOSGuideExternal={() => setShowIOSGuideExternal(false)}
          onInstall={install}
        />
      )}
      <OfflineIndicator lang={lang} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CarromShell />
    </ErrorBoundary>
  );
}
