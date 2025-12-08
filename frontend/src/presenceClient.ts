// 30 seconds
const HEARTBEAT_MS: number = 15000;
// 30 seconds
const RECONNECT_DELAY_MS: number = 30000;
let websocket: WebSocket | null = null;
let heartbeatTimer: number | null = null;
let reconnectTimer: number | null = null;
let currentUserId: number | null = null;

const dbg = (...args: any[]) => { console.log('[presence-client]', ...args); }

const buildWebsocketUrl = (): string => {
	const apiBase: string = import.meta.env.VITE_API_BASE_URL ?? '/api'
	if (apiBase.startsWith('/')) {
		const url = '/ws/presence';
		dbg('ws-url', { apiBase, url });
		return url;
	}
	// Swap http -> ws and drop trailing '/api' when present
	const websocketBase = apiBase.replace(/^http/, 'ws').replace(/\/$/, '');
	const url = websocketBase.replace(/\/api$/, '') + '/ws/presence';
	dbg('ws-url', { apiBase, url });
	return url;
}

const clearTimers = (): void => {
	if (heartbeatTimer) {
		window.clearInterval(heartbeatTimer); heartbeatTimer = null;
	}
	if (reconnectTimer) {
		window.clearTimeout(reconnectTimer); reconnectTimer = null;
	}
}

const isAlreadyOpen = (): boolean => {
	if (websocket && (websocket.readyState === WebSocket.OPEN || websocket.readyState === WebSocket.CONNECTING)) {
		return true;
	}
	return false;
}

export function startUserPresence(): void {
	if (isAlreadyOpen()) {
		dbg('start:already-open');
		return;
	}
	clearTimers();

	const url = buildWebsocketUrl();
	websocket = new WebSocket(url);
	dbg('connecting', { url });

	websocket.onopen = () => {
		dbg('open', { userId: currentUserId });
		// Heartbeat
		heartbeatTimer = window.setInterval(() => {
		try {
			websocket?.send(JSON.stringify({ type: 'ping' }));
			dbg('ping-sent', { userId: currentUserId });
		} catch {
		}
		}, HEARTBEAT_MS);
	};

	websocket.onclose = () => {
		dbg('close', { userId: currentUserId });
		clearTimers();
		websocket = null;
		// Try to reconnect after 30s; if not logged-in, server will reject until cookie exists
		reconnectTimer = window.setTimeout(() => {
			dbg('reconnect-attempt', { userId: currentUserId });
			startUserPresence()
		}, RECONNECT_DELAY_MS);
	};

	websocket.onerror = () => {
		dbg('error', { userId: currentUserId });
		// Let onclose handle reconnection
	};

	websocket.onmessage = (ev: MessageEvent) => {
		try {
			const msg = JSON.parse(ev.data as string);
			if (msg?.type === 'hello' && typeof msg.userId === 'number') {
				currentUserId = msg.userId;
				dbg('hello', { userId: currentUserId });
			}
		} catch {}
	};
}

export function stopUserPresence(): void {
	dbg('stop', { userId: currentUserId });
	clearTimers();
	try {
		websocket?.close();
	} catch {
	}
	websocket = null;
}
