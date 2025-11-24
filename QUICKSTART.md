# Quick Start Guide

Get the Gaming Analytics Dashboard up and running in minutes!

## Prerequisites

- Node.js 18+ ([Download](https://nodejs.org/))
- Docker Desktop ([Download](https://www.docker.com/products/docker-desktop))
- Git

## Setup (Automated)

### On macOS/Linux:

```bash
chmod +x scripts/setup.sh
./scripts/setup.sh
```

### On Windows (PowerShell):

```powershell
.\scripts\setup.ps1
```

## Setup (Manual)

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
# Copy environment files
cp .env.example .env
cp packages/backend/.env.example packages/backend/.env

# Edit .env files as needed (defaults work for local development)
```

### 3. Start Databases

```bash
docker-compose up -d
```

Verify services are running:

```bash
docker-compose ps
```

You should see:

- ✅ gaming-analytics-postgres (port 5432)
- ✅ gaming-analytics-redis (port 6379)
- ✅ gaming-analytics-mongodb (port 27017)

### 4. Initialize Git Hooks

```bash
npm run prepare
```

### 5. Start Development Servers

```bash
npm run dev
```

This starts:

- 🎨 Frontend: http://localhost:5173
- 🚀 Backend: http://localhost:3000

## Verify Installation

### Check Frontend

Open http://localhost:5173 in your browser. You should see the Gaming Analytics Dashboard welcome screen with a glass-morphism card.

### Check Backend

```bash
curl http://localhost:3000/health
```

Expected response:

```json
{
  "status": "ok",
  "timestamp": "2025-01-20T...",
  "environment": "development"
}
```

### Check Databases

**PostgreSQL:**

```bash
docker exec -it gaming-analytics-postgres psql -U gaming_analytics -d gaming_analytics_db -c "SELECT version();"
```

**Redis:**

```bash
docker exec -it gaming-analytics-redis redis-cli ping
# Should return: PONG
```

**MongoDB:**

```bash
docker exec -it gaming-analytics-mongodb mongosh --eval "db.version()"
```

## Common Commands

### Development

```bash
# Start everything
npm run dev

# Start frontend only
npm run dev:frontend

# Start backend only
npm run dev:backend

# Build for production
npm run build

# Lint code
npm run lint

# Format code
npm run format
```

### Docker

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f

# Restart a service
docker-compose restart postgres

# Remove all data (⚠️ destructive)
docker-compose down -v
```

## Troubleshooting

### Port Already in Use

If you get "port already in use" errors:

**Frontend (5173):**

```bash
# Find and kill process
lsof -ti:5173 | xargs kill -9  # macOS/Linux
netstat -ano | findstr :5173   # Windows
```

**Backend (3000):**

```bash
lsof -ti:3000 | xargs kill -9  # macOS/Linux
netstat -ano | findstr :3000   # Windows
```

**Database Ports:**

```bash
# Stop Docker services
docker-compose down

# Check if ports are free
lsof -i :5432  # PostgreSQL
lsof -i :6379  # Redis
lsof -i :27017 # MongoDB
```

### Docker Issues

**Services won't start:**

```bash
# Check Docker is running
docker ps

# View service logs
docker-compose logs postgres
docker-compose logs redis
docker-compose logs mongodb

# Restart Docker Desktop
```

**Database connection errors:**

```bash
# Wait for services to be fully ready (can take 10-30 seconds)
docker-compose ps

# Check health status
docker-compose ps | grep healthy
```

### Module Not Found

```bash
# Clean install
rm -rf node_modules package-lock.json
rm -rf packages/*/node_modules packages/*/package-lock.json
npm install
```

### TypeScript Errors

```bash
# Rebuild TypeScript
npm run build

# Check for type errors
npx tsc --noEmit --workspace=packages/frontend
npx tsc --noEmit --workspace=packages/backend
```

## Next Steps

1. ✅ Environment is set up
2. 📖 Read the [README.md](./README.md) for detailed documentation
3. 📋 Check [tasks.md](./.kiro/specs/gaming-analytics-dashboard/tasks.md) for implementation roadmap
4. 🎯 Start implementing features from task #2 onwards

## Project Structure

```
gaming-analytics-dashboard/
├── packages/
│   ├── frontend/              # React application
│   │   ├── src/
│   │   │   ├── components/    # Reusable UI components
│   │   │   ├── pages/         # Page components
│   │   │   ├── store/         # Zustand state management
│   │   │   ├── types/         # TypeScript types
│   │   │   └── utils/         # Utility functions
│   │   └── package.json
│   │
│   └── backend/               # Express API
│       ├── src/
│       │   ├── routes/        # API routes
│       │   ├── services/      # Business logic
│       │   ├── models/        # Data models
│       │   ├── middleware/    # Express middleware
│       │   ├── types/         # TypeScript types
│       │   └── utils/         # Utility functions
│       └── package.json
│
├── scripts/                   # Setup scripts
├── .kiro/specs/              # Feature specifications
├── docker-compose.yml        # Database services
└── package.json              # Monorepo root
```

## Support

For issues or questions:

1. Check the [README.md](./README.md)
2. Review the [design document](./.kiro/specs/gaming-analytics-dashboard/design.md)
3. Check [requirements](./.kiro/specs/gaming-analytics-dashboard/requirements.md)

Happy coding! 🎮
