# Simple Blog Platform

A minimal-yet-complete blogging stack featuring a React + Vite frontend, a TypeScript serverless backend, and MongoDB Atlas persistence. The project emphasizes functional patterns, immutability, and clear layering.

## Tech Stack
- **Monorepo tooling:** pnpm workspaces, TypeScript project references
- **Frontend:** React 18, Vite, Chakra UI, React Query, Zustand, React Router, Markdown rendering
- **Backend:** AWS Lambda-style handler (Node.js 20), MongoDB Atlas, jsonwebtoken, bcrypt, Zod for validation
- **Testing:** Vitest, Testing Library

## Repository Layout
```
root
├─ packages/
│  ├─ frontend/   # Vite + React application
│  └─ backend/    # Lambda-compatible functions, Mongo data access
├─ tsconfig.base.json
├─ pnpm-workspace.yaml
└─ README.md
```

## Prerequisites
- Node.js 20+
- pnpm 9+
- AWS CLI configured for deployment (for backend)
- MongoDB Atlas cluster + user credentials

## Environment Variables
Provide concrete `.env` files before running any command.

| Location | File | Variables |
| --- | --- | --- |
| `packages/frontend` | `.env` | `VITE_API_BASE_URL` – URL of deployed backend gateway |
| `packages/backend` | `.env` | `MONGODB_URI`, `DATABASE_NAME`, `JWT_SECRET`, `JWT_EXPIRES_IN` |

Copy from accompanying `.env.example` files and replace placeholders. The backend fails fast with descriptive errors if required values are missing.

## Installation
```
pnpm install
```

## Development Workflow
1. **Start frontend dev server**
   ```
   pnpm --filter frontend dev
   ```
2. **Run backend locally** (invokes a sample event)
   ```
   pnpm --filter backend dev
   ```
3. **Build everything**
   ```
   pnpm run build
   ```

## Quality Gate Scripts
```
pnpm run lint        # eslint across packages
pnpm run typecheck   # tsc --noEmit
pnpm run test        # vitest for all workspaces
pnpm run check       # lint + typecheck + test shortcut
```

## Architecture Highlights
- **Functional boundaries:** config → repository → service → handler layers with explicit exports to prevent dependency cycles.
- **Validation:** Zod schemas guard every inbound payload (auth, posts, pagination).
- **Auth:** JWT-based role-aware guard with helper middleware to ensure author-only routes stay protected.
- **Frontend state:** Auth tokens persist via Zustand; server data flows through React Query with automatic caching and pagination keys.
- **Markdown preview:** Authors compose posts with a live preview panel using `react-markdown` and GFM support.
- **Database:** Mongo collections `users` and `posts` (create a compound text index such as `{ title: 'text', content: 'text' }` for the search feature).

## API Surface (serverless backend)
| Method | Path | Description |
| --- | --- | --- |
| POST | `/auth/register` | Register reader or author user |
| POST | `/auth/login` | Login and receive JWT |
| GET | `/authors` | Public author directory |
| GET | `/posts` | Paginated public feed with search, tag, category filters |
| GET | `/posts/:id` | Public post detail (published only) |
| **Author routes (JWT required)** ||
| GET | `/author/posts` | List authenticated author's posts |
| GET | `/author/posts/:id` | Fetch a post for editing |
| POST | `/author/posts` | Create draft/published post |
| PATCH | `/author/posts/:id` | Update own post |
| DELETE | `/author/posts/:id` | Delete own post |

## Deployment Notes
1. Package backend with your preferred IaC (SAM / CDK / SST). The compiled handler is `packages/backend/dist/index.js` with `handler` export.
2. Configure API Gateway routes to proxy requests to the Lambda handler.
3. Set environment variables in the Lambda configuration securely (no secrets committed).
4. Point the frontend `VITE_API_BASE_URL` to the deployed API gateway URL and rebuild.

## Troubleshooting
- **Missing env vars:** Backend throws `Invalid environment configuration` with exact variable name.
- **Mongo connection issues:** Ensure IP access list in Atlas allows your deployment / local IP.
- **JWT errors:** Reconfirm identical `JWT_SECRET` across all deployed functions.

Happy building!
