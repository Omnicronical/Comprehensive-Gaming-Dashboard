# Setup Without Docker

This guide will help you set up the Gaming Analytics Dashboard without Docker, using SQLite as the database.

## Prerequisites

- Node.js 18+ ([Download](https://nodejs.org/))
- Git

## Quick Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
# Copy environment template
cp .env.example .env
cp packages/backend/.env.example packages/backend/.env
```

Edit `.env` and set:

```env
DB_CLIENT=better-sqlite3
SQLITE_PATH=./data/gaming_analytics.db
ENCRYPTION_KEY=your-32-character-key-here-1234
```

**Important:** Generate a secure 32-character encryption key:

```bash
# On macOS/Linux:
openssl rand -base64 24

# On Windows (PowerShell):
-join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | % {[char]$_})
```

### 3. Create Data Directory

```bash
mkdir -p data
```

### 4. Run Database Migrations

```bash
npm run migrate:latest --workspace=packages/backend
```

This will create the SQLite database file at `./data/gaming_analytics.db`.

### 5. Start Development Servers

```bash
npm run dev
```

This starts:

- 🎨 Frontend: http://localhost:5173
- 🚀 Backend: http://localhost:3000

## Verify Installation

### Check Backend

Open http://localhost:3000/health in your browser. You should see:

```json
{
  "status": "ok",
  "timestamp": "2025-01-21T...",
  "environment": "development"
}
```

### Check Frontend

Open http://localhost:5173 in your browser. You should see the landing page.

## Getting a Steam API Key

To connect your Steam account:

1. Go to https://steamcommunity.com/dev/apikey
2. Sign in with your Steam account
3. Register for a Steam Web API Key
4. Copy the key and add it to your `.env` file:
   ```env
   STEAM_API_KEY=your_steam_api_key_here
   ```
5. Restart the backend server

## Project Structure

```
gaming-analytics-dashboard/
├── data/
│   └── gaming_analytics.db    # SQLite database (created after migration)
├── packages/
│   ├── frontend/              # React app
│   └── backend/               # Express API
├── .env                       # Environment variables
└── package.json               # Root package
```

## Common Commands

```bash
# Start both frontend and backend
npm run dev

# Start frontend only
npm run dev:frontend

# Start backend only
npm run dev:backend

# Run migrations
npm run migrate:latest --workspace=packages/backend

# Rollback last migration
npm run migrate:rollback --workspace=packages/backend

# Check migration status
npm run migrate:status --workspace=packages/backend

# Build for production
npm run build

# Lint code
npm run lint

# Format code
npm run format
```

## Troubleshooting

### "Cannot find module 'better-sqlite3'"

```bash
npm install
```

### "ENCRYPTION_KEY must be exactly 32 characters"

Make sure your `.env` file has a 32-character encryption key:

```env
ENCRYPTION_KEY=12345678901234567890123456789012
```

### Database locked error

SQLite can only handle one write at a time. If you see this error:

1. Make sure only one instance of the backend is running
2. Close any database browser tools
3. Restart the backend

### Port already in use

If port 3000 or 5173 is already in use:

**Change backend port:**
Edit `.env`:

```env
PORT=3001
```

**Change frontend port:**
Edit `packages/frontend/vite.config.ts`:

```typescript
server: {
  port: 5174,
  // ...
}
```

### Migrations fail

Delete the database and try again:

```bash
rm data/gaming_analytics.db
npm run migrate:latest --workspace=packages/backend
```

## Features Available Without Docker

✅ User registration & login
✅ JWT authentication
✅ Steam platform connection
✅ Automatic data sync
✅ Background job processing (in-memory queue)
✅ All frontend features

## Limitations Without Docker

- **Redis:** Background jobs use in-memory queue (jobs lost on restart)
- **MongoDB:** Not used in MVP
- **PostgreSQL:** Using SQLite instead (single file database)

These limitations don't affect the core functionality for development and testing!

## Next Steps

1. ✅ Create an account at http://localhost:5173/register
2. ✅ Get a Steam API key (see above)
3. ✅ Connect your Steam account
4. ✅ Watch your data sync automatically!

## Production Deployment

For production, you should:

1. Use PostgreSQL instead of SQLite
2. Use Redis for job queue persistence
3. Set strong encryption keys
4. Enable HTTPS
5. Set up proper monitoring

See `README.md` for full production setup instructions.
