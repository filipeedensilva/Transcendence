import { FastifyInstance, FastifyPluginCallback, FastifyReply, FastifyRequest, RouteOptions } from "fastify";
import { PresenceStatus, presenceStore } from "../../presence/onlineStatusStore";

const getUserPresenceOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'GET',
	url: '/presence/user',
	preHandler: [app.jwtAuth],
	schema: {
		response: {
			200: { $ref: 'OnlineStatusResponse#' },
			401: { $ref: 'ErrorResponse#' },
		}
	},
	handler: (_req: FastifyRequest, reply: FastifyReply) => {
		const userId = (_req as any)?.user?.user_id;
		if (!userId) {
			return reply.code(401).send({ status: 'error', message: 'Unauthorized' });
		}
		const userStatus: PresenceStatus = presenceStore.getStatus(userId);
		return reply.send(userStatus);
	}
})

export const getWebsocketPresenceOpts = (app: FastifyInstance): RouteOptions => ({
	method: 'GET',
	url: '/ws/presence',
	websocket: true as any,
	handler: (connection: any, req: any) => {
		// Cookie-based auth: read JWT from req.cookies
		const cookieJwt = (req.cookies && (req.cookies as any).jwt) ? (req.cookies as any).jwt : null;
		if (!cookieJwt) {
			try {
				connection.socket.close(4001, 'Unauthorized');
			} catch {
			}
			return;
		}

		// Verify JWT using existing plugin
		let userId: number | null = null;
		try {
			const payload = app.jwt.verify(cookieJwt)
			userId = (payload as { user_id: number }).user_id;
		} catch {
			try {
				return connection.socket.close(4001, 'Unauthorized');
			} catch {
			}
			return;
		}
		if (typeof userId !== 'number') {
			try {
				return connection.socket.close(4001, 'Unauthorized');
			} catch {
			}
			return;
		}

		// Mark user connected
		presenceStore.connect(userId);
		// Send an initial hello with userId so client can tag logs
		try {
			(connection?.socket ?? connection)?.send(JSON.stringify({ type: 'hello', userId }));
		} catch {}

		// In some setups, fastify-websocket provides connection as WebSocket directly.
		// Prefer `connection.socket` if present, else use `connection`.
		const websocket: any = connection?.socket ?? connection;

		presenceStore.addUserWebSocket(userId, websocket);

		// Use ws event API: 'message' and 'close'
		websocket.on('message', (data: any) => {
			try {
				const msg = JSON.parse(data as string);
				if (!msg) {
					return;
				}
				if (msg.type === 'ping') {
					presenceStore.heartbeat(userId);
				}
			} catch {
				// ignore malformed JSON
			}
		});

		websocket.on('close', () => {
			try {
				presenceStore.disconnect(userId)
				presenceStore.removeUserWebSocket(userId, websocket)
			} catch {
			}
		});
	}
})

export const presenceRoutes: FastifyPluginCallback = (app: FastifyInstance, _options, done) => {
	app.route(getUserPresenceOpts(app));
	app.route(getWebsocketPresenceOpts(app))
	done();
}
