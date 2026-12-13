import { auth } from '../lib/firebase';
import { getInMemoryAuthToken } from './accountApi';
import type {
  ClientPvpMessage,
  OnlineMatchBootstrap,
  OnlineMatchSnapshot,
  PvpMatchType,
  PvpQueueCountsDTO,
  PvpRematchPrepDTO,
  PvpRoomDetailDTO,
  PvpRoomSummaryDTO,
  PvpSeat,
  ServerPvpMessage,
} from '../types/pvp';

type ServerMessageListener = (msg: ServerPvpMessage) => void;
type ConnectionListener = (connected: boolean) => void;

class PvpSocketClient {
  private ws: WebSocket | null = null;
  private isAuthenticated = false;
  private pendingPostAuthMessages: ClientPvpMessage[] = [];
  private messageListeners = new Set<ServerMessageListener>();
  private connectionListeners = new Set<ConnectionListener>();
  private pingInterval: number | null = null;
  private reconnectTimeout: number | null = null;
  private shouldStayConnected = false;
  private connectingPromise: Promise<void> | null = null;

  private async resolveFreshToken(): Promise<string | null> {
    const storedJwt =
      typeof window !== 'undefined'
        ? window.localStorage?.getItem('celentia_jwt_token')
        : null;
    if (storedJwt) {
      return getInMemoryAuthToken() || storedJwt;
    }
    if (auth.currentUser) {
      try {
        const freshFirebaseToken = await auth.currentUser.getIdToken();
        if (freshFirebaseToken) return freshFirebaseToken;
      } catch {
        // Fall back to in-memory token below
      }
    }
    return getInMemoryAuthToken();
  }

  public connect(): void {
    this.shouldStayConnected = true;
    if (
      this.ws &&
      (this.ws.readyState === WebSocket.OPEN ||
        this.ws.readyState === WebSocket.CONNECTING)
    ) {
      return;
    }
    if (this.connectingPromise) return;

    this.connectingPromise = (async () => {
      const token = await this.resolveFreshToken();
      if (!token || !this.shouldStayConnected) return;
      if (
        this.ws &&
        (this.ws.readyState === WebSocket.OPEN ||
          this.ws.readyState === WebSocket.CONNECTING)
      ) {
        return;
      }

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws/pvp?token=${encodeURIComponent(
        token
      )}`;

      const socket = new WebSocket(wsUrl);
      this.ws = socket;

      socket.onopen = () => {
        this.isAuthenticated = false;
        this.pendingPostAuthMessages = [];
        this.send({ type: 'AUTH', token });
        this.startHeartbeat();
        this.notifyConnection(true);
      };

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data) as ServerPvpMessage;
          if (data.type === 'AUTHENTICATED') {
            this.isAuthenticated = true;
            if (this.pendingPostAuthMessages.length > 0 && this.ws === socket && socket.readyState === WebSocket.OPEN) {
              const queued = [...this.pendingPostAuthMessages];
              this.pendingPostAuthMessages = [];
              for (const queuedMsg of queued) {
                socket.send(JSON.stringify(queuedMsg));
              }
            }
          }
          this.messageListeners.forEach((cb) => cb(data));
        } catch {
          // ignore malformed packets
        }
      };

      socket.onclose = (event) => {
        this.stopHeartbeat();
        this.isAuthenticated = false;
        this.pendingPostAuthMessages = [];
        this.notifyConnection(false);
        if (this.ws === socket) {
          this.ws = null;
        }
        if (event.code === 4001 || event.code === 4002) {
          this.shouldStayConnected = false;
          return;
        }
        const hasSession = Boolean(
          getInMemoryAuthToken() ||
            (typeof window !== 'undefined' && window.localStorage?.getItem('celentia_jwt_token')) ||
            auth.currentUser
        );
        if (this.shouldStayConnected && hasSession) {
          if (this.reconnectTimeout !== null) {
            window.clearTimeout(this.reconnectTimeout);
          }
          this.reconnectTimeout = window.setTimeout(() => {
            this.connect();
          }, 2000);
        }
      };

      socket.onerror = () => {
        // close handler manages reconnection
      };
    })().finally(() => {
      this.connectingPromise = null;
    });
  }

  public disconnect(): void {
    this.shouldStayConnected = false;
    this.pendingPostAuthMessages = [];
    if (this.reconnectTimeout !== null) {
      window.clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    this.stopHeartbeat();
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }
    this.isAuthenticated = false;
    this.notifyConnection(false);
  }

  private startHeartbeat() {
    this.stopHeartbeat();
    this.pingInterval = window.setInterval(() => {
      this.send({ type: 'PING' });
    }, 15000);
  }

  private stopHeartbeat() {
    if (this.pingInterval !== null) {
      window.clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
  }

  private notifyConnection(connected: boolean) {
    this.connectionListeners.forEach((cb) => cb(connected));
  }

  public isConnected(): boolean {
    return Boolean(this.ws && this.ws.readyState === WebSocket.OPEN);
  }

  public isReady(): boolean {
    return this.isConnected() && this.isAuthenticated;
  }

  public send(msg: ClientPvpMessage): boolean {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      return false;
    }
    if (msg.type !== 'AUTH' && msg.type !== 'PING' && !this.isAuthenticated) {
      this.pendingPostAuthMessages.push(msg);
      return true;
    }
    this.ws.send(JSON.stringify(msg));
    return true;
  }

  public subscribe(listener: ServerMessageListener): () => void {
    this.messageListeners.add(listener);
    return () => {
      this.messageListeners.delete(listener);
    };
  }

  public subscribeConnection(listener: ConnectionListener): () => void {
    this.connectionListeners.add(listener);
    listener(this.isConnected());
    return () => {
      this.connectionListeners.delete(listener);
    };
  }

  public listRooms() {
    this.send({ type: 'LIST_ROOMS' });
  }

  public joinQueue(input: {
    matchType: PvpMatchType;
    deckName: string;
    deckCardIds: string[];
  }) {
    this.send({
      type: 'JOIN_QUEUE',
      ...input,
    });
  }

  public leaveQueue() {
    this.send({ type: 'LEAVE_QUEUE' });
  }

  public createRoom(input: {
    matchType: PvpMatchType;
    title?: string;
    deckName: string;
    deckCardIds: string[];
  }) {
    this.send({
      type: 'CREATE_ROOM',
      ...input,
    });
  }

  public joinRoom(input: {
    code: string;
    deckName: string;
    deckCardIds: string[];
    expectedMatchType?: PvpMatchType;
  }) {
    this.send({
      type: 'JOIN_ROOM',
      ...input,
    });
  }

  public updateLoadout(input: {
    ready?: boolean;
    deckName?: string;
    deckCardIds?: string[];
  }) {
    this.send({
      type: 'UPDATE_ROOM_LOADOUT',
      ...input,
    });
  }

  public leaveRoom() {
    this.send({ type: 'LEAVE_ROOM' });
  }

  public startMatch() {
    this.send({ type: 'START_MATCH' });
  }

  public syncMatchState(snapshot: OnlineMatchSnapshot) {
    this.send({ type: 'SYNC_MATCH_STATE', snapshot });
  }

  public surrenderMatch(reason?: string) {
    this.send({ type: 'SURRENDER_MATCH', reason });
  }

  public requestRematch() {
    this.send({ type: 'REQUEST_REMATCH' });
  }

  public respondRematch(accept: boolean) {
    this.send({ type: 'RESPOND_REMATCH', accept });
  }

  public updateRematchPrep(input: {
    ready?: boolean;
    deckName?: string;
    deckCardIds?: string[];
  }) {
    this.send({
      type: 'UPDATE_REMATCH_PREP',
      ...input,
    });
  }
}

export const pvpSocket = new PvpSocketClient();

export type {
  OnlineMatchBootstrap,
  OnlineMatchSnapshot,
  PvpMatchType,
  PvpQueueCountsDTO,
  PvpRematchPrepDTO,
  PvpRoomDetailDTO,
  PvpRoomSummaryDTO,
  PvpSeat,
  ServerPvpMessage,
};
