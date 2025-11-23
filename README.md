# Pokémon Trading Card Exchange Website

A full-stack web application for Pokémon trading card collectors to buy, sell, and trade cards in a secure and user-friendly environment.

## Features

- Browse and search Pokémon trading cards
- Create and manage card listings
- Trade offers and transactions
- User profiles with verification
- Wishlist functionality
- Messaging system
- Rating and review system
- Admin moderation tools

## Tech Stack

**Frontend:**

- React 18 with TypeScript
- Tailwind CSS
- Vite
- React Router
- React Query
- Zustand

**Backend:**

- Node.js with Express
- TypeScript
- Prisma ORM
- PostgreSQL
- Redis
- JWT Authentication

## Getting Started

### Prerequisites

- Node.js 20.x or higher
- Docker and Docker Compose
- npm (comes with Node.js)
- Git

### Quick Start

#### Option 1: Automated Setup (Recommended)

**Linux/Mac:**

```bash
chmod +x scripts/setup-dev.sh
./scripts/setup-dev.sh
```

**Windows:**

```powershell
.\scripts\setup-dev.ps1
```

#### Option 2: Manual Setup

1. Clone the repository

```bash
git clone <repository-url>
cd pokemon-trading-card-exchange
```

2. Install dependencies

```bash
npm install
```

3. Set up environment variables

```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your configuration
```

4. Start Docker services (PostgreSQL and Redis)

```bash
docker-compose up -d
```

5. Run database migrations

```bash
npm run prisma:migrate --workspace=backend
```

6. Seed the database

```bash
npm run prisma:seed --workspace=backend
```

7. Start development servers

```bash
npm run dev
```

The frontend will be available at http://localhost:3000  
The backend API will be available at http://localhost:5000

For more detailed setup instructions and troubleshooting, see [CONTRIBUTING.md](CONTRIBUTING.md).

## Project Structure

```
pokemon-trading-card-exchange/
├── frontend/           # React frontend application
│   ├── src/
│   │   ├── components/ # React components
│   │   ├── pages/      # Page components
│   │   ├── hooks/      # Custom hooks
│   │   ├── services/   # API services
│   │   ├── store/      # State management
│   │   └── utils/      # Utility functions
│   └── package.json
├── backend/            # Express backend application
│   ├── src/
│   │   ├── routes/     # API routes
│   │   ├── controllers/# Route controllers
│   │   ├── services/   # Business logic
│   │   ├── middleware/ # Express middleware
│   │   ├── models/     # Data models
│   │   └── utils/      # Utility functions
│   ├── prisma/         # Database schema and migrations
│   └── package.json
└── package.json        # Root package.json
```

## Available Scripts

- `npm run dev` - Start both frontend and backend in development mode
- `npm run build` - Build both frontend and backend for production
- `npm run test` - Run tests in all workspaces
- `npm run lint` - Lint code in all workspaces
- `npm run format` - Format code with Prettier

## Testing

Run tests with:

```bash
npm run test
```

