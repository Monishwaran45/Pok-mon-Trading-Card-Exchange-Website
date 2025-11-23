# Quick Start Guide

This guide will get you up and running with the Pokémon Trading Card Exchange project in minutes.

## Prerequisites Check

Before starting, ensure you have:

```bash
# Check Node.js version (should be 20.x or higher)
node --version

# Check npm version
npm --version

# Check Docker version
docker --version

# Check Docker Compose version
docker-compose --version
```

## Setup (5 minutes)

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

```bash
# Copy environment template
cp backend/.env.example backend/.env

# Edit backend/.env if needed (defaults work for local development)
```

### 3. Start Services

```bash
# Start PostgreSQL and Redis
docker-compose up -d

# Verify services are running
docker-compose ps
```

### 4. Start Development

```bash
# Start both frontend and backend
npm run dev
```

**Access the application:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Health Check: http://localhost:5000/health

## Common Commands

### Development

```bash
# Start all services
npm run dev

# Start frontend only
npm run dev:frontend

# Start backend only
npm run dev:backend
```

### Code Quality

```bash
# Lint all code
npm run lint

# Format all code
npm run format

# Run all tests
npm run test
```

### Docker

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f

# Restart services
docker-compose restart
```

### Database

```bash
# Generate Prisma client
npm run prisma:generate --workspace=backend

# Run migrations
npm run prisma:migrate --workspace=backend

# Seed database
npm run prisma:seed --workspace=backend
```

## Project Structure

```
pokemon-trading-card-exchange/
├── frontend/          # React app (port 3000)
├── backend/           # Express API (port 5000)
├── .github/           # CI/CD workflows
├── scripts/           # Setup scripts
└── docker-compose.yml # Database services
```

## Troubleshooting

### Port Already in Use

If you get port conflicts:

1. **Frontend (3000)**: Edit `frontend/vite.config.ts`
2. **Backend (5000)**: Edit `backend/.env` PORT variable
3. **PostgreSQL (5432)**: Edit `docker-compose.yml`
4. **Redis (6379)**: Edit `docker-compose.yml`

### Docker Issues

```bash
# Stop all containers
docker-compose down

# Remove volumes and restart
docker-compose down -v
docker-compose up -d
```

### Module Not Found

```bash
# Clean install
rm -rf node_modules
npm install
```

### TypeScript Errors

```bash
# Rebuild
npm run build --workspace=frontend
npm run build --workspace=backend
```


