type UserId = number;
// 10 seconds in ms
const OFFLINE_GRACE_MS: number = 10000
// 1 minute in ms
const CLEANUP_INTERVAL_MS: number = 60_000
// 1 day in ms
const ONE_DAY_MS: number = 24 * 60 * 60 * 1000;

const dbg = (...args: any[]) => { console.log('[presence-store]', ...args) }

export type PresenceState = {
	connections: number; // Track multiple tabs
	lastSeen: number; // epoch ms
	timeout: NodeJS.Timeout | null; // Mark offline timer
};

export type PresenceStatus = {
	userId: UserId;
	online: boolean;
	lastSeen: number;
};

class PresenceStore {
	private readonly allUsersStates = new Map<UserId, PresenceState>();
	private readonly offlineGraceMs: number;

	constructor(opts?: { offlineGraceMs?: number }) {
		this.offlineGraceMs = opts?.offlineGraceMs ?? OFFLINE_GRACE_MS;
		// Set cleanup every minute
		setInterval(() => this.cleanup(), CLEANUP_INTERVAL_MS);
	}

	// If user is not in state map, add it
	private ensure(userId: UserId): PresenceState {
		// Check if store Map<UserId, PresenceState> has userId
		let userState = this.allUsersStates.get(userId);
		// If not add userId to store state Map
		if (!userState) {
			userState = { connections: 0, lastSeen: 0, timeout: null };
			this.allUsersStates.set(userId, userState);
			dbg('ensure:new-user', { userId });
		}
		return userState;
	}

	connect(userId: UserId): void {
		// Retrieve or add userState to allUsersStates
		const userState = this.ensure(userId);
		// Add connection for multi-tab device use
		userState.connections += 1;
		userState.lastSeen = Date.now();
		dbg('connect', { userId, connections: userState.connections, lastSeen: userState.lastSeen });

		// Clear any pending mark user offline timer
		if (userState.timeout) {
			clearTimeout(userState.timeout);
			userState.timeout = null;
			dbg('connect:cleared-timeout', { userId });
		}
	}

	heartbeat(userId: UserId): void {
		const userState = this.ensure(userId);
		userState.lastSeen = Date.now();
		dbg('heartbeat', { userId, lastSeen: userState.lastSeen });
		if (userState.timeout) {
			clearTimeout(userState.timeout);
			userState.timeout = null;
			dbg('heartbeat:cleared-timeout', { userId });
		}
	}

	disconnect(userId: UserId): void {
		const userState = this.ensure(userId);
		// Ensure connections are never negative
		userState.connections = Math.max(0, userState.connections - 1);
		userState.lastSeen = Date.now();
		dbg('disconnect', { userId, connections: userState.connections, lastSeen: userState.lastSeen });
		// If no more open tabs
		if (userState.connections === 0 && !userState.timeout) {
			// Clear pending timeout as we are creating a new one
			if (userState.timeout) {
				clearTimeout(userState.timeout);
				dbg('disconnect:clear-prev-timeout', { userId });
			}
			// Set offline grace period
			// After Offline grace period clear timeouts
			// and keep user with last seen and 0 connections (offline)
			userState.timeout = setTimeout(() => {
				// Fetch latest userId state but don't use ensure() so that
				// if userId was deleted from state it doesn't create a new entry
				const current = this.allUsersStates.get(userId);
				if (!current) {
					dbg('grace:skipped-no-state', { userId });
					return;
				}
				// If still offline (no reconnects/heartbeats cleared timer), finalize grace
				if (current.connections === 0) {
					// Keep lastSeen as the last activity time
					// Stays offline until next connect/heartbeat
					current.timeout = null;
					dbg('grace:expired-still-offline', { userId, lastSeen: current.lastSeen });
				}
			}, this.offlineGraceMs);
			dbg('disconnect:set-grace-timeout', { userId, graceMs: this.offlineGraceMs });
		}
	}

	cleanup() {
		// Set 24h date cutoff
		const cutoffDate = Date.now() - ONE_DAY_MS;

		for (const [userId, state] of this.allUsersStates) {
			const offline = state.connections === 0;
			const tooOld = state.lastSeen < cutoffDate;

			if (offline && tooOld) {
				this.allUsersStates.delete(userId);
				dbg('cleanup:removed', { userId, lastSeen: state.lastSeen });
			}
		}
		dbg('cleanup:done');
	}

	isOnline(userId: UserId): boolean {
		const userState = this.allUsersStates.get(userId);
		if (!userState) {
			dbg('isOnline:false-no-state', { userId });
			return false;
		}
		const isOnline: boolean = userState.connections > 0 || userState.timeout !== null;
		dbg('isOnline', { userId, isOnline });
		return isOnline;
	}

	getStatus(userId: UserId): PresenceStatus {
		const userState = this.allUsersStates.get(userId);
		if (!userState) {
			dbg('getStatus:no-state', { userId });
			return { userId, online: false, lastSeen: 0 };
		}
		const isOnline: boolean = this.isOnline(userId);
		const status = { userId, online: isOnline, lastSeen: userState.lastSeen };
		dbg('getStatus', status);
		return status;
	}

	getStatuses(userIds: UserId[]): PresenceStatus[] {
		return userIds.map((id) => this.getStatus(id));
	}
}

export const presenceStore = new PresenceStore();
