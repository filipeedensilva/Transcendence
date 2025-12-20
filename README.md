*This project has been created as part of the 42 curriculum by jqueijo-, feden-pe, mvalerio, plashkar.*

# Transcendence

### Quick Navigation

- [Description](#description)
- [Instructions](#instructions)
  - [Public API Documentation](./PUBLIC_API.md)
- [Resources](#resources)
- [Team Information](#team-information)
- [Project Management](#project-management)
- [Technical Stack](#technical-stack)
- [Database Schema](#database-schema)
- [Features List](#features-list)
- [Modules](#modules)
- [Individual Contributions](##individual-contributions)

## Description
[⬆️Back to Top](#transcendence)

**Transcendence** is a full-stack web application developed as part of the 42 curriculum. The main goal of this project is to design, build, and deploy a modern, interactive online Pong game platform that integrates authentication, real-time gameplay, and social features.

### Project Goal
To provide a secure, engaging, and user-friendly environment where users can play Pong, connect with friends, participate in tournaments, and experience real-time interactions.

### Key Features
- Modern web interface with responsive design
- Real-time Pong gameplay with matchmaking
- Tournaments and User match history
- Local game mode as well as remote multiplayer
- Standard user management and authentication
- Friends system
- Secure authentication (OAuth, 2FA, JWT cookie)
- Multilingual support
- Dockerized deployment (backend, frontend, nginx)
- Public database API with access through API key

See [Features List](#features-list) for details.

## Instructions
[⬆️Back to Top](#transcendence)

### Prerequisites

Before running the project, make sure the following tools are installed on your system:

* **Docker** (version 20.10 or higher)
* **Docker Compose** (v2 recommended)
* **GNU Make**
* **Google Chrome** (latest version recommended)

#### Installing Docker & Docker Compose

Follow the official Docker installation guide for your operating system:

* [https://docs.docker.com/get-docker/](https://docs.docker.com/get-docker/)
* [https://docs.docker.com/compose/install/](https://docs.docker.com/compose/install/)

After installation, verify:

```sh
docker --version
docker compose version
```

#### Installing Make

* **Linux (Debian/Ubuntu)**:

```sh
sudo apt install make
```

---

### Environment Configuration

This project relies on environment variables for authentication, security, and external integrations.

1. Copy the environment template:

```sh
cp env.schema .env
```

2. Fill in the required values in `.env`.

#### Required Environment Variables

You **must request the following keys from the project developers**:

* **OAuth credentials**

  * Google OAuth keys
  * 42 OAuth keys
* **API keys**

  * Public API key
  * Admin API key
* **JWT and security-related secrets**
* **Database credentials**

Without these values, authentication and some features will not work.

---

### Running the Project

1. Ensure Docker is running.
2. From the project root directory, build and start all services:

```sh
make
```

This will:

* Build frontend, backend, and nginx containers
* Start the database and required services
* Apply necessary configurations automatically

3. Open your browser and navigate to:

```
https://localhost:1025
```

(Note, this project is `https` only, trying to run with `http://` will not work)

---

### Useful Commands

* Stop and remove all containers:

```sh
make down
```

* Verify containers are running:

```bash
docker ps
```

* Rebuild containers and application:

```sh
make re
```

* Remove containers and volumes:

```sh
make fclean
```

* List all makefile targets:

```sh
make help
```

---

### Notes

* No local dependency installation is required outside of Docker.
* All services are containerized and orchestrated via Docker Compose.
* If authentication fails or certain features are unavailable, verify that all required `.env` variables are correctly set.
* For missing credentials or access issues, contact the project developers.

---

### Public API Documentation

For details on using the public API (endpoints, authentication, examples, and error handling), see the dedicated documentation:

- [Transcendence Public API Guide](./PUBLIC_API.md)

This file contains all the information needed to interact with the public API, including how to use your API key, available endpoints, and example requests.

---

## Resources
[⬆️Back to Top](#transcendence)

### Technical References

The following resources were used during the design and implementation of this project:

* **Docker**

  * Official Docker documentation
    *[https://docs.docker.com/](https://docs.docker.com/)*
* **Docker Compose**

  * Official Docker Compose documentation
    *[https://docs.docker.com/compose/](https://docs.docker.com/compose/)*
* **Node.js**

  * Official Nodejs documentation
    *[https://nodejs.org/docs/latest/api/](https://nodejs.org/docs/latest/api/)*
* **Fastify**

  * Fastify web framework documentation
    *[https://www.fastify.io/docs/latest/](https://www.fastify.io/docs/latest/)*
* **Fastify Swagger**

  * Documentation: [https://github.com/fastify/fastify-swagger](https://github.com/fastify/fastify-swagger)

* **WebSockets**

  * WebSocket protocol overview (RFC 6455)
    *[https://datatracker.ietf.org/doc/html/rfc6455](https://datatracker.ietf.org/doc/html/rfc6455)*
* **PostgreSQL**

  * PostgreSQL official documentation
    *[https://www.postgresql.org/docs/](https://www.postgresql.org/docs/)*
* **OAuth 2.0**

  * OAuth 2.0 authorization framework
    *[https://oauth.net/2/](https://oauth.net/2/)*
* **JWT (JSON Web Tokens)**

  * JWT introduction and specification
    *[https://jwt.io/introduction](https://jwt.io/introduction)*
* **better-sqlite3 (Node.js)**

  * Documentation: [https://github.com/WiseLibs/better-sqlite3](https://github.com/WiseLibs/better-sqlite3)
  * Used for synchronous, performant SQLite database access in the backend

* **Vite**

  * Documentation: [https://vitejs.dev/guide/](https://vitejs.dev/guide/)
  * Used as the frontend build tool and development server

* **Tailwind CSS**

  * Documentation: [https://tailwindcss.com/docs](https://tailwindcss.com/docs)
  * Used for styling and responsive UI design
* **Pong Game Mechanics**

  * Classic Pong gameplay concepts and implementations
    *Placeholder: add article or tutorial link*

---

### Use of Artificial Intelligence

AI tools were used as **development assistance**, not as a replacement for understanding or decision-making.

Specifically, AI was used for:

* **Code explanations and reasoning**

  * Understanding complex logic (e.g., WebSocket presence tracking, backend state management).
* **Refactoring suggestions**

  * Improving readability, structure, and maintainability of existing code.
* **Debugging support**

  * Identifying logical issues, unreachable code paths, and edge cases.
* **Documentation assistance**

  * Helping structure and improve clarity of the README and internal documentation.

AI was **not** used to blindly generate complete solutions without review.
All generated suggestions were **reviewed, adapted, and validated** by the development team to ensure correctness and compliance with project requirements.

---


## Team Information
[⬆️Back to Top](#transcendence)

The project was developed by a team of four members.
At this stage of the project, **all team members shared all core roles** to ensure full understanding of the product, architecture, and development workflow.

### 👤 jqueijo-

**Roles:** Product Owner (PO), Project Manager (PM) / Scrum Master, Technical Lead, Developer

**Responsibilities:**

Main responsible for backend features

---

### 👤 feden-pe

**Roles:** Product Owner (PO), Project Manager (PM) / Scrum Master, Technical Lead, Developer

**Responsibilities:**

Main responsible for authentication features

---

### 👤 mvalerio

**Roles:** Product Owner (PO), Project Manager (PM) / Scrum Master, Technical Lead, Developer

**Responsibilities:**

Main responsible for game features

---

### 👤 plashkar

**Roles:** Product Owner (PO), Project Manager (PM) / Scrum Master, Technical Lead, Developer

**Responsibilities:**

Main responsible for frontend features

---

**Note:**
Due to the team size and educational nature of the project, responsibilities were intentionally shared. This ensured that every team member gained experience in **product design, project management, system architecture, and hands-on development**.
See [Individual Contributions](#individual-contributions) for details.

---

## Project Management
[⬆️Back to Top](#transcendence)

### Team Organization

- Weekly in-person meetings to discuss progress, plan next steps, and resolve blockers.
- Initial task distribution was done by modules at the start of the project.
- As development progressed, tasks were assigned based on team members' familiarity with specific technologies and areas of the codebase.

### Tools Used

- **GitHub**: Used for version control, code hosting, and Pull Requests. All merges to main were reviewed via PRs.
- **Notion**: Used to keep track of tasks, TODOs, and project documentation.

### Communication Channels

- **WhatsApp**: Daily communication for quick updates and coordination.
- **Discord**: Used for voice calls and more in-depth discussions.

---

## Technical Stack
[⬆️Back to Top](#transcendence)

### Frontend Technologies

* **Vite**
  Modern frontend build tool and development server, providing fast startup, hot module replacement, and optimized production builds.
* **TypeScript**
  Used to ensure type safety, improve maintainability, and reduce runtime errors in the frontend codebase.
* **Tailwind CSS**
  Utility-first CSS framework used to build responsive and consistent user interfaces efficiently.
* **Babylon.js**
  JavaScript 3D engine used to render and manage the Pong game graphics and real-time gameplay visuals.

### Backend Technologies

* **Fastify**
  High-performance Node.js web framework used to build the REST API and WebSocket server.
* **TypeScript**
  Provides strong typing and improved reliability across backend logic.
* **Fastify Plugins**

  * `@fastify/jwt` – JWT authentication using HTTP-only cookies
  * `@fastify/oauth2` – OAuth authentication with Google and 42
  * `@fastify/websocket` – Real-time WebSocket communication (presence, game state)
  * `@fastify/swagger` & `@fastify/swagger-ui` – API documentation
  * `@fastify/rate-limit`, `@fastify/cors`, `@fastify/static`, `@fastify/multipart` – Security, static assets, and file uploads

### Database System

* **SQLite (via better-sqlite3)**
  SQLite is used as the project database, accessed synchronously using the `better-sqlite3` library.

**Why SQLite was chosen:**

* Lightweight and easy to deploy
* No external database server required
* Ideal for a contained, Dockerized project
* Sufficient performance and reliability for the project’s scale
* `better-sqlite3` integrates cleanly with Node.js and Fastify

### Other Significant Technologies & Libraries

* **Docker & Docker Compose**
  Used to containerize the frontend, backend, and reverse proxy, ensuring consistent environments across development and evaluation.
* **OAuth 2.0**
  Enables secure authentication via Google and 42 APIs.
* **Speakeasy & QRCode**
  Used to implement two-factor authentication (2FA).
* **Sharp**
  Image processing library used for avatar uploads and resizing.
* **Nginx**
  Acts as a reverse proxy and entry point for the application.

### Justification for Major Technical Choices

* **Fastify** was chosen for its performance, plugin ecosystem, and excellent support for WebSockets and TypeScript.
* **Vite** provides a fast and modern frontend development workflow, well-suited for a TypeScript and Tailwind-based project.
* **SQLite** simplifies deployment while remaining powerful enough for the project’s requirements.
* **Docker** guarantees identical runtime behavior across all machines, reducing setup issues during evaluation.
* **WebSockets** are essential for real-time features such as online presence, remote player live games, and instant updates.

---

## Database Schema
[⬆️Back to Top](#transcendence)

### Overview

The database is relational and centers around **users**, **authentication**, **games**, and **social interactions** (friends, matches, tournaments).

---

### Visual Representation

```
┌──────────────────┐
│      users       │
├──────────────────┤
│ user_id PK       │◄───────────────┐
│ username UNIQUE  │                │
│ alias            │                │
│ email UNIQUE     │                │
│ password         │                │
│ loginType        │                │
│ twoFASecret      │                │
│ twoFAEnabled     │                │
│ created_at       │                │
└───────┬──────────┘                │
        │                           │
        │                           │
        │                 ┌─────────┴─────────┐
        │                 │      matches      │
        │                 ├───────────────────┤
        │                 │ match_id PK       │
        │                 │ tournament_id FK  │
        │                 │ player1_id FK ────┤
        │                 │ player2_id FK ────┤
        │                 │ winner_id FK  ────┤
        │                 │ round             │
        │                 │ score_p1          │
        │                 │ score_p2          │
        │                 │ created_at        │
        │                 └─────────┬─────────┘
        │                           │
        │                           │
┌───────┴──────────┐      ┌─────────┴──────────┐
│   tournaments    │      │ tournament_players │
├──────────────────┤      ├────────────────────┤
│ tournament_id PK │◄─────┤ tournament_id PK,FK│
│ name             │      │ player_id PK,FK ───┼─────► users.user_id
│ status           │      └────────────────────┘
│ size             │
│ rounds           │
│ created_at       │
└──────────────────┘


┌──────────────────────┐
│   friend_requests    │
├──────────────────────┤
│ request_id PK        │
│ sender_id FK ────────┼─────► users.user_id
│ receiver_id FK ──────┼─────► users.user_id
│ created_at           │
└──────────────────────┘


┌──────────────────────┐
│        friends       │
├──────────────────────┤
│ user_id_1 PK,FK ─────┼─────► users.user_id
│ user_id_2 PK,FK ─────┼─────► users.user_id
│ created_at           │
└──────────────────────┘
```

---

### Tables and Key Fields


#### `users`
* `user_id` (INTEGER, PK)
* `username` (TEXT, UNIQUE)
* `alias` (TEXT, nullable)
* `email` (TEXT, UNIQUE)
* `password` (TEXT, nullable)
* `loginType` (TEXT)
* `twoFASecret` (TEXT, nullable)
* `twoFAEnabled` (BOOLEAN)
* `created_at` (TEXT TIMESTAMP)

#### `tournaments`
* `tournament_id` (INTEGER, PK)
* `name` (TEXT)
* `status` (TEXT)
* `size` (INTEGER)
* `rounds` (INTEGER)
* `created_at` (TEXT TIMESTAMP)

#### `tournament_players`
* `tournament_id` (INTEGER, PK, FK → tournaments.tournament_id)
* `player_id` (INTEGER, PK, FK → users.user_id)

#### `matches`
* `match_id` (INTEGER, PK)
* `tournament_id` (INTEGER, FK → tournaments.tournament_id, nullable)
* `player1_id` (INTEGER, FK → users.user_id)
* `player2_id` (INTEGER, FK → users.user_id)
* `round` (INTEGER, nullable)
* `winner_id` (INTEGER, FK → users.user_id, nullable)
* `score_p1` (INTEGER, nullable)
* `score_p2` (INTEGER, nullable)
* `created_at` (TEXT TIMESTAMP)

#### `friend_requests`
* `request_id` (INTEGER, PK)
* `sender_id` (INTEGER, FK → users.user_id)
* `receiver_id` (INTEGER, FK → users.user_id)
* `created_at` (TEXT TIMESTAMP)

#### `friends`
* `user_id_1` (INTEGER, PK, FK → users.user_id)
* `user_id_2` (INTEGER, PK, FK → users.user_id)
* `created_at` (TEXT TIMESTAMP)

---

## Features List
[⬆️Back to Top](#transcendence)

| Feature                             | Description                                                                                                                              | Main Responsibles       |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| **Local Pong Game**                 | Play Pong against the computer on the same device.                                                                                       | `mvalerio` |
| **Real-Time Multiplayer Pong**      | WebSocket-based multiplayer gameplay against remote players, with real-time state synchronization.                                       | `mvalerio` |
| **User Authentication**             | Sign up and login via JWT cookies, Google OAuth2, 42 OAuth2, optional 2FA using QR codes.                                                | `feden-pe`, `jqueijo-` |
| **Tournament System**               | Create, join, and manage tournaments; automatic round and match generation; winner tracking.                                             | `jqueijo-`, `mvalerio` |
| **Friends System**                  | Send/accept friend requests, maintain friend list, track online/offline presence.                                                        | `jqueijo-` |
| **User Profile Management**         | Edit user information, manage avatars (upload and image processing), view profile details.                                               | `feden-pe`, `jqueijo-` |
| **Backend API & Database**          | Fastify API endpoints for all functionality, SQLite database using `better-sqlite3`, schema with users, matches, tournaments, friends.   | `jqueijo-` |
| **Modern Frontend**          | Fastify API endpoints for all functionality, SQLite database using `better-sqlite3`, schema with users, matches, tournaments, friends.   | `plashkar` |
| **Public API with Key Access**      | API endpoints for public consumption secured by API keys.                                                                                | `jqueijo-` |
| **Security & Middleware**           | Rate limiting, CORS handling, JWT verification, and secure handling of sensitive data.                                                   | `jqueijo-`,  `feden-pe`           |
| **Game Statistics & Match History** | Track and display user performance, match results, and tournament outcomes.                                                              | `plashkar` |
| **Multi-Language Support**          | Supports multiple languages including right-to-left (RTL) scripts.                                                                       | `plashkar` |
| **3D Game Rendering**               | Use Babylon.js for advanced 3D Pong visualization.                                                                                       | `mvalerio` |
| **Docker Deployment**               | Containerized backend, frontend, and nginx setup using Docker and Docker Compose for consistent development and production environments. | `plashkar` |

### Notes

Almost all features had contributions from all team members, above are only the main responsibles for each feature.
See [Individual Contributions](#individual-contributions) for details.

---

## Modules
[⬆️Back to Top](#transcendence)

| Module                                                                       | Type  | Points | Justification                                                                                                                                                                                 | Implementation Details                                                                                                                                                                                                                                         | Team Members |
| ---------------------------------------------------------------------------- | ----- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| **Framework-based Frontend & Backend** (Vite, Tailwind, Babylon.js, Fastify) | Major | 2      | The subject requires the use of modern frameworks to ensure maintainability, scalability, and performance. This module structures both client and server logic using industry-standard tools. | Frontend built with Vite for fast bundling and HMR, Tailwind CSS for utility-first responsive styling, and Babylon.js for game rendering. Backend implemented with Fastify, leveraging its plugin system, schema validation, and async performance advantages. |   `jqueijo-`, `plashkar`        |
| **Real-Time Features via WebSockets**                                        | Major | 2      | Real-time interaction is a core requirement for multiplayer gameplay and social features. This module enables instantaneous state updates across clients.                                     | Implemented using Fastify WebSocket support. Handles player input, game state synchronization, online/offline presence, and friend status updates with connection lifecycle management.                                                                        | `jqueijo-`,  `mvalerio`         |
| **Public API with API Key Access**                                           | Major | 2      | Provides external access to selected application data in a controlled and secure manner, fulfilling the public API requirement of the subject.                                                | REST API endpoints protected by API key middleware, rate limiting per key, and Swagger/OpenAPI documentation. Includes more than five endpoints exposing user profiles, statistics, and match data.                                                            |  `jqueijo-`          |
| **Standard User Management & Authentication**                                | Major | 2      | Required for any user-centric application. Provides secure account management and access control across the platform.                                                                         | User registration, login, logout, profile updates, password hashing, JWT-based sessions, and role-based access enforcement implemented on the backend and integrated into the frontend flows.                                                                  | `feden-pe`, `jqueijo-`           |
| **Complete Web-Based Game (Pong)**                                           | Major | 2      | The central deliverable of the project. Demonstrates real-time gameplay, input handling, and client-server interaction in a browser environment.                                              | Local AI-based Pong mode and remote multiplayer mode implemented. Game logic shared across modes, with authoritative server validation in multiplayer matches.                                                                                                 | `mvalerio`         |
| **Advanced 3D Graphics** (Babylon.js)                                        | Major | 2      | Enhances the game beyond basic 2D requirements, providing modern visuals and technical depth.                                                                                                 | Babylon.js used to render the game arena, paddles, and ball in 3D, including camera management, lighting, shadows, and animation loops synchronized with gameplay state.                                                                                       | `mvalerio`        |
| **Tournament System**                                                        | Minor | 1      | Adds structured competitive play and increases application depth beyond single matches.                                                                                                       | Backend logic generates brackets and rounds, tracks match progression and winners. Frontend provides tournament creation, joining, and bracket visualization.                                                                                                  | `mvalerio`, `jqueijo-`        |
| **Multi-Language Support**                                                   | Minor | 1      | Improves accessibility and usability for an international audience.                                                                                                                           | Portuguese, English and Farsi languages available. Text resources stored in i18n files with dynamic language switching. UI updates without reload and persists user language preference.                                                                                                                          | `plashkar`         |
| **Right-to-Left (RTL) Language Support**                                     | Minor | 1      | Required to properly support languages such as Farsi, which cannot be displayed correctly using default LTR layouts.                                                                          | CSS logical properties and layout adjustments applied dynamically when RTL languages are selected, ensuring correct text flow and component alignment.                                                                                                         | `plashkar`        |
| **OAuth 2.0 Remote Authentication** (Google, 42)                             | Minor | 1      | Simplifies user onboarding while increasing security and convenience.                                                                                                                         | Implemented using Fastify OAuth2 plugin with Google and 42 providers, handling authorization flows, token exchange, and account linking.                                                                                                                       | `feden-pe`        |
| **Two-Factor Authentication (2FA)**                                          | Minor | 1      | Adds an extra security layer to protect user accounts.                                                                                                                                        | TOTP-based 2FA implemented using Speakeasy. QR codes generated for authenticator apps, with verification during login and secure secret storage.                                                                                                               | `feden-pe`         |
| **Custom Module: JWT Authentication via HTTP-only Cookies**                  | Minor | 1      | Custom module chosen to improve security beyond basic token storage mechanisms.                                                                                                               | JWTs stored in HTTP-only cookies to mitigate XSS attacks. Token verification handled via Fastify middleware with automatic renewal and logout handling.                                                                                                        | `feden-pe`         |

---

### Point Calculation

* **Major Modules:** 6 × 2 pts = **12 pts**
* **Minor Modules:** 6 × 1 pt = **6 pts**

**Total: 18 Points**

---

### Final Justification

All selected modules align directly with the subject’s requirements and evaluation criteria.
Major modules focus on **core architecture, gameplay, and real-time interaction**, while minor modules enhance **security, accessibility, and user experience**.
Custom modules were chosen to demonstrate best practices and technical maturity beyond the minimum requirements.

---

### Notes

Most modules had contributions from all team members, above are only the main responsibles for each modules.
See [Individual Contributions](#individual-contributions) for details.

## Individual Contributions
[⬆️Back to Top](#transcendence)

This section provides a **detailed breakdown of each team member’s contributions**, as required by the subject.
While all members collaborated across the project, each person had **primary ownership** over specific features, modules, and technical areas.

---

### 👤 jqueijo-

**Primary Focus:** Backend architecture, APIs, database design, real-time infrastructure

#### Main Contributions

* Designed and implemented the **backend architecture** using Fastify and TypeScript.
* Defined and maintained the **database schema** (users, matches, tournaments, friends, friend requests).
* Implemented **REST API endpoints** for users, matches, tournaments, friends, and statistics.
* Developed the **Public API** with API key authentication, rate limiting, and Swagger documentation.
* Implemented **WebSocket infrastructure** for real-time features (online presence, friend status updates).
* Led backend-side implementation of the **tournament system** (bracket generation, rounds, match progression).
* Implemented some **security middleware** (API key validation, rate limiting, CORS, password hashing).
* Implemented avatar management.

#### Related Modules

* Framework-based Backend (Major)
* Real-Time Features via WebSockets (Major)
* Public API with API Key Access (Major)
* Standard User Management & Authentication (Major)
* Tournament System (Minor)

#### Challenges & Solutions

* **Challenge:** Managing multiple foreign-key relationships (users, matches, tournaments) without data inconsistency.
  **Solution:** Careful schema constraints, cascading deletes, and transaction-safe database operations.
* **Challenge:** Handling WebSocket lifecycle events (disconnects, reconnections).
  **Solution:** Implemented live friendship related updates and cleanup logic by creating an `OnlinePresence store` to maintain correct online/offline state.
  * **Challenge:** Unfamiliarity with API routes
  **Solution:** Reading documentation, building routes using schemas and standard json responses.

---

### 👤 feden-pe

**Primary Focus:** Authentication, security, account management

#### Main Contributions

* Implemented **user authentication flows** (registration, login, logout).
* Integrated **OAuth 2.0 authentication** with Google and 42 providers.
* Designed and implemented the **Two-Factor Authentication (2FA)** system using TOTP.
* Implemented **JWT-based authentication using HTTP-only cookies**.
* Implemented **profile management features** (user data updates).

#### Related Modules

* Standard User Management & Authentication (Major)
* OAuth 2.0 Remote Authentication (Minor)
* Two-Factor Authentication (2FA) (Minor)
* Custom JWT Cookie Module (Minor)

#### Challenges & Solutions

* **Challenge:** Securely combining OAuth, JWT cookies, and optional 2FA without breaking UX.
  **Solution:** Designed a clear authentication flow with conditional 2FA validation and unified session handling.
* **Challenge:** Preventing XSS-related token leakage.
  **Solution:** Used HTTP-only cookies and backend-only token validation.

---

### 👤 mvalerio

**Primary Focus:** Game logic, real-time gameplay, 3D rendering

#### Main Contributions

* Implemented **core Pong gameplay logic** (movement, collisions, scoring).
* Developed **local single-player mode** with AI opponent.
* Implemented **real-time multiplayer Pong**, including input handling and state synchronization.
* Integrated **Babylon.js** for advanced 3D rendering of the game.
* Designed **shared game logic** usable by both local and remote modes.
* Contributed to **tournament match flow** from the gameplay side.

#### Related Modules

* Complete Web-Based Game (Major)
* Advanced 3D Graphics (Major)
* Real-Time Features via WebSockets (Major)
* Tournament System (Minor)

#### Challenges & Solutions

* **Challenge:** Synchronizing real-time game state across clients with minimal latency.
  **Solution:** Server-authoritative game state with client input transmission via WebSockets.
* **Challenge:** Integrating 3D rendering without impacting gameplay performance.
  **Solution:** Decoupled rendering loop from core game logic.

---

### 👤 plashkar

**Primary Focus:** Frontend architecture, UI/UX, internationalization, deployment

#### Main Contributions

* Designed and implemented the **frontend architecture** using Vite, TypeScript, and Tailwind CSS.
* Built UI components for **authentication, profiles, friends, tournaments, and statistics**.
* Implemented **real-time frontend updates** for game state and presence indicators.
* Developed **multi-language support** (EN, PT, FA) with dynamic switching.
* Implemented **RTL (Right-to-Left) layout support** for Farsi.
* Led **Docker and Docker Compose setup** for frontend, backend, and nginx.
* Integrated frontend with **Public API and backend services**.

#### Related Modules

* Framework-based Frontend (Major)
* Multi-Language Support (Minor)
* RTL Language Support (Minor)
* Docker Deployment (Implicit / supporting module)

#### Challenges & Solutions

* **Challenge:** Supporting RTL layouts without duplicating components.
  **Solution:** Used CSS logical properties and dynamic direction switching.
* **Challenge:** Coordinating frontend state with real-time backend events.
  **Solution:** Centralized state handling tied to WebSocket events.

---

### Collaboration Notes

* All major architectural decisions were discussed collectively.
* Code reviews were performed via GitHub Pull Requests.
* Knowledge sharing and co-coding ensured that **no feature was a black box owned by a single member**.
* Final integration and testing were performed collaboratively before delivery.

---
