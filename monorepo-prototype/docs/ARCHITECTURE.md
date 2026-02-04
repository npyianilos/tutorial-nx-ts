# Nx Monorepo Architecture

## Overview

This document outlines the architecture, workflows, and trade-offs of using **Nx Monorepo** for a large-scale SaaS platform with 20+ teams and 300+ engineers.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           Nx Monorepo Workspace                             │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                         apps/ (Deployable Units)                    │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐   │    │
│  │  │  shell   │ │ onboard  │ │  create  │ │ delivery │ │reporting │   │    │
│  │  │ (React)  │ │ (React)  │ │ (React)  │ │ (React)  │ │ (React)  │   │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘   │    │
│  │  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐        │    │
│  │  │onboard-api │ │ create-api │ │delivery-api│ │reporting-api│       │    │
│  │  │            │ │            │ │            │ │             │       │    │
│  │  └────────────┘ └────────────┘ └────────────┘ └────────────┘        │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                      libs/ (Shared Libraries)                       │    │
│  │  ┌───────────────┐  ┌───────────────┐  ┌───────────────┐            │    │
│  │  │ design-system │  │     types     │  │     utils     │            │    │
│  │  │  (React UI)   │  │ (TypeScript)  │  │  (Helpers)    │            │    │
│  │  └───────────────┘  └───────────────┘  └───────────────┘            │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                         Nx Infrastructure                           │    │
│  │  • Computation Caching (local + remote)                             │    │
│  │  • Affected Commands (only build/test what changed)                 │    │
│  │  • Task Pipeline (automatic dependency ordering)                    │    │
│  │  • Dependency Graph Visualization                                   │    │
│  │  • Code Generators                                                  │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
```

## CI/CD Flow

### Build Pipeline

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   Commit    │───>│  Affected   │───>│   Build     │───>│   Deploy    │
│   Push      │    │  Detection  │    │  & Test     │    │  Artifacts  │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
                          │                   │
                          ▼                   ▼
                   Only changed        Cached results
                   projects            reused
```

### CI/CD Configuration Example (GitHub Actions)

```yaml
name: CI
on: [push, pull_request]

jobs:
  main:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0  # Required for affected detection

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'pnpm'

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Derive SHAs for affected commands
        uses: nrwl/nx-set-shas@v4

      # Only lint/test/build what changed
      - run: pnpm nx affected --target=lint --parallel=3
      - run: pnpm nx affected --target=test --parallel=3
      - run: pnpm nx affected --target=build --parallel=3

  deploy:
    needs: main
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      # Deploy all affected apps
      - run: pnpm nx affected --target=deploy --parallel=3
```

### Deployment Strategy

| Strategy             | Description                | Recommended For                                |
|----------------------|----------------------------|------------------------------------------------|
| **Unified Deploy**   | All apps deployed together | Tightly coupled features, coordinated releases |
| **Affected Deploy**  | Only changed apps deployed | Most common, balanced approach                 |
| **Scheduled Deploy** | Deploy all on schedule     | Risk-averse organizations                      |

**Recommendation:** Use **Affected Deploy** with feature flags for gradual rollouts.

### Remote Caching (Nx Cloud)

```
┌─────────────────────────────────────────────────────────────────┐
│                        Nx Cloud                                 │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │               Distributed Cache                         │    │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐     │    │
│  │  │ build   │  │  test   │  │  lint   │  │  e2e    │     │    │
│  │  │ outputs │  │ results │  │ results │  │ results │     │    │
│  │  └─────────┘  └─────────┘  └─────────┘  └─────────┘     │    │
│  └─────────────────────────────────────────────────────────┘    │
│                            │                                    │
│                            ▼                                    │
│  Developer A builds      Developer B gets                       │
│  design-system     ───>  cached result instantly                │
└─────────────────────────────────────────────────────────────────┘
```

**Impact at Scale:**
- First build of `design-system`: ~30 seconds
- Subsequent builds (cached): ~1 second
- **CI time reduction: 60-80%** with proper caching

---

## Team Collaboration

### Code Ownership Model (CODEOWNERS)

**Platform team** *(definition: the team responsible for shared libraries, UI/UX workflows, and cross-domain integrations).*

```
# .github/CODEOWNERS

# Shared libraries require approval from platform team
/libs/design-system/    @platform-team
/libs/types/            @platform-team
/libs/utils/            @platform-team

# Domain teams own their apps
/apps/onboard/          @onboard-team
/apps/onboard-api/      @onboard-team
/apps/create/           @create-team
/apps/create-api/       @create-team
/apps/delivery/         @delivery-team
/apps/delivery-api/     @delivery-team
/apps/reporting/        @reporting-team
/apps/reporting-api/    @reporting-team

# Shell requires cross-team review
/apps/shell/            @platform-team @tech-leads
```

### Pull Request Workflow

1. **Developer** creates feature branch
2. **CI** runs affected lint/test/build
3. **CODEOWNERS** auto-assigned for review
4. **Required Reviews:**
   - 1 review for domain code changes
   - 2 reviews for shared library changes
5. **Merge** triggers affected deploy

### Communication Patterns

| Scenario                      | Communication Method              |
|-------------------------------|-----------------------------------|
| Breaking change in shared lib | RFC document + Slack announcement |
| New shared component          | PR with migration guide           |
| Cross-domain feature          | Architecture review meeting/ADRs  |
| Bug fix                       | Standard PR process               |

---

## Team Autonomy

### What Teams CAN Do Independently

| Action                       | Autonomy Level | Notes                         |
|------------------------------|----------------|-------------------------------|
| Add new pages/components     | Full           | Within their app boundary     |
| Modify API endpoints         | Full           | Within their API              |
| Add new dependencies         | Partial        | Requires review if shared     |
| Create domain-specific utils | Full           | In their app folder           |
| Modify build config          | Limited        | Affects all teams             |
| Update shared components     | Limited        | Requires platform team review |

### What Requires Coordination

- **Shared library changes**: Platform team approval
- **New workspace dependencies**: Architecture review
- **TypeScript config changes**: Platform team approval
- **CI/CD pipeline changes**: DevOps + Platform team

### Domain Boundaries

```
┌────────────────────────────────────────────────────────────────────┐
│                         Domain Isolation                            │
├────────────────────────────────────────────────────────────────────┤
│                                                                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                │
│  │   Onboard   │  │   Create    │  │  Delivery   │                │
│  │   Domain    │  │   Domain    │  │   Domain    │                │
│  │             │  │             │  │             │                │
│  │ ┌─────────┐ │  │ ┌─────────┐ │  │ ┌─────────┐ │                │
│  │ │  Pages  │ │  │ │  Pages  │ │  │ │  Pages  │ │                │
│  │ │  Hooks  │ │  │ │  Hooks  │ │  │ │  Hooks  │ │                │
│  │ │  Utils  │ │  │ │  Utils  │ │  │ │  Utils  │ │                │
│  │ └─────────┘ │  │ └─────────┘ │  │ └─────────┘ │                │
│  │      │      │  │      │      │  │      │      │                │
│  │      ▼      │  │      ▼      │  │      ▼      │                │
│  │ ┌─────────┐ │  │ ┌─────────┐ │  │ ┌─────────┐ │                │
│  │ │   API   │ │  │ │   API   │ │  │ │   API   │ │                │
│  │ └─────────┘ │  │ └─────────┘ │  │ └─────────┘ │                │
│  └─────────────┘  └─────────────┘  └─────────────┘                │
│         │                │                │                        │
│         └────────────────┼────────────────┘                        │
│                          ▼                                         │
│              ┌─────────────────────┐                               │
│              │   Shared Libraries  │                               │
│              │  (design-system,    │                               │
│              │   types, utils)     │                               │
│              └─────────────────────┘                               │
└────────────────────────────────────────────────────────────────────┘
```

### Autonomy:

**Pros:**
- Teams can work on their domain apps independently
- Local development doesn't require other teams' code to run
- Clear ownership through CODEOWNERS

**Cons:**
- Shared dependency updates affect everyone
- Breaking changes in libs require coordination
- Build times can affect all teams during peak hours

---

## Code Sharing

### Sharing Mechanisms

```typescript
// Direct TypeScript imports (compile-time)
import { Button, Card } from '@monorepo-prototype/design-system';
import type { User, Assessment } from '@monorepo-prototype/types';
import { formatDate, calculateScore } from '@monorepo-prototype/utils';
```

### Shared Library Structure

```
libs/
├── design-system/           # UI Components
│   ├── src/
│   │   ├── lib/
│   │   │   └── components/
│   │   │       ├── Button.tsx
│   │   │       ├── Card.tsx
│   │   │       ├── Modal.tsx
│   │   │       └── Table.tsx
│   │   └── index.ts         # Public API
│   └── package.json
│
├── types/                   # Shared TypeScript Types
│   ├── src/
│   │   └── index.ts         # All type exports
│   └── package.json
│
└── utils/                   # Shared Utilities
    ├── src/
    │   └── index.ts         # Utility functions
    └── package.json
```

### Dependency Graph

Run `pnpm graph` to visualize dependencies: 

```
                    ┌─────────┐
                    │  shell  │
                    └────┬────┘
           ┌────────────┼────────────┐
           ▼            ▼            ▼
      ┌────────┐   ┌────────┐   ┌────────┐
      │onboard │   │ create │   │delivery│
      └────┬───┘   └────┬───┘   └────┬───┘
           │            │            │
           └────────────┼────────────┘
                        ▼
              ┌─────────────────┐
              │  design-system  │
              │     types       │
              │     utils       │
              └─────────────────┘
```

## Consistency

### Enforced Standards

#### 1. Linting (ESLint + Prettier)

```javascript
// eslint.config.mjs (workspace root)
module.exports = {
  extends: ['@nx/react', '@nx/typescript'],
  rules: {
    // Consistent rules across all projects
    'no-console': 'warn',
    'react/prop-types': 'off',
  },
};
```

#### 2. TypeScript Configuration

```json
// tsconfig.base.json (inherited by all projects)
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true
  }
}
```

#### 3. Code Generators

```bash
# Generate new component with consistent structure
npx nx generate @nx/react:component MyComponent --project=design-system

# Generate new library
npx nx generate @nx/react:library my-feature --directory=libs/my-feature
```

#### 4. Commit Convention (Conventional Commits)

```
feat(onboard): add bulk student import
fix(design-system): button alignment on mobile
chore(deps): update React to 19.0.1
BREAKING CHANGE: Button API changed
```

### Consistency Enforcement Matrix

| Aspect       | Tool                 | Enforcement       |
|--------------|----------------------|-------------------|
| Code Style   | Prettier             | Pre-commit hook   |
| Linting      | ESLint               | CI gate           |
| Types        | TypeScript strict    | CI gate           |
| Commits      | Commitlint           | Pre-commit hook   |
| Tests        | Jest/Vitest coverage | CI gate (80% min) |
| Dependencies | Renovate/Dependabot  | Automated PRs     |

### Design System Governance

```
┌────────────────────────────────────────────────────────────────┐
│                  Design System Workflow                         │
├────────────────────────────────────────────────────────────────┤
│                                                                 │
│   1. Design Team creates Figma specs                           │
│                    │                                            │
│                    ▼                                            │
│   2. Platform Team implements in design-system lib             │
│                    │                                            │
│                    ▼                                            │
│   3. Storybook documentation + visual regression tests         │
│                    │                                            │
│                    ▼                                            │
│   4. Domain teams consume via imports                          │
│                                                                 │
│   Result: Consistent UI across all domains                     │
└────────────────────────────────────────────────────────────────┘
```

---

## Scalability Considerations

### Build Performance at Scale (rough calculations)

| Engineers | Without Nx Cache | With Nx Cloud | Improvement |
|-----------|------------------|---------------|-------------|
| 50        | 15 min           | 4 min         | 73%         |
| 150       | 25 min           | 6 min         | 76%         |
| 300+      | 40+ min          | 8 min         | **80%**     |

### Recommended Nx Cloud Configuration

```json
// nx.json
{
  "tasksRunnerOptions": {
    "default": {
      "runner": "@nrwl/nx-cloud",
      "options": {
        "accessToken": "xxx",
        "parallel": 3,
        "cacheableOperations": ["build", "lint", "test", "e2e"]
      }
    }
  }
}
```

### Distributed Task Execution (DTE)

For 300+ engineers, enable DTE to parallelize CI across multiple machines:

```yaml
# CI with DTE
- run: npx nx-cloud start-ci-run
- run: npx nx affected --target=build --parallel=10
- run: npx nx-cloud stop-all-agents
```

---

## Pros and Cons Summary

### Advantages

| Benefit                    | Impact for 300+ Engineers                 |
|----------------------------|-------------------------------------------|
| **Single source of truth** | No version mismatches, always up-to-date  |
| **Atomic changes**         | Cross-cutting changes in single PR        |
| **Shared tooling**         | Consistent DX, reduced onboarding time    |
| **Computation caching**    | 60-80% faster CI with Nx Cloud            |
| **Affected commands**      | Only test/build what changed              |
| **Refactoring safety**     | IDE support for cross-project refactoring |
| **Code reuse**             | Direct imports, no publishing overhead    |

### Disadvantages

| Challenge                      | Mitigation                          |
|--------------------------------|-------------------------------------|
| **Large repo size**            | Sparse checkout, shallow clones     |
| **Merge conflicts**            | Trunk-based development, small PRs  |
| **Build queue bottlenecks**    | Nx Cloud DTE, parallel execution    |
| **Shared dependency upgrades** | Gradual rollout, codemods           |
| **Team coupling**              | Clear CODEOWNERS, domain boundaries |
| **Learning curve**             | Documentation, internal training    |

---

## Onboarding New Engineers

### Day 1 Setup

```bash
# Clone and install (one-time)
git clone <repo-url>
cd monorepo-prototype
pnpm install

# Start all services
pnpm start

# Or start specific domain
pnpm nx serve onboard
pnpm nx serve onboard-api
```

### Onboarding Checklist

- [ ] Clone repository
- [ ] Install dependencies (`pnpm install`)
- [ ] Read team's CODEOWNERS section
- [ ] Run `pnpm graph` to understand dependencies
- [ ] Complete "first PR" exercise (fix a typo)
- [ ] Shadow a team member on a feature

### Estimated Onboarding Time: 1-2 days

---

## Running Locally

```bash
# Start everything (shell + all APIs)
pnpm start

# Start specific apps
pnpm nx serve shell          # http://localhost:4200
pnpm nx serve onboard-api    # http://localhost:4001
pnpm nx serve create-api     # http://localhost:4002
pnpm nx serve delivery-api   # http://localhost:4003
pnpm nx serve reporting-api  # http://localhost:4004

# Build
pnpm build                   # Build all
pnpm build:affected          # Build only changed

# Test
pnpm test                    # Test all
pnpm test:affected           # Test only changed

# Visualize dependency graph
pnpm graph
```

## Demo Credentials

| Role    | Email              | Password   |
|---------|--------------------|------------|
| Admin   | admin@school.edu   | admin123   |
| Teacher | teacher@school.edu | teacher123 |
| Student | student@school.edu | student123 |

---

## Recommendation

**Nx Monorepo is well-suited for organizations that:**

- Prioritize **consistency** and **code sharing** over team independence
- Have a strong **platform/infrastructure team** to maintain shared tooling
- Want **atomic commits** for cross-cutting changes
- Are willing to invest in **Nx Cloud** for scalability
- Value **developer experience** (single repo, unified tooling)

**Consider alternatives if:**

- Teams need to deploy on completely independent schedules
- Different teams require vastly different tech stacks
- Organizational structure is highly decentralized
