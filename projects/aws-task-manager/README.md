# AWS Task Manager

A full-stack teaching application for the DevOps, Cloud & AI Bootcamp.

## Features

- Register and sign in with JWT-based authentication.
- Create, list, complete, edit, and delete personal tasks.
- Filter tasks by status and search task titles/descriptions.
- FastAPI REST API with PostgreSQL persistence.
- React + Vite frontend.
- Docker Compose local environment.
- Health endpoint and GitHub Actions CI.

## Architecture

```text
Browser
  |
  v
React SPA (Nginx :8080)
  |
  | /api/* (local Compose network)
  v
FastAPI (:8000) ---- PostgreSQL (:5432)
```

For AWS, the intended first deployment is CloudFront + private S3 for the frontend, ECS Fargate for the API, ECR for images, and RDS PostgreSQL in private subnets. Terraform and OIDC-based GitHub Actions deployment are the next infrastructure phase; no cloud resources are created by this repository.

## Run locally

Requirements: Docker Engine and Docker Compose plugin.

1. Copy the example environment file:

   ```bash
   cp .env.example .env
   ```

2. Change `JWT_SECRET_KEY` to a long random value.
3. Start the stack:

   ```bash
   docker compose up --build
   ```

4. Open:
   - Frontend: http://localhost:8080
   - API docs: http://localhost:8000/docs
   - Health: http://localhost:8000/health

Stop the stack with `docker compose down`. To also remove the local database volume, use `docker compose down -v` (this deletes local database data).

## Run without Docker

Backend:

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
export DATABASE_URL='sqlite:///./taskmanager.db'
export JWT_SECRET_KEY='replace-with-a-long-random-secret'
uvicorn app.main:app --reload
```

Frontend (in another terminal):

```bash
cd frontend
npm install
npm run dev
```

Set `VITE_API_URL=http://localhost:8000` in `frontend/.env.local` if the API is not at the default URL.

## API overview

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Liveness check |
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Obtain a JWT |
| GET | `/api/tasks` | List the signed-in user's tasks |
| POST | `/api/tasks` | Create a task |
| PATCH | `/api/tasks/{id}` | Update a task |
| DELETE | `/api/tasks/{id}` | Delete a task |

Interactive API documentation is available at `/docs`.

## Important security notes

- This is a bootcamp starter, not a security-audited production service.
- Use HTTPS, a managed secrets store, a strong unique JWT secret, database backups, and restricted network access in AWS.
- Configure explicit production CORS origins; do not use wildcard origins with credentials.
- Add database migrations (Alembic), rate limiting, email verification, password reset, and refresh-token rotation before a public production launch.
- Never commit `.env`, credentials, access keys, or real user data.

## Project structure

```text
aws-task-manager/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   └── main.py
│   ├── tests/
│   │   └── test_health.py
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── nginx.conf
│   ├── Dockerfile
│   └── package.json
├── .env.example
├── .gitignore
└── docker-compose.yml
```
