# -----------------------------
# Project variables (edit if needed)
# -----------------------------
DOCKER_COMPOSE	:= docker-compose.prod.yml
PROJECT_NAME	:= transcendence
SQLITE_DIR		:= ./backend/sqlite
DATABASE_DIR	:= ./backend/sqlite/db
AVATARS_DIR		:= ./backend/sqlite/avatars

COMPOSE := docker compose -p $(PROJECT_NAME) -f $(DOCKER_COMPOSE)

# Default goal
.DEFAULT_GOAL := up

# -----------------------------
# Main targets
# -----------------------------
# Bring up the stack (ensure certs exist first)
up: certs
	@mkdir -p $(SQLITE_DIR)
	@mkdir -p $(DATABASE_DIR)
	@mkdir -p $(AVATARS_DIR)
	$(COMPOSE) up -d --build
	@printf "\n%s.sslip.io:1025\n" "$$(ip a | grep inet | sed -n '3p' | awk '{print $$2}' | cut -d/ -f1)"

down:
	$(COMPOSE) down

restart:
	$(COMPOSE) down
	$(COMPOSE) up -d

status:
	@$(COMPOSE) ps

logs:
	$(COMPOSE) logs --tail=150

# Stream logs for one service: make logs/reverse-proxy
logs/%:
	$(COMPOSE) logs -f $*

# Exec into a service (bash if available, else sh): make exec/reverse-proxy
exec/%:
	@echo "→ Entering $* ..."
	-$(COMPOSE) exec $* bash || $(COMPOSE) exec $* sh

# Short alias: `make exec <service>`
exec:
	@if [ -z "$(filter-out $@,$(MAKECMDGOALS))" ]; then \
		echo "Usage: make exec <service_name>"; \
	else \
		$(MAKE) exec/$(filter-out $@,$(MAKECMDGOALS)); \
	fi

# -----------------------------
# Nginx helpers
# -----------------------------
nginx-test:
	$(COMPOSE) exec reverse-proxy nginx -t

nginx-reload: nginx-test
	$(COMPOSE) exec reverse-proxy nginx -s reload

# -----------------------------
# Certs (dev self-signed)
# -----------------------------
certs:
	@mkdir -p nginx/certs
	@if [ ! -s nginx/certs/dev.crt ] || [ ! -s nginx/certs/dev.key ]; then \
		echo "→ Generating self-signed TLS certs in nginx/certs (dev only)"; \
		docker run --rm -v "$$(pwd)/nginx/certs":/out alpine:3 sh -c '\
		  apk add --no-cache openssl >/dev/null && \
		  openssl req -x509 -nodes -newkey rsa:2048 -days 365 \
		    -keyout /out/dev.key \
		    -out /out/dev.crt \
		    -subj "/CN=localhost" \
		    -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"'; \
	else \
		echo "→ Certs already exist (nginx/certs/dev.crt & dev.key)"; \
	fi

# -----------------------------
# Cleanup
# -----------------------------
# Remove containers + images (keeps volumes)
clean:
	$(COMPOSE) down --rmi all

fclean: clean
	rm -fr $(SQLITE_DIR)

re: clean up

# -----------------------------
# Database utilities
# -----------------------------
# Recreate SQLite database: stop backend, delete DB files, start backend
database:
	$(COMPOSE) stop backend || true
	rm -rf $(DATABASE_DIR)
	mkdir -p $(DATABASE_DIR)
	$(COMPOSE) up -d --build backend
	@echo "→ Database recreated. Tail backend logs with: make logs/backend"

# -----------------------------
# Help
# -----------------------------
help:
	@echo ""
	@echo "Targets:"
	@echo "  up            Build & start (ensures certs exist)"
	@echo "  down          Stop & remove containers"
	@echo "  restart       Down + up"
	@echo "  status        Show services"
	@echo "  logs          Tail recent logs for all"
	@echo "  logs/<svc>    Follow logs for one service"
	@echo "  exec/<svc>    Shell into a service (bash/sh)"
	@echo "  exec <svc>    Same as above"
	@echo "  nginx-test    Run 'nginx -t' in reverse-proxy"
	@echo "  nginx-reload  Reload nginx after config change"
	@echo "  certs         Create dev self-signed TLS certs"
	@echo "  clean         Down & remove built images (keeps volumes)"
	@echo "  fclean        Clean & remove SQLite Directory"
	@echo "  re            Clean & Up"
	@echo "  database      Recreate SQLite DB (restart backend only)"
	@echo ""
	@echo "Variables:"
	@echo "  DOCKER_COMPOSE=$(DOCKER_COMPOSE)"
	@echo "  PROJECT_NAME=$(PROJECT_NAME)"

.PHONY: up down restart status logs exec nginx-test nginx-reload certs clean fclean re database help
