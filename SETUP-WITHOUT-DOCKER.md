# Setup Without Docker

This guide provides instructions for setting up the Gaming Analytics Dashboard without Docker, using locally installed database services or lightweight alternatives.

## Prerequisites

- Node.js 18+ ([Download](https://nodejs.org/))
- Git
- One of the following database setups:
  - **Option A**: PostgreSQL installed locally (recommended for production-like environment)
  - **Option B**: SQLite (lightweight, file-based, good for development)

## Database Options

### Option A: Local PostgreSQL Installation

**Windows:**

1. Download PostgreSQL from [postgresql.org](https://www.postgresql.org/download/windows/)
2. Run the installer and follow the setup wizard
3. Remember the password you set for the `postgres` user
4. PostgreSQL will run as a Windows service automatically

**macOS:**

```bash
# Using Homebrew
brew install postgresql@15
brew services start postgresql@15

# Create database
createdb gaming_analytics_db
```

**Linux (Ubuntu/Debian):**

```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Create database and user
sudo -u postgres psql
CREATE DATABASE gaming_analytics_db;
CREATE USER gaming_analytics WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE gaming_analytics_db TO gaming_analytics;
\q
```

### Option B: SQLite (Simplest for Development)

No installation required! SQLite is file-based and will be installed as an npm package.

**Pros:**

- Zero configuration
- No separate database service to run
- Perfect for development and testing
- Data stored in a single file

**Cons:**

- Not suitable for production
- Limited concurrent write performance
- No built-in user management

## Redis Alternatives

Redis is used for caching and job queues. For local development without Docker, you have these options:

### Option 1: Install Redis Locally

**Windows:**

1. Download Redis from [redis.io](https://redis.io/download) or use [Memurai](https://www.memurai.com/) (Redis-compatible for Windows)
2. Install and start the service

**macOS:**

```bash
brew install redis
brew services start redis
```

**Linux:**

```bash
sudo apt install redis-server
sudo systemctl start redis-server
sudo systemctl enable redis-server
```

### Option 2: In-Memory Cache (No Redis)

For development, you can use an in-memory cache implementation that doesn't require Redis:

- **node-cache**: Simple in-memory caching
- **memory-cache**: Lightweight alternative
- **lru-cache**: Least Recently Used cache

The application will automatically fall back to in-memory caching if Redis is not available.

### Option 3: Skip Redis Entirely for Development

You can disable caching and use synchronous job processing for local development. This is the simplest option but may impact performance.

## MongoDB Alternatives

MongoDB is used for session storage. For local development:

### Option 1: Install MongoDB Locally

**Windows:**

1. Download MongoDB Community Server from [mongodb.com](https://www.mongodb.com/try/download/community)
2. Install and start MongoDB as a service

**macOS:**

```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux:**

```bash
# Follow official MongoDB installation guide for your distribution
# https://docs.mongodb.com/manual/administration/install-on-linux/
```

### Option 2: Use PostgreSQL for Sessions

You can store sessions in PostgreSQL instead of MongoDB by using `connect-pg-simple`:

```bash
npm install connect-pg-simple
```

This eliminates the need for MongoDB entirely.

### Option 3: Memory Store (Development Only)

For quick local development, use in-memory session storage (sessions will be lost on server restart):

```javascript
// No additional database needed
// Sessions stored in server memory
```

## Quick Setup Guide

### 1. Clone and Install Dependencies

```bash
git clone <repository-url>
cd gaming-analytics-dashboard
npm install
```

### 2. Choose Your Database Configuration

#### Configuration A: PostgreSQL + In-Memory Cache (Recommended)

Create `.env` file:

```env
# Database
DATABASE_TYPE=postgres
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=gaming_analytics_db
DATABASE_USER=gaming_analytics
DATABASE_PASSWORD=your_password

# Cache (in-memory fallback)
REDIS_ENABLED=false
CACHE_TYPE=memory

# Sessions (PostgreSQL)
SESSION_STORE=postgres

# App
NODE_ENV=development
PORT=3001
JWT_SECRET=your-secret-key-change-in-production
ENCRYPTION_KEY=your-32-byte-hex-key-change-in-production
```

#### Configuration B: SQLite + In-Memory Everything (Simplest)

Create `.env` file:

```env
# Database
DATABASE_TYPE=sqlite
DATABASE_PATH=./data/gaming_analytics.db

# Cache (in-memory)
REDIS_ENABLED=false
CACHE_TYPE=memory

# Sessions (in-memory)
SESSION_STORE=memory

# App
NODE_ENV=development
PORT=3001
JWT_SECRET=your-secret-key-change-in-production
ENCRYPTION_KEY=your-32-byte-hex-key-change-in-production
```

### 3. Install Database-Specific Dependencies

**For PostgreSQL:**

```bash
npm install pg
```

**For SQLite:**

```bash
npm install better-sqlite3
```

**For PostgreSQL sessions:**

```bash
npm install connect-pg-simple
```

### 4. Run Database Migrations

**PostgreSQL:**

```bash
npm run migrate:latest
```

**SQLite:**

```bash
npm run migrate:latest
# Creates ./data/gaming_analytics.db automatically
```

### 5. Start the Application

```bash
# Start backend
npm run dev:backend

# In another terminal, start frontend
npm run dev:frontend
```

## Verifying Your Setup

### Check Database Connection

**PostgreSQL:**

```bash
# Using psql
psql -h localhost -U gaming_analytics -d gaming_analytics_db -c "SELECT version();"

# Or using a GUI tool like pgAdmin, DBeaver, or TablePlus
```

**SQLite:**

```bash
# Check if database file exists
ls -la ./data/gaming_analytics.db

# Or use SQLite CLI
sqlite3 ./data/gaming_analytics.db "SELECT sqlite_version();"
```

### Check Application Health

```bash
# Backend health check
curl http://localhost:3001/health

# Should return: {"status":"ok","database":"connected"}
```

### Check Frontend

Open browser to `http://localhost:5173` (Vite default port)

## Development Workflow

### Starting Services

**With PostgreSQL:**

```bash
# PostgreSQL should already be running as a service
# Just start the application
npm run dev
```

**With SQLite:**

```bash
# No database service needed
# Just start the application
npm run dev
```

### Stopping Services

```bash
# Stop the application (Ctrl+C in terminal)

# PostgreSQL will keep running (it's a system service)
# To stop PostgreSQL (optional):
# Windows: Services app → PostgreSQL → Stop
# macOS: brew services stop postgresql@15
# Linux: sudo systemctl stop postgresql
```

### Resetting Data

**PostgreSQL:**

```bash
# Drop and recreate database
npm run db:reset

# Or manually:
psql -h localhost -U gaming_analytics -d postgres -c "DROP DATABASE gaming_analytics_db;"
psql -h localhost -U gaming_analytics -d postgres -c "CREATE DATABASE gaming_analytics_db;"
npm run migrate:latest
```

**SQLite:**

```bash
# Simply delete the database file
rm ./data/gaming_analytics.db

# Run migrations to recreate
npm run migrate:latest
```

## Performance Considerations

### Without Redis

- API response caching will use in-memory cache (limited by Node.js memory)
- Background jobs will run synchronously or use in-memory queue
- Rate limiting will use in-memory store (not shared across instances)

**Impact:** Suitable for development and small-scale deployments. For production, Redis is recommended.

### Without MongoDB

- Sessions stored in PostgreSQL or memory
- Slightly slower session lookups compared to MongoDB
- No impact on core functionality

**Impact:** Minimal. PostgreSQL is perfectly suitable for session storage.

### SQLite Limitations

- Single-writer limitation (one write at a time)
- Not suitable for high-concurrency scenarios
- No network access (local file only)
- Limited to ~1TB database size

**Impact:** Perfect for development, not recommended for production.

## Recommended Configurations

### For Local Development (Simplest)

```
✅ SQLite for database
✅ In-memory cache
✅ In-memory sessions
✅ Synchronous job processing
```

### For Local Development (Production-like)

```
✅ PostgreSQL for database
✅ In-memory cache (or local Redis if available)
✅ PostgreSQL for sessions
✅ In-memory job queue
```

### For Production (Not Covered Here)

```
✅ PostgreSQL (managed service or dedicated server)
✅ Redis (managed service or dedicated server)
✅ MongoDB or PostgreSQL for sessions
✅ Redis-backed job queue
✅ Docker/Kubernetes for deployment
```

## Troubleshooting

### PostgreSQL Connection Issues

**Error: "password authentication failed"**

```bash
# Reset PostgreSQL password
# Windows: Use pgAdmin or SQL Shell
# macOS/Linux:
sudo -u postgres psql
ALTER USER gaming_analytics WITH PASSWORD 'new_password';
\q
```

**Error: "could not connect to server"**

```bash
# Check if PostgreSQL is running
# Windows: Services app → PostgreSQL
# macOS: brew services list
# Linux: sudo systemctl status postgresql
```

### SQLite Issues

**Error: "unable to open database file"**

```bash
# Create data directory
mkdir -p ./data

# Check permissions
chmod 755 ./data
```

**Error: "database is locked"**

```bash
# Another process is using the database
# Close any database browsers or tools
# Restart the application
```

### Port Conflicts

**Error: "Port 3001 already in use"**

```bash
# Find process using port
# Windows:
netstat -ano | findstr :3001

# macOS/Linux:
lsof -i :3001

# Kill the process or change PORT in .env
```

## Migration from Docker Setup

If you previously used Docker and want to migrate:

### 1. Export Data from Docker

```bash
# Export PostgreSQL data
docker exec gaming-analytics-postgres pg_dump -U gaming_analytics gaming_analytics_db > backup.sql

# Stop Docker services
docker-compose down
```

### 2. Import to Local PostgreSQL

```bash
# Create local database
createdb gaming_analytics_db

# Import data
psql -h localhost -U gaming_analytics -d gaming_analytics_db < backup.sql
```

### 3. Update Configuration

Update `.env` to use local services instead of Docker hostnames:

```env
DATABASE_HOST=localhost  # was 'postgres' in Docker
REDIS_HOST=localhost     # was 'redis' in Docker
MONGODB_HOST=localhost   # was 'mongodb' in Docker
```

## Additional Resources

- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [SQLite Documentation](https://www.sqlite.org/docs.html)
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices)
- [Knex.js Migrations](http://knexjs.org/guide/migrations.html)

## Getting Help

If you encounter issues:

1. Check the [Troubleshooting](#troubleshooting) section above
2. Review application logs: `npm run logs`
3. Check database connectivity: `npm run db:check`
4. Consult the main [README.md](./README.md) for general setup
5. Open an issue on GitHub with error details
