// import { dbgLog } from "./domain/utils";

// 15 seconds
const HEARTBEAT_MS: number = 15000;
// 10 seconds
const RECONNECT_DELAY_MS: number = 10000;
let websocket: WebSocket | null = null;
let heartbeatTimer: number | null = null;
let reconnectTimer: number | null = null;
let currentUserId: number | null = null;
let shouldReconnect: boolean = true;

const buildWebsocketUrl = (): string => {
	const apiBase: string = import.meta.env.VITE_API_BASE_URL ?? '';
	// Always use /ws/presence for relative API base (dev/prod behind nginx)
	if (!apiBase || apiBase.startsWith('/')) {
		const url = '/ws/presence';
		// dbgLog('ws-url', { apiBase, url });
		return url;
	}
	// For absolute URLs, swap http->ws and strip trailing /api if present
	const websocketBase = apiBase.replace(/^http/, 'ws').replace(/\/$/, '');
	const url = websocketBase.replace(/\/api$/, '') + '/ws/presence';
	// dbgLog('ws-url', { apiBase, url });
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

const isAlreadyOpen = (): boolean =>
	websocket?.readyState === WebSocket.OPEN ||
	websocket?.readyState === WebSocket.CONNECTING;

export function startUserPresence(): void {
	if (isAlreadyOpen()) {
		// dbgLog('start:already-open');
		return;
	}
	shouldReconnect = true;
	clearTimers();

	const url = buildWebsocketUrl();
	websocket = new WebSocket(url);
	// dbgLog('connecting', { url });

	websocket.onopen = () => {
		// dbgLog('open', { userId: currentUserId });
		// Heartbeat
		heartbeatTimer = window.setInterval(() => {
		if (websocket?.readyState === WebSocket.OPEN) {
			websocket.send(JSON.stringify({ type: 'ping' }));
			// dbgLog('ping-sent', { userId: currentUserId });
		}
		}, HEARTBEAT_MS);
	};

	websocket.onclose = () => {
		// dbgLog('close', { userId: currentUserId });
		clearTimers();
		websocket = null;
		if (!shouldReconnect || reconnectTimer) {
			// dbgLog('close:no-reconnect');
			return;
		}
		// Try to reconnect after 10s; if not logged-in, server will reject until cookie exists
		reconnectTimer = window.setTimeout(() => {
			// dbgLog('reconnect-attempt', { userId: currentUserId });
			startUserPresence()
		}, RECONNECT_DELAY_MS);
	};

	websocket.onerror = () => {
		// dbgLog('error', { userId: currentUserId });
		// Let onclose handle reconnection
	};

	websocket.onmessage = (ev: MessageEvent) => {
		try {
			const msg = JSON.parse(ev.data as string);
			// dbgLog('ws:message-received', msg);
			if (msg?.type === 'hello' && typeof msg.userId === 'number') {
				currentUserId = msg.userId;
				// dbgLog('hello', { userId: currentUserId });
			}
			else if (msg?.type === 'friendship-updated') {
				window.dispatchEvent(new Event('friendship-updated'));
				// dbgLog('ws:message-received', 'friendship-updated');
			}
		} catch {}
	};
}

export function stopUserPresence(): void {
	shouldReconnect = false;
	// dbgLog('stop', { userId: currentUserId });
	clearTimers();
	try {
		websocket?.close();
	} catch {
	}
	websocket = null;
	currentUserId = null;
}
