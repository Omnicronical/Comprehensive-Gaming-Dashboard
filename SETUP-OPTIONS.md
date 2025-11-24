# Setup Options Quick Reference

Choose the setup that best fits your needs:

## 🚀 Option 1: Simplest (No Docker, No External Services)

**Best for:** Quick start, learning, prototyping

**What you need:**

- Node.js 18+
- Nothing else!

**Setup:**

```bash
npm install
cp .env.example .env
# Edit .env to use SQLite configuration
npm run dev
```

**Configuration (.env):**

```env
DATABASE_TYPE=sqlite
DATABASE_PATH=./data/gaming_analytics.db
REDIS_ENABLED=false
CACHE_TYPE=memory
SESSION_STORE=memory
```

**Pros:**

- ✅ Zero external dependencies
- ✅ Works on any machine
- ✅ Instant setup
- ✅ Perfect for development

**Cons:**

- ❌ Not production-ready
- ❌ Limited performance
- ❌ Data in single file

---

## 🔧 Option 2: Local Services (No Docker)

**Best for:** Production-like development, testing at scale

**What you need:**

- Node.js 18+
- PostgreSQL (installed locally)
- Optional: Redis (installed locally)

**Setup:**

```bash
# Install PostgreSQL for your OS
# See SETUP-WITHOUT-DOCKER.md for instructions

npm install
cp .env.example .env
# Edit .env to use PostgreSQL configuration
npm run migrate:latest
npm run dev
```

**Configuration (.env):**

```env
DATABASE_TYPE=postgres
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=gaming_analytics_db
DATABASE_USER=gaming_analytics
DATABASE_PASSWORD=your_password
REDIS_ENABLED=false  # or true if you installed Redis
CACHE_TYPE=memory    # or redis if enabled
SESSION_STORE=postgres
```

**Pros:**

- ✅ Production-like environment
- ✅ Better performance
- ✅ Scalable
- ✅ No Docker required

**Cons:**

- ❌ Requires PostgreSQL installation
- ❌ More setup steps
- ❌ Need to manage database service

---

## 🐳 Option 3: Docker Compose (Original)

**Best for:** Consistent team environments, closest to production

**What you need:**

- Node.js 18+
- Docker Desktop

**Setup:**

```bash
docker-compose up -d
npm install
cp .env.example .env
# .env already configured for Docker
npm run migrate:latest
npm run dev
```

**Configuration (.env):**

```env
DATABASE_TYPE=postgres
DATABASE_HOST=postgres  # Docker service name
DATABASE_PORT=5432
DATABASE_NAME=gaming_analytics_db
DATABASE_USER=gaming_analytics
DATABASE_PASSWORD=gaming_analytics_password
REDIS_ENABLED=true
REDIS_HOST=redis  # Docker service name
SESSION_STORE=mongodb
MONGODB_URI=mongodb://mongodb:27017/gaming_analytics
```

**Pros:**

- ✅ Consistent across all machines
- ✅ Easy to reset/clean
- ✅ Includes all services
- ✅ Production-like

**Cons:**

- ❌ Requires Docker Desktop
- ❌ Uses more system resources
- ❌ Slower on some systems

---

## 📊 Comparison Table

| Feature                   | Simplest (SQLite)   | Local Services | Docker Compose |
| ------------------------- | ------------------- | -------------- | -------------- |
| **Setup Time**            | < 5 min             | 15-30 min      | 10-15 min      |
| **External Dependencies** | None                | PostgreSQL     | Docker Desktop |
| **Performance**           | Good                | Excellent      | Excellent      |
| **Production-like**       | No                  | Yes            | Yes            |
| **Team Consistency**      | Low                 | Medium         | High           |
| **Resource Usage**        | Low                 | Medium         | High           |
| **Data Persistence**      | File                | Database       | Volumes        |
| **Recommended For**       | Learning, Quick Dev | Serious Dev    | Teams, CI/CD   |

---

## 🎯 Recommendations

### If you're just starting or learning:

→ **Use Option 1 (Simplest)**

- Get up and running in minutes
- Focus on code, not infrastructure
- Switch to other options later if needed

### If you're building a real application:

→ **Use Option 2 (Local Services)**

- Better performance and scalability
- Learn production database management
- No Docker dependency

### If you're working in a team:

→ **Use Option 3 (Docker Compose)**

- Everyone has identical setup
- Easy onboarding for new developers
- Matches production environment

---

## 🔄 Switching Between Options

You can switch between options at any time:

### From Simplest → Local Services

```bash
# Export SQLite data
npm run export:data

# Install PostgreSQL
# See SETUP-WITHOUT-DOCKER.md

# Update .env to PostgreSQL config
# Import data
npm run import:data
```

### From Local Services → Docker

```bash
# Backup PostgreSQL
pg_dump gaming_analytics_db > backup.sql

# Start Docker
docker-compose up -d

# Update .env to Docker config
# Restore data
docker exec -i gaming-analytics-postgres psql -U gaming_analytics gaming_analytics_db < backup.sql
```

### From Docker → Local Services

```bash
# Export from Docker
docker exec gaming-analytics-postgres pg_dump -U gaming_analytics gaming_analytics_db > backup.sql

# Stop Docker
docker-compose down

# Install local PostgreSQL
# Update .env to local config
# Import data
psql -U gaming_analytics gaming_analytics_db < backup.sql
```

---

## 📚 Detailed Guides

- **No Docker Setup:** [SETUP-WITHOUT-DOCKER.md](./SETUP-WITHOUT-DOCKER.md)
- **Docker Setup:** [QUICKSTART.md](./QUICKSTART.md)
- **Development Guide:** [DEVELOPMENT.md](./DEVELOPMENT.md)
- **Main README:** [README.md](./README.md)

---

## ❓ Still Not Sure?

**Start with Option 1 (Simplest)** and upgrade later if you need to. The application is designed to work with all three options, and you can migrate your data between them.

**Questions?**

- Check the troubleshooting sections in each guide
- Review the [FAQ](./FAQ.md)
- Open an issue on GitHub
