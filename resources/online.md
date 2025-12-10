# Presence System — Backend & Frontend Implementation Guide

## Backend

### Presence Store

**File:** `backend/src/presence/store.ts`

Create an in-memory store:

* Structure:

  ```ts
  Map<userId, { connections: number; lastSeen: number }>
  ```
* Methods:

  * `connect(userId)`
  * `heartbeat(userId)`
  * `disconnect(userId)`
  * `getStatuses(userIds: number[])`
* Keep the API stateless and lightweight so it can be replaced with Redis (TTL + pub/sub) later.

---

### WebSocket Route

**File:** `backend/src/routes/presence/presenceRoutes.ts`

Add:

#### `GET /ws/presence` (WebSocket)

* Enable with `{ websocket: true }`.
* Steps:

  1. Verify JWT (from `Authorization` header or `?token=` parameter) using the existing `jwtPlugin`.
  2. On connection: `store.connect(userId)`.
  3. On incoming messages:

     * Accept `{ type: 'ping' }` and call `store.heartbeat(userId)`.
  4. On socket close: `store.disconnect(userId)`.
* (Optional) Support subscription messages:

  ```json
  { "type": "subscribe", "friends": [1,2,3] }
  ```

  to push live updates only about the user’s friends.

---

### REST Endpoint

In the same route module, add:

#### `GET /presence/friends`

* Verify JWT.
* Get the user’s friend list using existing utilities (e.g., `db/utilsFriends.ts`).
* Respond with:

  ```json
  [
    { "userId": number, "online": boolean, "lastSeen": number }
  ]
  ```

  using `store.getStatuses(friendIds)`.

---

### Register Routes

* Import and mount presence routes from `index.ts`.
* Ensure `@fastify/websocket` is already registered (it is in `app.ts`).

---

### Heartbeat Policy

* Server may periodically check for stale entries (no heartbeat in N seconds).
* Or rely solely on client pings; if a socket stops sending pings, mark user offline on timeout.

---

### Scalability Notes

* Store interface should remain compatible with a future Redis version:

  * `presence:userId` key with TTL
  * Pub/Sub channels for presence updates
  * No code changes needed in the outer architecture

---

## Frontend

### Opening the Presence WebSocket

After login:

```
ws://<backend>/ws/presence?token=<jwt>
```

(or with header: `Authorization: Bearer <jwt>` if supported)

### Heartbeat

Send a ping every 20–30 seconds:

```json
{ "type": "ping" }
```

Clear the interval on logout or before unloading the page.

### Initial Fetch

On Friends page or Dashboard load:

```
GET /presence/friends
```

Use this to hydrate initial presence state.

### Live Updates (Optional)

After connecting, send:

```json
{ "type": "subscribe", "friends": [/* friend ids */] }
```

Receive server push messages:

```json
{
  "type": "presence:update",
  "userId": number,
  "online": boolean,
  "lastSeen": number
}
```

### Reconnect Logic

* Implement auto-reconnect with exponential backoff.
* Avoid duplicate heartbeat intervals.
* Multiple browser tabs are allowed—backend counts connections to determine true online/offline state.

---

## Security & UX

### Authentication

* Always validate JWT on WebSocket connect and REST endpoints.
* Do not rely solely on cookies.

### Multiple Connections

* A user is online as long as **any** tab has an active connection.
* Mark offline only when all connections are closed or time out.

### Fallback Mode

* If the WebSocket cannot connect:

  * Poll `GET /presence/friends` every 30–60 seconds.

---

## Deliverables

* `backend/src/presence/store.ts`
* `backend/src/routes/presence/presenceRoutes.ts`
* Presence route registration in `index.ts`
* Minimal frontend presence client (`presence.ts` or `socket.ts`)

  * Connect
  * Heartbeat
  * Reconnect
* Manual testing harness for:

  * connect
  * heartbeat
  * disconnect
  * REST presence endpoint
