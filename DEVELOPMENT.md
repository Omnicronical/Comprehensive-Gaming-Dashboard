# Development Guide

## Code Organization

### Frontend Structure

```
packages/frontend/src/
├── components/          # Reusable UI components
│   ├── layout/         # Layout components (AppShell, Navigation, etc.)
│   ├── glass/          # Liquid Glass design system components
│   ├── widgets/        # Dashboard widget components
│   └── common/         # Common components (buttons, inputs, etc.)
├── pages/              # Page-level components
├── store/              # Zustand state management
├── types/              # TypeScript type definitions
├── utils/              # Utility functions and helpers
└── App.tsx             # Root application component
```

### Backend Structure

```
packages/backend/src/
├── routes/             # Express route handlers
├── services/           # Business logic layer
├── models/             # Data models and schemas
├── middleware/         # Express middleware
├── types/              # TypeScript type definitions
├── utils/              # Utility functions
└── index.ts            # Application entry point
```

## Coding Standards

### TypeScript

- Use strict mode (already configured)
- Prefer interfaces over types for object shapes
- Use type inference where possible
- Avoid `any` - use `unknown` if type is truly unknown
- Use const assertions for literal types

```typescript
// Good
interface User {
  id: string;
  email: string;
}

const config = {
  apiUrl: 'http://localhost:3000',
} as const;

// Avoid
type User = {
  id: any;
  email: any;
};
```

### React Components

- Use functional components with hooks
- Prefer named exports for components
- Use TypeScript for props
- Keep components small and focused

```typescript
// Good
interface ButtonProps {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
}

export function Button({ label, onClick, variant = 'primary' }: ButtonProps) {
  return (
    <button onClick={onClick} className={`btn-${variant}`}>
      {label}
    </button>
  );
}
```

### State Management

- Use Zustand for global state
- Keep state close to where it's used
- Use React Query for server state (to be added)

```typescript
// Example Zustand store
import { create } from 'zustand';

interface AuthState {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  login: async (email, password) => {
    // Implementation
  },
  logout: () => set({ user: null, token: null }),
}));
```

### API Routes

- Use RESTful conventions
- Group related routes
- Use middleware for authentication
- Validate input with Zod

```typescript
// Example route
import { Router } from 'express';
import { z } from 'zod';

const router = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    // Implementation
  } catch (error) {
    res.status(400).json({ error: 'Invalid input' });
  }
});
```

## Git Workflow

### Branch Naming

- `feature/` - New features
- `fix/` - Bug fixes
- `refactor/` - Code refactoring
- `docs/` - Documentation updates
- `test/` - Test additions/updates

Examples:

- `feature/user-authentication`
- `fix/login-validation`
- `refactor/api-error-handling`

### Commit Messages

Follow conventional commits:

```
type(scope): subject

body (optional)

footer (optional)
```

Types:

- `feat` - New feature
- `fix` - Bug fix
- `docs` - Documentation
- `style` - Formatting, missing semicolons, etc.
- `refactor` - Code restructuring
- `test` - Adding tests
- `chore` - Maintenance tasks

Examples:

```
feat(auth): add JWT token refresh mechanism

fix(dashboard): resolve widget layout overflow issue

docs(readme): update setup instructions
```

### Pre-commit Hooks

Husky runs automatically before commits:

1. Lints staged files with ESLint
2. Formats code with Prettier
3. Runs type checking

To bypass (not recommended):

```bash
git commit --no-verify
```

## Testing Strategy

### Unit Tests (To be implemented)

- Test business logic in isolation
- Use Jest or Vitest
- Aim for >80% coverage on critical paths

### Property-Based Tests (To be implemented)

- Use fast-check for TypeScript
- Test correctness properties from design doc
- Run minimum 100 iterations per property

### Integration Tests (To be implemented)

- Test API endpoints
- Test database operations
- Use test database

## Environment Variables

### Required Variables

**Backend:**

- `DATABASE_URL` - PostgreSQL connection
- `REDIS_URL` - Redis connection
- `MONGODB_URL` - MongoDB connection
- `JWT_SECRET` - JWT signing key
- `ENCRYPTION_KEY` - OAuth token encryption

**Frontend:**

- Vite automatically exposes `VITE_*` prefixed variables

### Adding New Variables

1. Add to `.env.example`
2. Add to `packages/backend/.env.example` if backend-specific
3. Document in README.md
4. Update docker-compose.yml if needed

## Database Migrations

### Creating Migrations (To be implemented)

```bash
# Create new migration
npm run migrate:create --name=add_users_table

# Run migrations
npm run migrate:up

# Rollback
npm run migrate:down
```

### Migration Best Practices

- One migration per logical change
- Always provide up and down migrations
- Test migrations on development data
- Never modify existing migrations in production

## API Documentation

### OpenAPI/Swagger (To be implemented)

- Document all endpoints
- Include request/response schemas
- Provide examples
- Keep documentation in sync with code

Access at: `http://localhost:3000/api-docs`

## Performance Guidelines

### Frontend

- Lazy load routes and heavy components
- Use React.memo for expensive renders
- Implement virtual scrolling for large lists
- Optimize images and assets
- Use code splitting

### Backend

- Index database queries appropriately
- Use Redis caching for frequent queries
- Implement pagination for large datasets
- Use connection pooling
- Monitor query performance

## Security Best Practices

### Authentication

- Never store passwords in plain text
- Use bcrypt with appropriate rounds (10-12)
- Implement rate limiting on auth endpoints
- Use secure, httpOnly cookies for tokens

### API Security

- Validate all input
- Sanitize user data
- Use parameterized queries (prevent SQL injection)
- Implement CORS properly
- Use helmet.js for security headers

### Secrets Management

- Never commit secrets to git
- Use environment variables
- Rotate secrets regularly
- Use different secrets per environment

## Debugging

### Frontend

```bash
# React DevTools
# Install browser extension

# Vite debug mode
DEBUG=vite:* npm run dev
```

### Backend

```bash
# Node.js inspector
node --inspect packages/backend/src/index.ts

# Debug logs
DEBUG=* npm run dev:backend
```

### Database

```bash
# PostgreSQL
docker exec -it gaming-analytics-postgres psql -U gaming_analytics -d gaming_analytics_db

# Redis
docker exec -it gaming-analytics-redis redis-cli

# MongoDB
docker exec -it gaming-analytics-mongodb mongosh
```

## Common Tasks

### Adding a New API Endpoint

1. Create route handler in `packages/backend/src/routes/`
2. Implement service logic in `packages/backend/src/services/`
3. Add types in `packages/backend/src/types/`
4. Register route in main app
5. Add tests
6. Document in OpenAPI spec

### Adding a New Page

1. Create page component in `packages/frontend/src/pages/`
2. Add route in App.tsx
3. Create necessary components
4. Add to navigation if needed
5. Implement state management
6. Add tests

### Adding a New Widget

1. Create widget component in `packages/frontend/src/components/widgets/`
2. Register in widget registry
3. Add configuration options
4. Implement data fetching
5. Add to widget picker
6. Test drag-and-drop functionality

## Resources

- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Express.js Guide](https://expressjs.com/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Zustand Documentation](https://docs.pmnd.rs/zustand)

## Getting Help

1. Check this guide
2. Review the design document
3. Check existing code for patterns
4. Ask the team
5. Consult external documentation

Happy coding! 🚀
