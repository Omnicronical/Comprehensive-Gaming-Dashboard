# Gaming Analytics Dashboard

A comprehensive web application that aggregates gaming data from multiple platforms into a unified analytics dashboard with Apple's Liquid Glass aesthetic.

## Project Structure

```
gaming-analytics-dashboard/
├── packages/
│   ├── frontend/          # React + Vite + Tailwind CSS
│   └── backend/           # Express.js + TypeScript
├── docker-compose.yml     # PostgreSQL, Redis, MongoDB
├── .env.example          # Environment variables template
└── package.json          # Monorepo configuration
```

## Prerequisites

- Node.js 18+ and npm
- Docker and Docker Compose
- Git

## Getting Started

### 1. Clone and Install Dependencies

```bash
# Install dependencies for all workspaces
npm install
```

### 2. Set Up Environment Variables

```bash
# Copy environment template
cp .env.example .env
cp packages/backend/.env.example packages/backend/.env

# Edit .env files with your configuration
```

### 3. Start Development Services

```bash
# Start databases (PostgreSQL, Redis, MongoDB)
docker-compose up -d

# Verify services are running
docker-compose ps
```

### 4. Initialize Git Hooks

```bash
# Set up Husky for pre-commit hooks
npm run prepare
```

### 5. Start Development Servers

```bash
# Start both frontend and backend
npm run dev

# Or start individually:
npm run dev:frontend  # Frontend on http://localhost:5173
npm run dev:backend   # Backend on http://localhost:3000
```

## Available Scripts

### Root Level

- `npm run dev` - Start both frontend and backend in development mode
- `npm run build` - Build both frontend and backend for production
- `npm run lint` - Lint all workspaces
- `npm run format` - Format code with Prettier
- `npm run format:check` - Check code formatting

### Frontend (packages/frontend)

- `npm run dev --workspace=packages/frontend` - Start Vite dev server
- `npm run build --workspace=packages/frontend` - Build for production
- `npm run preview --workspace=packages/frontend` - Preview production build

### Backend (packages/backend)

- `npm run dev --workspace=packages/backend` - Start Express server with hot reload
- `npm run build --workspace=packages/backend` - Compile TypeScript
- `npm run start --workspace=packages/backend` - Start production server

## Technology Stack

### Frontend

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Zustand** - State management
- **React Router** - Client-side routing
- **Recharts & D3.js** - Data visualization
- **Socket.io Client** - Real-time updates

### Backend

- **Express.js** - Web framework
- **TypeScript** - Type safety
- **PostgreSQL** - Relational database
- **Redis** - Caching and queue management
- **MongoDB** - Session storage
- **Bull** - Job queue
- **Socket.io** - WebSocket server
- **Winston** - Logging

### Development Tools

- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Husky** - Git hooks
- **lint-staged** - Pre-commit linting
- **Docker Compose** - Local development environment

## Database Services

### PostgreSQL (Port 5432)

- Main relational database for user data, games, sessions, achievements, purchases
- Access: `postgresql://gaming_analytics:dev_password@localhost:5432/gaming_analytics_db`

### Redis (Port 6379)

- Caching layer for analytics queries
- Job queue management with Bull
- Access: `redis://localhost:6379`

### MongoDB (Port 27017)

- Session storage
- Access: `mongodb://gaming_analytics:dev_password@localhost:27017/gaming_analytics_sessions`

## Development Workflow

1. **Create a feature branch**

   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make changes** - Code is automatically linted and formatted on commit

3. **Test your changes**

   ```bash
   npm run lint
   npm run format:check
   ```

4. **Commit and push**
   ```bash
   git add .
   git commit -m "feat: your feature description"
   git push origin feature/your-feature-name
   ```

## Environment Variables

Key environment variables (see `.env.example` for complete list):

- `NODE_ENV` - Environment (development/production)
- `PORT` - Backend server port (default: 3000)
- `FRONTEND_URL` - Frontend URL for CORS
- `DATABASE_URL` - PostgreSQL connection string
- `REDIS_URL` - Redis connection string
- `MONGODB_URL` - MongoDB connection string
- `JWT_SECRET` - Secret for JWT token signing
- `ENCRYPTION_KEY` - Key for encrypting OAuth tokens

## Project Status

✅ Development environment configured
✅ Monorepo structure established
✅ TypeScript configured for frontend and backend
✅ ESLint and Prettier set up
✅ Docker Compose for local databases
✅ Vite + React + Tailwind CSS frontend
✅ Express.js + TypeScript backend
✅ Git hooks with Husky

## Next Steps

Refer to `.kiro/specs/gaming-analytics-dashboard/tasks.md` for the implementation roadmap.

## License

Private - All Rights Reserved
