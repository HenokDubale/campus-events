# Campus Events – CodeOps Module 4

This repository contains the two projects of the Campus Events application.

| Project | Folder | Stack | Runs on |
|---------|--------|-------|---------|
| Backend API | [`campus-events-backend`](./campus-events-backend) | NestJS, TypeScript, in-memory storage | http://localhost:3001/api |
| Frontend | [`campus-events-frontend`](./campus-events-frontend) | Next.js, TypeScript, Fetch API | http://localhost:3000 |

Each folder has its own README with installation steps, features and testing instructions.

## Run both projects

```bash
# Terminal 1 - backend
cd campus-events-backend
npm install
npm run start:dev

# Terminal 2 - frontend
cd campus-events-frontend
npm install
npm run dev
```

Open http://localhost:3000.
