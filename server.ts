import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';

type GameMode = 'disc' | 'carrom' | 'freestyle';
type Seat = 'bottom' | 'top';

interface PlayerPublic {
  clientId: string;
  uid: string;
  name: string;
  avatarId: string;
  frameId: string;
  photoURL: string;
  level: number;
  striker: string;
  power: number;
  puck: number;
}

interface ClientConn {
  id: string;
  ws: WebSocket;
  profile: PlayerPublic;
  roomId: string | null;
  seat: Seat | null;
  queueKey: string | null;
}

interface CoinSnapshot {
  id: number;
  kind: 'queen' | 'white' | 'black';
  x: number;
  y: number;
  alive: boolean;
}

interface MatchRoom {
  id: string;
  code: string | null;
  mode: GameMode;
  tableTier: number;
  players: {
    bottom: ClientConn | null;
    top: ClientConn | null;
  };
  phase: 'waiting' | 'playing' | 'finished';
  turn: Seat;
  turnPhase: 'aiming' | 'shooting';
  shotSeq: number;
  rackSeed: number;
  winner: Seat | null;
  rematchVotes: Set<Seat>;
  turnTimer: ReturnType<typeof setTimeout> | null;
  shotFallbackTimer: ReturnType<typeof setTimeout> | null;
  disconnectTimers: Partial<Record<Seat, ReturnType<typeof setTimeout>>>;
  lastState: {
    coins: CoinSnapshot[];
    score: { bottom: number; top: number };
    qSide: Seat | null;
    pend: Seat | null;
  } | null;
}

const PORT = Number(process.env.PORT) || 3000;
const TURN_TIMEOUT_MS = 22000;
const SHOT_TIMEOUT_MS = 14000;
const VALID_MODES = new Set<GameMode>(['disc', 'carrom', 'freestyle']);
const VALID_EMOTES = new Set(['thumbs', 'fire', 'clap', 'cool', 'oops', 'nice', 'close', 'gg']);
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const clients = new Map<string, ClientConn>();
const rooms = new Map<string, MatchRoom>();
const codeToRoom = new Map<string, string>();
const queues = new Map<string, string[]>(); // key: `${mode}:${tier}` -> clientId[]

function clampInt(n: unknown, min: number, max: number, fallback: number): number {
  const num = Number(n);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function clampFloat(n: unknown, min: number, max: number, fallback: number): number {
  const num = Number(n);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

function cleanStr(v: unknown, maxLen: number, fallback: string): string {
  if (typeof v !== 'string') return fallback;
  const trimmed = v.replace(/[\u0000-\u001F\u007F<>]/g, '').trim();
  return trimmed ? trimmed.slice(0, maxLen) : fallback;
}

function cleanPhotoUrl(v: unknown): string {
  if (typeof v !== 'string') return '';
  const trimmed = v.trim();
  if (trimmed.length > 512) return '';
  return /^https:\/\//i.test(trimmed) ? trimmed : '';
}

function sanitizeProfile(raw: Record<string, unknown>, clientId: string): PlayerPublic {
  return {
    clientId,
    uid: cleanStr(raw.uid, 128, clientId).replace(/[^a-zA-Z0-9_\-]/g, '') || clientId,
    name: cleanStr(raw.name, 32, 'Player'),
    avatarId: cleanStr(raw.avatarId, 32, 'av1').replace(/[^a-zA-Z0-9_\-]/g, '') || 'av1',
    frameId: cleanStr(raw.frameId, 32, '0').replace(/[^a-zA-Z0-9_\-]/g, '') || '0',
    photoURL: cleanPhotoUrl(raw.photoURL),
    level: clampInt(raw.level, 1, 200, 1),
    striker: cleanStr(raw.striker, 48, 'Classic'),
    power: clampInt(raw.power, 0, 20, 0),
    puck: clampInt(raw.puck, 0, 40, 0),
  };
}

function send(ws: WebSocket | undefined | null, payload: Record<string, unknown>): void {
  if (!ws || ws.readyState !== WebSocket.OPEN) return;
  try {
    ws.send(JSON.stringify(payload));
  } catch {
    // Ignore transient closed socket write
  }
}

function broadcastRoom(room: MatchRoom, payload: Record<string, unknown>, exceptSeat?: Seat): void {
  if (exceptSeat !== 'bottom') send(room.players.bottom?.ws, payload);
  if (exceptSeat !== 'top') send(room.players.top?.ws, payload);
}

function clearRoomTimers(room: MatchRoom): void {
  if (room.turnTimer) {
    clearTimeout(room.turnTimer);
    room.turnTimer = null;
  }
  if (room.shotFallbackTimer) {
    clearTimeout(room.shotFallbackTimer);
    room.shotFallbackTimer = null;
  }
}

function generateRoomCode(): string {
  for (let attempt = 0; attempt < 20; attempt++) {
    let code = '';
    const bytes = crypto.randomBytes(6);
    for (let i = 0; i < 6; i++) {
      code += CODE_CHARS[bytes[i] % CODE_CHARS.length];
    }
    if (!codeToRoom.has(code)) return code;
  }
  return crypto.randomBytes(3).toString('hex').toUpperCase();
}

function removeFromQueue(client: ClientConn): void {
  if (!client.queueKey) return;
  const list = queues.get(client.queueKey);
  if (list) {
    const filtered = list.filter((id) => id !== client.id);
    if (filtered.length > 0) queues.set(client.queueKey, filtered);
    else queues.delete(client.queueKey);
  }
  client.queueKey = null;
}

function scheduleTurnTimer(room: MatchRoom): void {
  clearRoomTimers(room);
  if (room.phase !== 'playing' || room.turnPhase !== 'aiming') return;
  const expectedSeq = room.shotSeq;
  room.turnTimer = setTimeout(() => {
    if (room.phase !== 'playing' || room.turnPhase !== 'aiming' || room.shotSeq !== expectedSeq) return;
    room.turn = room.turn === 'bottom' ? 'top' : 'bottom';
    room.shotSeq += 1;
    broadcastRoom(room, {
      type: 'turn:switch',
      turn: room.turn,
      shotSeq: room.shotSeq,
      reason: 'timeout',
    });
    scheduleTurnTimer(room);
  }, TURN_TIMEOUT_MS);
}

function startMatch(room: MatchRoom): void {
  room.phase = 'playing';
  room.turn = 'bottom';
  room.turnPhase = 'aiming';
  room.shotSeq = 0;
  room.winner = null;
  room.rematchVotes.clear();
  room.rackSeed = Math.floor(Math.random() * 1000000);
  room.lastState = null;

  const pBottom = room.players.bottom?.profile;
  const pTop = room.players.top?.profile;
  if (!pBottom || !pTop) return;

  if (room.players.bottom) {
    send(room.players.bottom.ws, {
      type: 'match:start',
      roomId: room.id,
      code: room.code,
      mode: room.mode,
      tableTier: room.tableTier,
      yourSeat: 'bottom',
      turn: room.turn,
      shotSeq: room.shotSeq,
      rackSeed: room.rackSeed,
      players: { bottom: pBottom, top: pTop },
    });
  }

  if (room.players.top) {
    send(room.players.top.ws, {
      type: 'match:start',
      roomId: room.id,
      code: room.code,
      mode: room.mode,
      tableTier: room.tableTier,
      yourSeat: 'top',
      turn: room.turn,
      shotSeq: room.shotSeq,
      rackSeed: room.rackSeed,
      players: { bottom: pBottom, top: pTop },
    });
  }

  scheduleTurnTimer(room);
}

function finishMatch(room: MatchRoom, winner: Seat, reason: string): void {
  if (room.phase === 'finished') return;
  room.phase = 'finished';
  room.winner = winner;
  clearRoomTimers(room);
  broadcastRoom(room, {
    type: 'match:ended',
    winner,
    reason,
  });
}

function cleanupRoomIfEmpty(room: MatchRoom): void {
  if (!room.players.bottom && !room.players.top) {
    clearRoomTimers(room);
    if (room.disconnectTimers.bottom) clearTimeout(room.disconnectTimers.bottom);
    if (room.disconnectTimers.top) clearTimeout(room.disconnectTimers.top);
    if (room.code) codeToRoom.delete(room.code);
    rooms.delete(room.id);
  }
}

function leaveRoom(client: ClientConn, forfeitIfActive: boolean): void {
  if (!client.roomId || !client.seat) return;
  const room = rooms.get(client.roomId);
  const seat = client.seat;
  client.roomId = null;
  client.seat = null;
  if (!room) return;

  if (room.disconnectTimers[seat]) {
    clearTimeout(room.disconnectTimers[seat]);
    delete room.disconnectTimers[seat];
  }

  const otherSeat: Seat = seat === 'bottom' ? 'top' : 'bottom';
  if (room.players[seat]?.id === client.id) {
    room.players[seat] = null;
  }

  if (forfeitIfActive && room.phase === 'playing') {
    finishMatch(room, otherSeat, 'forfeit');
  } else if (room.phase === 'waiting') {
    if (room.code) codeToRoom.delete(room.code);
  }

  if (room.players[otherSeat]) {
    send(room.players[otherSeat]!.ws, {
      type: 'room:opponent_left',
      seat,
    });
  }

  cleanupRoomIfEmpty(room);
}

function sanitizeCoins(raw: unknown): CoinSnapshot[] | null {
  if (!Array.isArray(raw) || raw.length > 24) return null;
  const out: CoinSnapshot[] = [];
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i];
    if (!item || typeof item !== 'object') return null;
    const obj = item as Record<string, unknown>;
    const kind = obj.kind === 'queen' || obj.kind === 'white' || obj.kind === 'black' ? obj.kind : null;
    if (!kind) return null;
    out.push({
      id: clampInt(obj.id, 0, 50, i),
      kind,
      x: clampFloat(obj.x, 0, 1, 0.5),
      y: clampFloat(obj.y, 0, 1, 0.5),
      alive: Boolean(obj.alive),
    });
  }
  return out;
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      clients: clients.size,
      rooms: rooms.size,
      queued: Array.from(queues.values()).reduce((sum, q) => sum + q.length, 0),
    });
  });

  app.get(['/api/download-html', '/download', '/download-game'], (_req, res) => {
    try {
      const publicDir = path.resolve(process.cwd(), 'public');
      const resolveSafePublic = (relUrl: string): string | null => {
        const clean = relUrl.replace(/^\/+/, '');
        const full = path.resolve(publicDir, clean);
        if (!full.startsWith(publicDir + path.sep) || !fs.existsSync(full)) return null;
        return full;
      };
      const mimeForExt = (filePath: string): string => {
        const ext = path.extname(filePath).toLowerCase();
        if (ext === '.webp') return 'image/webp';
        if (ext === '.png') return 'image/png';
        if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
        if (ext === '.svg') return 'image/svg+xml';
        if (ext === '.mp3') return 'audio/mpeg';
        return 'application/octet-stream';
      };
      const inlineAssetRefs = (text: string): string =>
        text.replace(/\/assets\/game\/[a-zA-Z0-9._-]+/g, (match) => {
          const assetFile = resolveSafePublic(match);
          if (!assetFile) return match;
          const b64 = fs.readFileSync(assetFile).toString('base64');
          return `data:${mimeForExt(assetFile)};base64,${b64}`;
        });

      const htmlPath = path.resolve(publicDir, 'carrom-game.html');
      let html = fs.readFileSync(htmlPath, 'utf8');

      html = html.replace(/<link\s+rel="stylesheet"\s+href="(\/[^"]+\.css)">/g, (m, href) => {
        const cssFile = resolveSafePublic(href);
        if (!cssFile) return m;
        const css = inlineAssetRefs(fs.readFileSync(cssFile, 'utf8'));
        return `<style>\n${css}\n</style>`;
      });

      html = html.replace(/<script(?:\s+defer)?\s+src="(\/[^"]+\.js)"><\/script>/g, (m, src) => {
        const jsFile = resolveSafePublic(src);
        if (!jsFile) return m;
        const js = inlineAssetRefs(fs.readFileSync(jsFile, 'utf8'));
        return `<script>\n${js}\n</script>`;
      });

      html = inlineAssetRefs(html);

      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="Carrom_Fair.html"');
      res.send(html);
    } catch (err) {
      console.error('Error generating bundled HTML download:', err);
      res.status(500).send('Could not generate download file.');
    }
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 32 * 1024 });

  wss.on('connection', (ws: WebSocket) => {
    const clientId = crypto.randomUUID();
    const client: ClientConn = {
      id: clientId,
      ws,
      profile: sanitizeProfile({}, clientId),
      roomId: null,
      seat: null,
      queueKey: null,
    };
    clients.set(clientId, client);
    send(ws, { type: 'welcome', clientId });

    const pingInterval = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) {
        try {
          ws.ping();
        } catch {
          // ignore
        }
      }
    }, 25000);

    ws.on('message', (buf: Buffer) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(buf.toString('utf8'));
      } catch {
        send(ws, { type: 'error', code: 'BAD_JSON', message: 'Invalid message payload.' });
        return;
      }
      if (!msg || typeof msg !== 'object') return;
      const type = msg.type;

      switch (type) {
        case 'hello': {
          client.profile = sanitizeProfile(msg, clientId);
          send(ws, { type: 'hello:ack', profile: client.profile });
          break;
        }

        case 'queue:join': {
          if (msg.profile && typeof msg.profile === 'object') {
            client.profile = sanitizeProfile(msg.profile as Record<string, unknown>, clientId);
          }
          const mode: GameMode = VALID_MODES.has(msg.mode as GameMode) ? (msg.mode as GameMode) : 'carrom';
          const tableTier = clampInt(msg.tableTier, 0, 8, 0);

          removeFromQueue(client);
          leaveRoom(client, true);

          const key = `${mode}:${tableTier}`;
          const queue = queues.get(key) || [];
          let matchedClient: ClientConn | null = null;
          while (queue.length > 0) {
            const candidateId = queue.shift()!;
            if (candidateId === client.id) continue;
            const candidate = clients.get(candidateId);
            if (candidate && candidate.ws.readyState === WebSocket.OPEN && candidate.queueKey === key && !candidate.roomId) {
              matchedClient = candidate;
              break;
            }
          }
          if (queue.length > 0) queues.set(key, queue);
          else queues.delete(key);

          if (matchedClient) {
            matchedClient.queueKey = null;
            const roomId = crypto.randomUUID();
            const room: MatchRoom = {
              id: roomId,
              code: null,
              mode,
              tableTier,
              players: { bottom: matchedClient, top: client },
              phase: 'waiting',
              turn: 'bottom',
              turnPhase: 'aiming',
              shotSeq: 0,
              rackSeed: 0,
              winner: null,
              rematchVotes: new Set(),
              turnTimer: null,
              shotFallbackTimer: null,
              disconnectTimers: {},
              lastState: null,
            };
            rooms.set(roomId, room);
            matchedClient.roomId = roomId;
            matchedClient.seat = 'bottom';
            client.roomId = roomId;
            client.seat = 'top';
            startMatch(room);
          } else {
            const nextQueue = queues.get(key) || [];
            nextQueue.push(client.id);
            queues.set(key, nextQueue);
            client.queueKey = key;
            send(ws, { type: 'queue:waiting', mode, tableTier });
          }
          break;
        }

        case 'queue:leave': {
          removeFromQueue(client);
          send(ws, { type: 'queue:left' });
          break;
        }

        case 'room:create': {
          if (msg.profile && typeof msg.profile === 'object') {
            client.profile = sanitizeProfile(msg.profile as Record<string, unknown>, clientId);
          }
          const mode: GameMode = VALID_MODES.has(msg.mode as GameMode) ? (msg.mode as GameMode) : 'carrom';
          const tableTier = clampInt(msg.tableTier, 0, 8, 0);

          removeFromQueue(client);
          leaveRoom(client, true);

          const roomId = crypto.randomUUID();
          const code = generateRoomCode();
          const room: MatchRoom = {
            id: roomId,
            code,
            mode,
            tableTier,
            players: { bottom: client, top: null },
            phase: 'waiting',
            turn: 'bottom',
            turnPhase: 'aiming',
            shotSeq: 0,
            rackSeed: 0,
            winner: null,
            rematchVotes: new Set(),
            turnTimer: null,
            shotFallbackTimer: null,
            disconnectTimers: {},
            lastState: null,
          };
          rooms.set(roomId, room);
          codeToRoom.set(code, roomId);
          client.roomId = roomId;
          client.seat = 'bottom';
          send(ws, {
            type: 'room:created',
            roomId,
            code,
            mode,
            tableTier,
            seat: 'bottom',
          });
          break;
        }

        case 'room:join': {
          if (msg.profile && typeof msg.profile === 'object') {
            client.profile = sanitizeProfile(msg.profile as Record<string, unknown>, clientId);
          }
          const rawCode = typeof msg.code === 'string' ? msg.code.trim().toUpperCase().replace(/[^A-Z0-9]/g, '') : '';
          if (rawCode.length !== 6) {
            send(ws, { type: 'room:error', code: 'INVALID_CODE', message: 'Room code must be 6 characters.' });
            return;
          }
          const targetRoomId = codeToRoom.get(rawCode);
          const room = targetRoomId ? rooms.get(targetRoomId) : undefined;
          if (!room || room.phase !== 'waiting' || !room.players.bottom || room.players.top) {
            send(ws, { type: 'room:error', code: 'ROOM_NOT_FOUND', message: 'Room not found or already started.' });
            return;
          }
          if (room.players.bottom.id === client.id) {
            send(ws, { type: 'room:error', code: 'SELF_JOIN', message: 'You are already hosting this room.' });
            return;
          }

          removeFromQueue(client);
          leaveRoom(client, true);

          room.players.top = client;
          client.roomId = room.id;
          client.seat = 'top';
          startMatch(room);
          break;
        }

        case 'room:leave': {
          removeFromQueue(client);
          leaveRoom(client, true);
          send(ws, { type: 'room:left' });
          break;
        }

        case 'striker:move': {
          const room = client.roomId ? rooms.get(client.roomId) : undefined;
          if (!room || room.phase !== 'playing' || room.turnPhase !== 'aiming' || room.turn !== client.seat) return;
          const v = clampFloat(msg.v, 0, 1, 0.5);
          broadcastRoom(room, { type: 'striker:move', seat: client.seat, v }, client.seat!);
          break;
        }

        case 'aim:update': {
          const room = client.roomId ? rooms.get(client.roomId) : undefined;
          if (!room || room.phase !== 'playing' || room.turnPhase !== 'aiming' || room.turn !== client.seat) return;
          broadcastRoom(
            room,
            {
              type: 'aim:update',
              seat: client.seat,
              sx: clampFloat(msg.sx, 0, 1, 0.5),
              sy: clampFloat(msg.sy, 0, 1, 0.85),
              px: clampFloat(msg.px, -0.5, 1.5, 0.5),
              py: clampFloat(msg.py, -0.5, 1.5, 0.9),
            },
            client.seat!
          );
          break;
        }

        case 'aim:cancel': {
          const room = client.roomId ? rooms.get(client.roomId) : undefined;
          if (!room || room.phase !== 'playing' || room.turnPhase !== 'aiming' || room.turn !== client.seat) return;
          broadcastRoom(room, { type: 'aim:cancel', seat: client.seat }, client.seat!);
          break;
        }

        case 'shot:fire': {
          const room = client.roomId ? rooms.get(client.roomId) : undefined;
          if (!room || room.phase !== 'playing' || room.turnPhase !== 'aiming' || room.turn !== client.seat) return;
          const reqSeq = clampInt(msg.shotSeq, 0, 1000000, room.shotSeq);
          if (reqSeq !== room.shotSeq) return;

          const sx = clampFloat(msg.sx, 0.05, 0.95, 0.5);
          const sy = clampFloat(msg.sy, 0.05, 0.95, 0.85);
          const ux = clampFloat(msg.ux, -1, 1, 0);
          const uy = clampFloat(msg.uy, -1, 1, -1);
          const len = Math.hypot(ux, uy) || 1;
          const power = clampFloat(msg.power, 0.1, 1, 0.5);
          const sliderV = clampFloat(msg.sliderV, 0, 1, 0.5);

          room.turnPhase = 'shooting';
          clearRoomTimers(room);
          const firingSeq = room.shotSeq;
          room.shotFallbackTimer = setTimeout(() => {
            if (room.phase !== 'playing' || room.turnPhase !== 'shooting' || room.shotSeq !== firingSeq) return;
            room.turn = room.turn === 'bottom' ? 'top' : 'bottom';
            room.turnPhase = 'aiming';
            room.shotSeq += 1;
            broadcastRoom(room, {
              type: 'turn:switch',
              turn: room.turn,
              shotSeq: room.shotSeq,
              reason: 'shot_timeout',
            });
            scheduleTurnTimer(room);
          }, SHOT_TIMEOUT_MS);

          broadcastRoom(
            room,
            {
              type: 'shot:fire',
              seat: client.seat,
              shotSeq: firingSeq,
              sx,
              sy,
              ux: ux / len,
              uy: uy / len,
              power,
              sliderV,
            },
            client.seat!
          );
          break;
        }

        case 'shot:sync': {
          const room = client.roomId ? rooms.get(client.roomId) : undefined;
          if (!room || room.phase !== 'playing' || room.turnPhase !== 'shooting' || room.turn !== client.seat) return;
          const reqSeq = clampInt(msg.shotSeq, 0, 1000000, -1);
          if (reqSeq !== room.shotSeq) return;

          const coins = sanitizeCoins(msg.coins);
          if (!coins) return;

          const nextTurn: Seat = msg.nextTurn === 'top' ? 'top' : 'bottom';
          const winner: Seat | null = msg.winner === 'bottom' || msg.winner === 'top' ? msg.winner : null;
          const qSide: Seat | null = msg.qSide === 'bottom' || msg.qSide === 'top' ? msg.qSide : null;
          const pend: Seat | null = msg.pend === 'bottom' || msg.pend === 'top' ? msg.pend : null;
          const rawScore = (msg.score && typeof msg.score === 'object' ? msg.score : {}) as Record<string, unknown>;
          const score = {
            bottom: clampInt(rawScore.bottom, 0, 999, 0),
            top: clampInt(rawScore.top, 0, 999, 0),
          };
          const notice = cleanStr(msg.notice, 80, '');

          clearRoomTimers(room);
          room.lastState = { coins, score, qSide, pend };
          room.shotSeq += 1;

          if (winner) {
            broadcastRoom(room, {
              type: 'shot:state',
              shotSeq: room.shotSeq,
              coins,
              score,
              qSide,
              pend,
              foul: Boolean(msg.foul),
              notice,
              nextTurn,
              winner,
            });
            finishMatch(room, winner, 'normal');
          } else {
            room.turn = nextTurn;
            room.turnPhase = 'aiming';
            broadcastRoom(room, {
              type: 'shot:state',
              shotSeq: room.shotSeq,
              coins,
              score,
              qSide,
              pend,
              foul: Boolean(msg.foul),
              notice,
              nextTurn,
              winner: null,
            });
            scheduleTurnTimer(room);
          }
          break;
        }

        case 'emote:send': {
          const room = client.roomId ? rooms.get(client.roomId) : undefined;
          if (!room || !client.seat) return;
          const emoteId = typeof msg.emoteId === 'string' && VALID_EMOTES.has(msg.emoteId) ? msg.emoteId : null;
          if (!emoteId) return;
          broadcastRoom(room, {
            type: 'emote:recv',
            fromSeat: client.seat,
            emoteId,
          });
          break;
        }

        case 'rematch:request': {
          const room = client.roomId ? rooms.get(client.roomId) : undefined;
          if (!room || !client.seat || room.phase !== 'finished') return;
          if (!room.players.bottom || !room.players.top) {
            send(ws, { type: 'room:error', code: 'OPPONENT_LEFT', message: 'Opponent has left the room.' });
            return;
          }
          room.rematchVotes.add(client.seat);
          const otherSeat: Seat = client.seat === 'bottom' ? 'top' : 'bottom';
          if (room.rematchVotes.has('bottom') && room.rematchVotes.has('top')) {
            startMatch(room);
          } else {
            send(room.players[otherSeat]?.ws, { type: 'rematch:requested', fromSeat: client.seat });
            send(ws, { type: 'rematch:waiting' });
          }
          break;
        }
      }
    });

    ws.on('close', () => {
      clearInterval(pingInterval);
      removeFromQueue(client);
      leaveRoom(client, true);
      clients.delete(clientId);
    });

    ws.on('error', () => {
      clearInterval(pingInterval);
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(
      express.static(distDir, {
        setHeaders(res, filePath) {
          const base = path.basename(filePath);
          if (base === 'version.json' || base === 'index.html') {
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
            res.setHeader('Pragma', 'no-cache');
            res.setHeader('Expires', '0');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
        res.setHeader('Pragma', 'no-cache');
        res.setHeader('Expires', '0');
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Carrom Fair server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
