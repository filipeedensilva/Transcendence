import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { getGoogleAuthURL, getTokens, getGoogleUser } from '../../controllers/oauthGoogle';

export function authRoutes(app: FastifyInstance) {
	app.get('/google', async (req, reply) => {
		const state = Math.random().toString(36).substring(7);
		reply.setCookie('oauth_state', state, { httpOnly: true, secure: true, path: '/'});

		const authUrl = getGoogleAuthURL(state);
		reply.redirect(authUrl);
	});

	app.get('/google/callback', async (request: FastifyRequest, reply: FastifyReply) => {
		const { code, state } = request.query as { code: string, state: string };

		if (!code)
			return reply.redirect('https://localhost:433/?error=no_code');

		const cookieState = (request.cookies as any)?.oauth_state || null;
		app.log.info('Callback state check - query:', state, 'cookie:', cookieState);  // Temp log for debug

		if (!cookieState || state !== cookieState) {
			app.log.error('State mismatch or missing cookie');
			return reply.redirect('https://localhost:443/?error=invalid_state');
		}

		// const cookieState = request.cookie.oauth_state;
		// if (state !== cookieState) {
		// 	console.error('State mismatch!');
		// 	return reply.redirect('https://localhost:433/?error=invalid_state');
		// }
		// Clear cookie (security)
		reply.clearCookie('oauth_state');

		try {
			// Exchange code for tokens
			const tokens = await getTokens(code);

			// Fetch user
			const user = await getGoogleUser(tokens.access_token);
			// TODO: Save to DB
			// For testing: redirect with token/user in query
			const query = new URLSearchParams({
				token: tokens.access_token,
				user: JSON.stringify(user),
				success: 'true'
			}).toString();
			reply.redirect(`https://localhost:443/?${query}`);
		} catch (error) {
			console.error('OAuth error:', error);
			reply.redirect('https://localhost:433/?error=token_fetch_failed');
		}
	});
}
