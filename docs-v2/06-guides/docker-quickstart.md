# Quick Start with Docker

> Get NeatBoard running in 5 minutes.

**Version:** 2.0  
**Last Updated:** February 2026

---

## For Team Members - Get Started Fast

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop) installed
- 4GB RAM available

### 5-Minute Setup

```bash
# 1. Clone the project
git clone https://github.com/anomalyco/neatboard.git
cd neatboard

# 2. Copy environment file
cp .env.docker .env

# 3. Generate required secrets
echo "AUTH_SECRET=$(openssl rand -base64 32)" >> .env
echo "INTERNAL_API_SECRET=$(openssl rand -base64 32)" >> .env

# 4. Start everything
docker-compose up -d

# 5. Wait for it to be ready (first time takes 3-5 minutes)
docker-compose logs -f app

# 6. Open in browser
# http://localhost:3000
```

That's it! 🎉

---

## What's Running

| Service  | URL                   | Description           |
| -------- | --------------------- | --------------------- |
| App      | http://localhost:3000 | NeatBoard application |
| Database | localhost:5432        | PostgreSQL            |
| Redis    | localhost:6379        | Redis (caching)       |

---

## Common Commands

```bash
# Start everything
docker-compose up -d

# Stop everything
docker-compose down

# View logs
docker-compose logs -f

# View logs (specific service)
docker-compose logs -f app

# Restart a service
docker-compose restart app

# Rebuild after code changes
docker-compose build --no-cache
docker-compose up -d
```

---

## Troubleshooting

### "Port already in use"

```bash
# Check what's using port 3000
lsof -i :3000

# Or stop the container and try again
docker-compose down
docker-compose up -d
```

### Database connection error

```bash
# Check if database is ready
docker-compose ps

# Wait a bit longer for database to initialize
docker-compose logs db
```

### Need to start fresh

```bash
# Remove everything including data
docker-compose down -v

# Start fresh
docker-compose up -d
```

---

## Accessing the App

- **URL:** http://localhost:3000
- **API Health:** http://localhost:3000/api/health

---

## Need Help?

Check the full [Docker Guide](./docker.md) for more details.

---

## Quick Reference Card

```
┌─────────────────────────────────────────────────────────┐
│  COMMAND CHEAT SHEET                                    │
├─────────────────────────────────────────────────────────┤
│  Start:      docker-compose up -d                     │
│  Stop:       docker-compose down                       │
│  Logs:       docker-compose logs -f                     │
│  Rebuild:    docker-compose build --no-cache           │
│  Reset:     docker-compose down -v                     │
│                                                         │
│  URL: http://localhost:3000                           │
└─────────────────────────────────────────────────────────┘
```
