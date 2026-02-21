# Docker Setup Guide

> Complete guide to running NeatBoard with Docker.

**Version:** 2.0  
**Last Updated:** February 2026

---

## Quick Start

### Prerequisites

| Requirement    | Version | Notes                        |
| -------------- | ------- | ---------------------------- |
| Docker         | 24.x+   | Desktop or Engine            |
| Docker Compose | 2.x+    | Included with Docker Desktop |

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/anomalyco/neatboard.git
cd neatboard

# 2. Copy environment file
cp .env.docker .env

# 3. Generate secrets (required)
openssl rand -base64 32  # AUTH_SECRET
openssl rand -base64 32  # INTERNAL_API_SECRET

# 4. Edit .env with your values
nano .env

# 5. Start all services
docker-compose up -d

# 6. View logs
docker-compose logs -f

# 7. Access the app
# Open http://localhost:3000
```

---

## Services

The Docker setup includes 3 services:

| Service  | Container       | Port | Description         |
| -------- | --------------- | ---- | ------------------- |
| App      | neatboard-app   | 3000 | Next.js application |
| Database | neatboard-db    | 5432 | PostgreSQL          |
| Cache    | neatboard-redis | 6379 | Redis               |

---

## Configuration

### Environment Variables

Copy `.env.docker` to `.env` and configure:

```bash
# Required
AUTH_SECRET="openssl rand -base64 32"
INTERNAL_API_SECRET="openssl rand -base64 32"

# Google OAuth (get from console.cloud.google.com)
AUTH_GOOGLE_ID="your-client-id"
AUTH_GOOGLE_SECRET="your-client-secret"

# Optional - Stripe (for payments)
STRIPE_SECRET_KEY="sk_test_..."

# Optional - Resend (for emails)
RESEND_API_KEY="re_..."

# Optional - Redis (for caching)
UPSTASH_REDIS_REST_URL="https://..."
UPSTASH_REDIS_REST_TOKEN="..."
```

---

## Commands

### Start Services

```bash
# Start all services in background
docker-compose up -d

# Start with logs visible
docker-compose up

# Start specific service
docker-compose up -d app
```

### Stop Services

```bash
# Stop all services
docker-compose down

# Stop and remove volumes (deletes data)
docker-compose down -v
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f app
docker-compose logs -f db

# Last 100 lines
docker-compose logs --tail=100
```

### Database Commands

```bash
# Run migrations
docker-compose exec app pnpm prisma migrate deploy

# Push schema
docker-compose exec app pnpm prisma db push

# Seed database
docker-compose exec app pnpm prisma db seed

# Open Prisma Studio
docker-compose exec app pnpm prisma studio
```

### Rebuild

```bash
# Rebuild containers (after code changes)
docker-compose build --no-cache
docker-compose up -d
```

---

## Development vs Production

### Development (Live Reload)

For development with hot reload, use the existing local setup:

```bash
# Start only database
docker-compose up -d db

# Run locally with hot reload
pnpm dev
```

### Production (Docker)

For production-like testing with Docker:

```bash
# Build and start
docker-compose up -d --build

# Check health
curl http://localhost:3000/api/health
```

---

## Troubleshooting

### Database Connection Error

```bash
# Check if database is running
docker-compose ps

# Check database logs
docker-compose logs db

# Wait for database to be ready
docker-compose logs db | grep "database system is ready"
```

### Container Won't Start

```bash
# Check app logs
docker-compose logs app

# Common issues:
# - Missing .env file
# - Invalid AUTH_SECRET
# - Port 3000 already in use
```

### Reset Everything

```bash
# Stop all containers
docker-compose down

# Remove all volumes (including database)
docker-compose down -v

# Start fresh
docker-compose up -d
```

---

## Sharing with Team

To share with team members:

```bash
# 1. Ensure .env.docker is up to date with required fields
# 2. Team members copy it:
cp .env.docker .env

# 3. Update required secrets:
#    - AUTH_SECRET
#    - INTERNAL_API_SECRET

# 4. Start
docker-compose up -d
```

---

## Accessing Services

| Service  | URL                   | Notes             |
| -------- | --------------------- | ----------------- |
| App      | http://localhost:3000 | Main application  |
| Database | localhost:5432        | PostgreSQL        |
| Redis    | localhost:6379        | Redis (if needed) |

---

## Production Considerations

For production deployment, consider:

1. **Use secrets management** - Don't commit `.env` to git
2. **HTTPS** - Use a reverse proxy (Traefik, Nginx)
3. **Persistent storage** - Use named volumes for data
4. **Monitoring** - Add health checks and logging
5. **Updates** - Set up CI/CD for deployments

---

## Related Documentation

- [Developer Setup](./06-guides/developer-setup.md)
- [Deployment Guide](./06-guides/deployment.md)
