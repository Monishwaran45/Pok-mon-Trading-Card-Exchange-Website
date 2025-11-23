# Contributing to Pokémon Trading Card Exchange

Thank you for your interest in contributing! This document provides guidelines and instructions for setting up your development environment and contributing to the project.

## Development Environment Setup

### Prerequisites

- Node.js 20.x or higher
- Docker and Docker Compose
- Git
- npm (comes with Node.js)

### Quick Start

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd pokemon-trading-card-exchange
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   # Copy the example environment file
   cp backend/.env.example backend/.env
   # Edit backend/.env with your configuration
   ```

4. **Start Docker services**
   ```bash
   docker-compose up -d
   ```

5. **Run database migrations**
   ```bash
   npm run prisma:migrate --workspace=backend
   ```

6. **Start development servers**
   ```bash
   npm run dev
   ```

   - Frontend: http://localhost:3000
   - Backend: http://localhost:5000

### Automated Setup

For convenience, you can use the setup scripts:

**Linux/Mac:**
```bash
chmod +x scripts/setup-dev.sh
./scripts/setup-dev.sh
```

**Windows:**
```powershell
.\scripts\setup-dev.ps1
```

## Project Structure

```
pokemon-trading-card-exchange/
├── .github/              # GitHub Actions workflows
├── .kiro/                # Kiro specs and configuration
├── backend/              # Express backend application
│   ├── src/              # Source code
│   │   ├── routes/       # API routes
│   │   ├── controllers/  # Route controllers
│   │   ├── services/     # Business logic
│   │   ├── middleware/   # Express middleware
│   │   └── test/         # Test utilities
│   ├── prisma/           # Database schema and migrations
│   └── Dockerfile        # Backend Docker configuration
├── frontend/             # React frontend application
│   ├── src/              # Source code
│   │   ├── components/   # React components
│   │   ├── pages/        # Page components
│   │   ├── hooks/        # Custom hooks
│   │   ├── services/     # API services
│   │   ├── store/        # State management
│   │   ├── utils/        # Utility functions
│   │   └── test/         # Test utilities
│   ├── nginx.conf        # Nginx configuration for production
│   └── Dockerfile        # Frontend Docker configuration
├── scripts/              # Development scripts
└── docker-compose.yml    # Docker services configuration
```

## Development Workflow

### Running the Application

**Start all services:**
```bash
npm run dev
```

**Start frontend only:**
```bash
npm run dev:frontend
```

**Start backend only:**
```bash
npm run dev:backend
```

### Code Quality

**Linting:**
```bash
npm run lint
```

**Formatting:**
```bash
npm run format
```

**Type checking:**
```bash
# Frontend
npm run build --workspace=frontend

# Backend
npm run build --workspace=backend
```

### Testing

**Run all tests:**
```bash
npm run test
```

**Run frontend tests:**
```bash
npm run test --workspace=frontend
```

**Run backend tests:**
```bash
npm run test --workspace=backend
```

**Watch mode:**
```bash
# Frontend
npm run test:watch --workspace=frontend

# Backend
npm run test:watch --workspace=backend
```

### Database Management

**Generate Prisma client:**
```bash
npm run prisma:generate --workspace=backend
```

**Create migration:**
```bash
npm run prisma:migrate --workspace=backend
```

**Seed database:**
```bash
npm run prisma:seed --workspace=backend
```

## Coding Standards

### TypeScript

- Use TypeScript for all new code
- Enable strict mode
- Avoid `any` types when possible
- Use interfaces for object shapes
- Use type aliases for unions and complex types

### React

- Use functional components with hooks
- Use TypeScript for prop types
- Keep components small and focused
- Use custom hooks for reusable logic
- Follow the container/presenter pattern

### Backend

- Use async/await for asynchronous code
- Implement proper error handling
- Use middleware for cross-cutting concerns
- Follow RESTful API conventions
- Validate all inputs

### Testing

- Write tests for all new features
- Aim for high test coverage
- Use descriptive test names
- Test edge cases and error conditions
- Use property-based testing for universal properties

### Git Workflow

1. Create a feature branch from `develop`
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make your changes and commit
   ```bash
   git add .
   git commit -m "feat: add your feature description"
   ```

3. Push to your branch
   ```bash
   git push origin feature/your-feature-name
   ```

4. Create a pull request to `develop`

### Commit Messages

Follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `style:` Code style changes (formatting, etc.)
- `refactor:` Code refactoring
- `test:` Adding or updating tests
- `chore:` Maintenance tasks

## Docker

### Development

The `docker-compose.yml` file provides PostgreSQL and Redis services for local development.

**Start services:**
```bash
docker-compose up -d
```

**Stop services:**
```bash
docker-compose down
```

**View logs:**
```bash
docker-compose logs -f
```

### Production

The `docker-compose.prod.yml` file includes the full application stack.

**Build and start:**
```bash
docker-compose -f docker-compose.prod.yml up --build
```

## Troubleshooting

### Port conflicts

If ports 3000, 5000, 5432, or 6379 are already in use, you can modify them in:
- `frontend/vite.config.ts` (frontend port)
- `backend/.env` (backend port)
- `docker-compose.yml` (database ports)

### Database connection issues

Ensure Docker services are running:
```bash
docker-compose ps
```

Check database logs:
```bash
docker-compose logs postgres
```

### Module not found errors

Reinstall dependencies:
```bash
rm -rf node_modules
npm install
```

