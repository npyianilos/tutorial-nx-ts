# EdTech Platform - Nx Monorepo

This is a monorepo prototype using **Nx** to demonstrate an alternative architecture to microfrontends. All domain applications are built and deployed from a single repository with shared libraries.

## Architecture Overview

```
monorepo-prototype/
├── apps/
│   ├── shell/           # Main React application (entry point)
│   ├── create/          # Create domain (questions, assessments)
│   ├── delivery/        # Delivery domain (assignments, submissions)
│   ├── onboard/         # Onboard domain (schools, rosters)
│   ├── reporting/       # Reporting domain (grades, analytics)
│   ├── create-api/      # Express API for Create domain
│   ├── delivery-api/    # Express API for Delivery domain
│   ├── onboard-api/     # Express API for Onboard domain
│   └── reporting-api/   # Express API for Reporting domain
├── libs/
│   ├── design-system/   # Shared UI components (Button, Card, etc.)
│   ├── types/           # Shared TypeScript types
│   └── utils/           # Shared utility functions
└── nx.json              # Nx configuration
```

## Nx Features Demonstrated

### 1. Computation Caching
Nx caches build, test, and lint results. Subsequent runs reuse cached results when inputs haven't changed.

```bash
# First run - computes everything
pnpm build

# Second run - instant (cached)
pnpm build
```

### 2. Affected Commands
Only run tasks for projects affected by your changes:

```bash
# Only build what changed
pnpm build:affected

# Only test what changed
pnpm test:affected

# Only lint what changed
pnpm lint:affected
```

### 3. Dependency Graph Visualization
Visualize project dependencies:

```bash
pnpm graph
```

### 4. Task Pipeline
Tasks automatically run dependencies first. Building `shell` will first build its dependencies (`design-system`, `types`, `utils`, etc.).

### 5. Code Generation
Use Nx generators to scaffold new components/apps:

```bash
# Generate a new React component
npx nx generate @nx/react:component MyComponent --project=design-system

# Generate a new library
npx nx generate @nx/react:library my-lib --directory=libs/my-lib

# Generate a new application
npx nx generate @nx/react:application my-app --directory=apps/my-app
```

### 6. Parallel Execution
Run multiple tasks in parallel:

```bash
# Run all apps in parallel
pnpm start
```

## Getting Started

### Prerequisites
- Node.js 18+
- pnpm 8+

### Installation

```bash
cd monorepo-prototype
pnpm install
```

### Development

```bash
# Start all apps (shell + APIs)
pnpm start

# Start only the shell app
pnpm start:shell

# Start only the APIs
pnpm start:apis
```

### Building

```bash
# Build all projects
pnpm build

# Build only affected projects
pnpm build:affected
```

### Testing

```bash
# Run all tests
pnpm test

# Run tests for affected projects
pnpm test:affected
```

### Linting

```bash
# Lint all projects
pnpm lint

# Lint affected projects
pnpm lint:affected
```

## Comparison: Monorepo vs Microfrontends

| Aspect | Monorepo (Nx) | Microfrontends |
|--------|---------------|----------------|
| **Deployment** | Single deployable unit | Independent deployments |
| **Shared Code** | Direct imports via TypeScript paths | Runtime sharing via Module Federation |
| **Build Time** | Optimized with caching & affected | Each MFE builds separately |
| **Independence** | Tightly coupled | Loosely coupled |
| **Team Autonomy** | Shared codebase | Independent codebases |
| **Version Alignment** | Always aligned | Can be mismatched |
| **Complexity** | Lower initial complexity | Higher setup complexity |

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@school.edu | admin123 |
| Teacher | teacher@school.edu | teacher123 |
| Student | student@school.edu | student123 |

## Project Structure

### Apps
- **shell**: Main application with routing, auth, and layout
- **create**: Question and assessment management
- **delivery**: Assignment creation and student submissions
- **onboard**: School and roster management
- **reporting**: Grades and analytics dashboard

### Libs
- **design-system**: Reusable UI components (Button, Card, Table, Modal, etc.)
- **types**: Shared TypeScript interfaces
- **utils**: Utility functions for formatting, validation, scoring

## Useful Commands

```bash
# Show project graph
npx nx graph

# Show what would be affected by your changes
npx nx affected:apps

# Reset Nx cache
npx nx reset

# Run a specific target for a project
npx nx serve shell
npx nx build design-system
npx nx test types

# Show project details
npx nx show project @monorepo-prototype/shell
```
