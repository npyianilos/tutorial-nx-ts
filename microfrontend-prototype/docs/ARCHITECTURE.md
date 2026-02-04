# Micro-Frontend Architecture Guide

This document explains the architecture, Turborepo usage, multi-repo strategy, and environment configuration for the EdTech Micro-Frontend Platform.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [How Module Federation Works](#how-module-federation-works)
3. [Turborepo Usage](#turborepo-usage)
4. [Multi-Repository Strategy](#multi-repository-strategy)
5. [Environment Configuration](#environment-configuration)
6. [Deployment Strategies](#deployment-strategies)
7. [Local Development](#local-development)

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                                  PLATFORM SHELL (Host)                                   │
│                                  http://localhost:3000                                   │
│  ┌───────────────────────────────────────────────────────────────────────────────────┐  │
│  │  • Authentication & Authorization                                                  │  │
│  │  • Layout (Header, Sidebar, Footer)                                               │  │
│  │  • Routing & Navigation                                                           │  │
│  │  • Module Federation Host Configuration                                           │  │
│  │  • Shared Design System                                                           │  │
│  └───────────────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────────────┘
          │                │                │                │
   ┌──────┘                │                │                └──────┐
   ▼                       ▼                ▼                       ▼
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│ ONBOARD MFE │    │ CREATE MFE  │    │DELIVERY MFE │    │REPORTING MFE│
│  (Remote)   │    │  (Remote)   │    │  (Remote)   │    │  (Remote)   │
│  Port 3001  │    │  Port 3002  │    │  Port 3003  │    │  Port 3004  │
├─────────────┤    ├─────────────┤    ├─────────────┤    ├─────────────┤
│• Schools    │    │• Questions  │    │• Assignments│    │• Reports    │
│• Rosters    │    │• Assessments│    │• Take Tests │    │• Scores     │
│• Students   │    │• Publishing │    │• Grading    │    │• Analytics  │
└──────┬──────┘    └──────┬──────┘    └──────┬──────┘    └──────┬──────┘
       │                  │                  │                  │
       ▼                  ▼                  ▼                  ▼
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│ ONBOARD API │    │ CREATE API  │    │DELIVERY API │    │REPORTING API│
│  Port 4001  │    │  Port 4002  │    │  Port 4003  │    │  Port 4004  │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
```

### Key Principles

1. **Shell as Host**: The shell is the entry point and orchestrator
2. **MFEs as Remotes**: Each domain exposes its UI via `remoteEntry.js`
3. **Independent Deployability**: Each MFE can be deployed without affecting others
4. **Shared Dependencies**: React, React-DOM, React-Router are singletons
5. **API Per Domain**: Each domain has its own backend API
6. **Cross-Domain Data**: Reporting domain aggregates data from other domain APIs

---

## How Module Federation Works

### The Shell (Host) Configuration

```javascript
// platform-shell/apps/shell/webpack.config.js
new ModuleFederationPlugin({
  name: 'shell',
  remotes: {
    // These URLs point to where each MFE's remoteEntry.js is hosted
    onboard: 'onboard@http://localhost:3001/remoteEntry.js',
    create: 'create@http://localhost:3002/remoteEntry.js',
    delivery: 'delivery@http://localhost:3003/remoteEntry.js',
    reporting: 'reporting@http://localhost:3004/remoteEntry.js',
  },
  shared: {
    // Shared dependencies - only one instance loaded
    react: { singleton: true, requiredVersion: '^18.2.0' },
    'react-dom': { singleton: true, requiredVersion: '^18.2.0' },
    'react-router-dom': { singleton: true, requiredVersion: '^6.22.0' },
  },
})
```

### MFE (Remote) Configuration

```javascript
// onboard-domain/apps/onboard-mfe/webpack.config.js
new ModuleFederationPlugin({
  name: 'onboard',                    // Must match what shell expects
  filename: 'remoteEntry.js',         // The file shell loads
  exposes: {
    './App': './src/App.tsx',         // What we expose to the shell
  },
  shared: {
    react: { singleton: true, requiredVersion: '^18.2.0' },
    'react-dom': { singleton: true, requiredVersion: '^18.2.0' },
    'react-router-dom': { singleton: true, requiredVersion: '^6.22.0' },
  },
})
```

### Runtime Loading

```typescript
// Shell loads MFEs dynamically at runtime
const OnboardApp = lazy(() => import('onboard/App'));
const CreateApp = lazy(() => import('create/App'));
const DeliveryApp = lazy(() => import('delivery/App'));
const ReportingApp = lazy(() => import('reporting/App'));

// Used in routes
<Route path="/onboard/*" element={<OnboardApp />} />
<Route path="/reporting/*" element={<ReportingApp />} />
```

### What Happens at Runtime

1. User navigates to `/onboard/schools`
2. Shell detects route matches `/onboard/*`
3. Shell fetches `http://localhost:3001/remoteEntry.js`
4. `remoteEntry.js` provides the `onboard` module
5. Shell imports `onboard/App` component
6. Component renders inside the shell's layout

---

## Turborepo Usage

### Current Setup

Each domain has its own Turborepo configuration:

```
onboard-domain/
├── turbo.json           # Turborepo config for this domain
├── pnpm-workspace.yaml  # Workspace definition
└── apps/
    ├── onboard-mfe/     # Frontend
    └── onboard-api/     # Backend
```

### Domain-Level turbo.json

```json
// onboard-domain/turbo.json
{
  "$schema": "https://turbo.build/schema.json",
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "lint": {
      "outputs": []
    }
  }
}
```

### What Turborepo Provides

| Feature                | Benefit                                             |
|------------------------|-----------------------------------------------------|
| **Parallel Execution** | `turbo run build` builds MFE and API simultaneously |
| **Caching**            | Unchanged code isn't rebuilt                        |
| **Dependency Graph**   | Understands build order                             |
| **Remote Caching**     | Share cache across CI/CD (with Vercel)              |

### Running with Turborepo

```bash
# In a domain directory
cd onboard-domain

# Run all apps in parallel
pnpm turbo run dev

# Build all apps with caching
pnpm turbo run build

# Run specific app
pnpm turbo run dev --filter=@edtech/onboard-mfe
```

### Why Per-Domain Turborepo?

In a polyrepo setup (separate Git repos):
- Each repo has its own CI/CD pipeline
- Each repo has its own Turborepo config
- No cross-repo Turborepo orchestration
- Simulates real-world team independence

---

## Multi-Repository Strategy

### Repository Structure

In production, each domain would be its own Git repository:

```
github.com/mycompany/
├── platform-shell/        # Shell + shared packages
├── onboard-domain/        # Onboard team's repo
├── create-domain/         # Create team's repo
├── delivery-domain/       # Delivery team's repo
└── reporting-domain/      # Reporting team's repo
```

### Team Ownership

| Repository       | Team           | Responsibility                     |
|------------------|----------------|------------------------------------|
| platform-shell   | Platform Team  | Shell, auth, layout, design system |
| onboard-domain   | Onboard Team   | Schools, rosters, students         |
| create-domain    | Content Team   | Questions, assessments             |
| delivery-domain  | Delivery Team  | Assignments, grading               |
| reporting-domain | Analytics Team | Reports, scores, analytics         |

### Integration Contract

The only contract between shell and MFEs:

```typescript
// Each MFE must expose an App component
// that works with React Router (relative routes)

// MFE's App.tsx
export default function App() {
  return (
    <Routes>
      <Route path="schools" element={<SchoolList />} />
      <Route path="schools/:id" element={<SchoolDetail />} />
      {/* Routes are relative to where shell mounts the MFE */}
    </Routes>
  );
}
```

### Versioning Strategy

```
remoteEntry.js URLs can include versions:

Development:  http://localhost:3001/remoteEntry.js
Production:   https://cdn.mycompany.com/onboard/v2.3.1/remoteEntry.js
              https://cdn.mycompany.com/onboard/latest/remoteEntry.js
```

---

## Environment Configuration

### Shell Environment Variables

Create environment-specific configuration:

```typescript
// platform-shell/apps/shell/src/config/remotes.ts

interface RemoteConfig {
  onboard: string;
  create: string;
  delivery: string;
  reporting: string;
}

const configs: Record<string, RemoteConfig> = {
  local: {
    onboard: 'http://localhost:3001',
    create: 'http://localhost:3002',
    delivery: 'http://localhost:3003',
    reporting: 'http://localhost:3004',
  },
  int: {
    onboard: 'https://onboard.int.mycompany.com',
    create: 'https://create.int.mycompany.com',
    delivery: 'https://delivery.int.mycompany.com',
    reporting: 'https://reporting.int.mycompany.com',
  },
  qa: {
    onboard: 'https://onboard.qa.mycompany.com',
    create: 'https://create.qa.mycompany.com',
    delivery: 'https://delivery.qa.mycompany.com',
    reporting: 'https://reporting.qa.mycompany.com',
  },
  staging: {
    onboard: 'https://onboard.staging.mycompany.com',
    create: 'https://create.staging.mycompany.com',
    delivery: 'https://delivery.staging.mycompany.com',
    reporting: 'https://reporting.staging.mycompany.com',
  },
  prod: {
    onboard: 'https://onboard.mycompany.com',
    create: 'https://create.mycompany.com',
    delivery: 'https://delivery.mycompany.com',
    reporting: 'https://reporting.mycompany.com',
  },
};

export const getRemoteConfig = (): RemoteConfig => {
  const env = process.env.DEPLOY_ENV || 'local';
  return configs[env] || configs.local;
};
```

### Webpack Configuration with Environment

```javascript
// platform-shell/apps/shell/webpack.config.js
const webpack = require('webpack');

// Load environment-specific URLs
const DEPLOY_ENV = process.env.DEPLOY_ENV || 'local';

const remoteUrls = {
  local: {
    onboard: 'http://localhost:3001',
    create: 'http://localhost:3002',
    delivery: 'http://localhost:3003',
    reporting: 'http://localhost:3004',
  },
  int: {
    onboard: 'https://onboard.int.mycompany.com',
    create: 'https://create.int.mycompany.com',
    delivery: 'https://delivery.int.mycompany.com',
    reporting: 'https://reporting.int.mycompany.com',
  },
  qa: {
    onboard: 'https://onboard.qa.mycompany.com',
    create: 'https://create.qa.mycompany.com',
    delivery: 'https://delivery.qa.mycompany.com',
    reporting: 'https://reporting.qa.mycompany.com',
  },
  staging: {
    onboard: 'https://onboard.staging.mycompany.com',
    create: 'https://create.staging.mycompany.com',
    delivery: 'https://delivery.staging.mycompany.com',
    reporting: 'https://reporting.staging.mycompany.com',
  },
  prod: {
    onboard: 'https://onboard.mycompany.com',
    create: 'https://create.mycompany.com',
    delivery: 'https://delivery.mycompany.com',
    reporting: 'https://reporting.mycompany.com',
  },
};

const urls = remoteUrls[DEPLOY_ENV] || remoteUrls.local;

module.exports = {
  // ... other config
  plugins: [
    new ModuleFederationPlugin({
      name: 'shell',
      remotes: {
        onboard: `onboard@${urls.onboard}/remoteEntry.js`,
        create: `create@${urls.create}/remoteEntry.js`,
        delivery: `delivery@${urls.delivery}/remoteEntry.js`,
        reporting: `reporting@${urls.reporting}/remoteEntry.js`,
      },
      shared: { /* ... */ },
    }),
    new webpack.DefinePlugin({
      'process.env.DEPLOY_ENV': JSON.stringify(DEPLOY_ENV),
    }),
  ],
};
```

### API Configuration per Environment

```typescript
// Each MFE needs to know its API URL
// onboard-domain/apps/onboard-mfe/src/config/api.ts

const apiUrls: Record<string, string> = {
  local: 'http://localhost:4001',
  int: 'https://api.int.mycompany.com/onboard',
  qa: 'https://api.qa.mycompany.com/onboard',
  staging: 'https://api.staging.mycompany.com/onboard',
  prod: 'https://api.mycompany.com/onboard',
};

export const API_BASE = apiUrls[process.env.DEPLOY_ENV || 'local'];
```

### Environment Files

```bash
# .env.local
DEPLOY_ENV=local

# .env.int
DEPLOY_ENV=int

# .env.qa
DEPLOY_ENV=qa

# .env.staging
DEPLOY_ENV=staging

# .env.prod
DEPLOY_ENV=prod
```

### Build Commands

```bash
# Build for specific environment
DEPLOY_ENV=qa pnpm build

# Or use npm scripts
# package.json
{
  "scripts": {
    "build:local": "DEPLOY_ENV=local webpack --mode production",
    "build:int": "DEPLOY_ENV=int webpack --mode production",
    "build:qa": "DEPLOY_ENV=qa webpack --mode production",
    "build:staging": "DEPLOY_ENV=staging webpack --mode production",
    "build:prod": "DEPLOY_ENV=prod webpack --mode production"
  }
}
```

---

## Deployment Strategies

### CI/CD Pipeline per MFE

```yaml
# .github/workflows/deploy.yml (in each domain repo)
name: Deploy MFE

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install pnpm
        run: npm install -g pnpm

      - name: Install dependencies
        run: pnpm install

      - name: Build for production
        run: DEPLOY_ENV=prod pnpm turbo run build

      - name: Deploy to CDN
        run: |
          # Deploy to S3, CloudFront, Vercel, etc.
          aws s3 sync ./apps/onboard-mfe/dist s3://mfe-bucket/onboard/

      - name: Invalidate CDN cache
        run: |
          aws cloudfront create-invalidation \
            --distribution-id ${{ secrets.CF_DIST_ID }} \
            --paths "/onboard/*"
```

### Deployment URLs

```
Production:
├── Shell:     https://app.mycompany.com
├── Onboard:   https://cdn.mycompany.com/onboard/remoteEntry.js
├── Create:    https://cdn.mycompany.com/create/remoteEntry.js
├── Delivery:  https://cdn.mycompany.com/delivery/remoteEntry.js
└── Reporting: https://cdn.mycompany.com/reporting/remoteEntry.js

Staging:
├── Shell:     https://staging.mycompany.com
├── Onboard:   https://cdn-staging.mycompany.com/onboard/remoteEntry.js
├── Reporting: https://cdn-staging.mycompany.com/reporting/remoteEntry.js
└── ...
```

### Blue-Green Deployments

```
Version A (current):
https://cdn.mycompany.com/onboard/v1.2.0/remoteEntry.js

Version B (new):
https://cdn.mycompany.com/onboard/v1.3.0/remoteEntry.js

Shell config update:
onboard: 'onboard@https://cdn.mycompany.com/onboard/v1.3.0/remoteEntry.js'
```

### Rollback Strategy

```bash
# To rollback, just update the shell config to previous version
# and redeploy shell (or use feature flags)

# Option 1: Rebuild shell with old URL
ONBOARD_VERSION=v1.2.0 pnpm build:prod

# Option 2: Use dynamic remotes (loaded at runtime)
# Store version config in a separate JSON/API
```

---

## Local Development

### Running Everything Locally

```bash
# Terminal 1: Start all services
./start-all.sh

# Or start individually:
# Terminal 1: APIs
cd onboard-domain/apps/onboard-api && pnpm dev

# Terminal 2: MFEs
cd onboard-domain/apps/onboard-mfe && pnpm dev

# Terminal 3: Shell
cd platform-shell/apps/shell && pnpm dev
```

### Working on One MFE with Production Others

```bash
# Run shell pointing to production for other MFEs
# but local for the one you're developing

# In shell's .env.local
ONBOARD_URL=http://localhost:3001          # Local development
CREATE_URL=https://create.staging.mycompany.com  # Use staging
DELIVERY_URL=https://delivery.staging.mycompany.com
```

### Debugging Module Federation

```javascript
// Add to browser console to see loaded modules
console.log(__webpack_share_scopes__);

// See what remotes are loaded
console.log(__webpack_require__.m);
```

---

## Summary

| Aspect       | Local Dev      | Production            |
|--------------|----------------|-----------------------|
| MFE URLs     | localhost:300X | CDN URLs              |
| API URLs     | localhost:400X | API Gateway           |
| Turborepo    | Per-domain     | Per-domain CI/CD      |
| Deployment   | N/A            | Independent per MFE   |
| Shell Update | On save        | Rebuild with new URLs |

### Key Takeaways

1. **Shell is the orchestrator** - it knows where MFEs live
2. **MFEs are independent** - they just need to expose `./App`
3. **Environment = URL mapping** - different envs point to different URLs
4. **No code sharing at runtime** - only `remoteEntry.js` URL is needed
5. **Teams deploy independently** - no coordination required
