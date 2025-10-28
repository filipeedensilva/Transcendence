import { FastifyInstance, RouteShorthandOptions, FastifyRequest, FastifyReply } from 'fastify';
import { User } from '../tournament/interfaces';
import { getAllUsers, getUserByID, getUserByUsername } from '../db/utils';

// This routes are for testing only
// TODO apply correct routes

// Options for get all users
const getAllUsersOpts: RouteShorthandOptions = {
	schema: {
		response: {
			200: { $ref: 'AllUsersResponse#' },
		},
	},
	handler: function (_req: FastifyRequest, reply: FastifyReply) {
		const users: User[] = getAllUsers();
		reply.send({ status: 'ok', data: users });
	},
}

// Options for get user by id
const getUserByIdOpts: RouteShorthandOptions = {
	schema: {
		response: {
			200: { $ref: 'UserResponse#' },
			404: { $ref: 'ErrorResponse#' },
		},
	},
	handler: function (req: FastifyRequest, reply: FastifyReply) {
		const { id } = req.params as { id: string };
		const user = getUserByID(Number(id));
		if (!user) {
			reply.code(404).send({ status: 'error', message: 'User not found' });
			return;
		}
		reply.send({ status: 'ok', data: user });
	}
}

// Options for get user by username
const getUserByUsernameOpts: RouteShorthandOptions = {
	schema: {
		response: {
			200: { $ref: 'UserResponse#' },
			404: { $ref: 'ErrorResponse#' },
		},
	},
	handler: function (req: FastifyRequest, reply: FastifyReply) {
		const { username } = req.params as { username: string };
		const user = getUserByUsername(username);
		if (!user) {
			reply.code(404).send({ status: 'error', message: 'User not found' });
			return;
		}
		reply.send({ status: 'ok', data: user });
	}
}

export function usersRoutes (app: FastifyInstance, _options: any, done: () => void) {
	// List users
	app.get('/users', getAllUsersOpts);
	// Get by id
	app.get<{ Params: { id: string } }>('/users/:id', getUserByIdOpts);
	// Get by username
	app.get<{ Params: { username: string } }>('/users/username/:username', getUserByUsernameOpts);

	done();
}
