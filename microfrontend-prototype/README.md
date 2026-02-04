# EdTech Micro-Frontend Platform

A working prototype demonstrating micro-frontend architecture with Webpack Module Federation.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Platform Shell (3000)                     │
│   Webpack 5 Module Federation • React Router • Auth/Layout  │
└─────────────────────────────────────────────────────────────┘
         │                    │                    │
         ▼                    ▼                    ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│  Onboard MFE    │ │   Create MFE    │ │  Delivery MFE   │
│     (3001)      │ │     (3002)      │ │     (3003)      │
│Webpack+ModFed   │ │Webpack+ModFed   │ │Webpack+ModFed   │
└────────┬────────┘ └────────┬────────┘ └────────┬────────┘
         │                    │                    │
         ▼                    ▼                    ▼
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│  Onboard API    │ │   Create API    │ │  Delivery API   │
│     (4001)      │ │     (4002)      │ │     (4003)      │
│    Express.js   │ │    Express.js   │ │    Express.js   │
└─────────────────┘ └─────────────────┘ └─────────────────┘
```

## Key Concepts

### Why This Structure?

Each domain (`onboard-domain`, `create-domain`, `delivery-domain`) is a **separate pnpm workspace**, simulating how different teams would own different parts of the platform in a real organization.

- **No shared root package.json dependencies** (intentional) - domains are independent
- **Each domain can be its own Git repo** in production
- **Shell only knows about remoteEntry.js URLs** - doesn't need domain source code

### How Module Federation Works

1. Each MFE exposes its `App` component via `remoteEntry.js`
2. The Shell dynamically loads these at runtime
3. React, React-DOM, and React-Router are shared (singleton) to avoid duplicate instances

```javascript
// Shell's webpack.config.js
remotes: {
  onboard: 'onboard@http://localhost:3001/remoteEntry.js',
  create: 'create@http://localhost:3002/remoteEntry.js',
  delivery: 'delivery@http://localhost:3003/remoteEntry.js',
}

// Shell loads MFEs dynamically
const OnboardApp = lazy(() => import('onboard/App'));
```

### Separate Repos in Production

In a real-world scenario, each domain would be its own repository:

```
github.com/mycompany/platform-shell     → deploys to shell.mycompany.com
github.com/mycompany/onboard-domain     → deploys to onboard.mycompany.com
github.com/mycompany/create-domain      → deploys to create.mycompany.com
github.com/mycompany/delivery-domain    → deploys to delivery.mycompany.com
```

The Shell would use environment variables:

```javascript
remotes: {
  onboard: `onboard@${process.env.ONBOARD_URL}/remoteEntry.js`,
  // In prod: onboard@https://onboard.mycompany.com/remoteEntry.js
}
```

**Benefits:**
- Teams deploy independently
- No need to coordinate releases
- Each team owns their CI/CD pipeline
- Shell doesn't need to rebuild when MFEs update

## Directory Structure

```
microfrontend-prototype/
├── package.json                  # Root scripts for convenience
├── start-all.sh                  # Start all services
├── platform-shell/               # Port 3000 - Host application
│   ├── apps/shell/               # Main shell with Module Federation
│   └── packages/
│       ├── design-system/        # Shared UI components
│       ├── types/                # TypeScript interfaces
│       └── utils/                # Utility functions
├── onboard-domain/               # Schools & Rosters (separate workspace)
│   └── apps/
│       ├── onboard-mfe/          # Port 3001 - Webpack
│       └── onboard-api/          # Port 4001 - Express
├── create-domain/                # Questions & Assessments (separate workspace)
│   └── apps/
│       ├── create-mfe/           # Port 3002 - Webpack
│       └── create-api/           # Port 4002 - Express
└── delivery-domain/              # Assignments & Submissions (separate workspace)
    └── apps/
        ├── delivery-mfe/         # Port 3003 - Webpack
        └── delivery-api/         # Port 4003 - Express
```

## Tech Stack

- **Frontend**: TypeScript 5.x, React 18, React Router v6, Tailwind CSS 3.x
- **Module Federation**: Webpack 5 (all apps use Webpack for compatibility)
- **Backend**: Express.js with in-memory data storage
- **Build Tools**: pnpm workspaces, Turborepo (per-domain)

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm 8+

### Installation

```bash
# Install all dependencies
npm run install:all

# Or manually:
cd platform-shell && pnpm install && cd ..
cd onboard-domain && pnpm install && cd ..
cd create-domain && pnpm install && cd ..
cd delivery-domain && pnpm install && cd ..
```

### Running All Services

```bash
# Start all services
npm start
# or
./start-all.sh

# Stop all services
npm run stop
```

### Access the Platform

Open http://localhost:3000

**Demo Accounts:**
- Admin: `admin@school.edu` / `admin123`
- Teacher: `teacher@school.edu` / `teacher123`
- Student: `student@school.edu` / `student123`

## Features

### Onboard Domain (Schools & Rosters)
- Create, edit, delete schools
- Manage class rosters with student assignments

### Create Domain (Questions & Assessments)
- Question Bank: Multiple Choice, True/False, Short Answer, Essay
- Build assessments by selecting questions
- Publish assessments for assignment

### Delivery Domain (Assignments & Grading)
- Assign assessments to rosters
- Students take assessments
- Auto-grading for objective questions
- Reports & Scores dashboard
- My Grades view for students

## API Endpoints

### Onboard API (4001)
- `GET /v1/schools` - List schools
- `POST /v1/schools` - Create school
- `GET /v1/rosters` - List rosters
- `GET /v1/rosters/:id/students` - Get roster students

### Create API (4002)
- `GET /v1/questions` - List questions
- `POST /v1/questions` - Create question
- `GET /v1/assessments` - List assessments
- `POST /v1/assessments/:id/publish` - Publish assessment

### Delivery API (4003)
- `GET /v1/assignments` - List assignments
- `POST /v1/assignments` - Create assignment
- `POST /v1/submissions` - Start submission
- `POST /v1/submissions/:id/submit` - Submit for grading

## Cross-Domain Integration

The Delivery API demonstrates cross-domain communication:
- Calls Create API to validate assessments and get questions
- Calls Onboard API to get roster students
- Auto-grades submissions using question data

## Turborepo

Each domain has its own `turbo.json` for task orchestration within that workspace. This allows:
- Parallel builds of MFE and API within a domain
- Caching of unchanged builds
- Independent CI/CD per domain

In a true polyrepo setup, Turborepo wouldn't span across repos - each repo would have its own build pipeline.

## Documentation

For detailed architecture documentation, see:

- **[Architecture Guide](./docs/ARCHITECTURE.md)** - Complete guide including:
  - How Module Federation works
  - Turborepo usage patterns
  - Multi-repository strategy
  - Environment configuration (int, qa, staging, prod)
  - Deployment strategies
  - Local development tips
