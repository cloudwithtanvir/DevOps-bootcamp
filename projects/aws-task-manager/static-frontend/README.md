# Static Task Manager Frontend

A standalone HTML, CSS, and JavaScript demo for the DevOps, Cloud & AI Bootcamp.

## What this is

- No React, build tool, API, or backend required.
- Demo tasks are held in browser memory and reset when the page is refreshed.
- Add, complete, delete, filter, and search tasks in the browser.
- Responsive layout for desktop and mobile.

This is intentionally separate from the existing `frontend/` React application. The React + FastAPI app remains unchanged.

## Run locally

From this directory, start a simple local web server:

```bash
python3 -m http.server 8080
```

Open <http://localhost:8080>.

You can also open `index.html` directly, but a local HTTP server is recommended to mirror static hosting.

## Deploy later to AWS

The next deployment exercise will use:

1. An S3 bucket to store `index.html`, `styles.css`, and `app.js`.
2. A CloudFront distribution with the S3 bucket as a private origin.
3. CloudFront Origin Access Control (OAC), so the bucket does not need public access.
4. HTTPS through CloudFront and `index.html` as the default root object.
5. A cache invalidation after publishing updated files.

No AWS resources are created by this project yet. Deployment instructions and Terraform will be added in the AWS hosting task.

## Important

This is a learning demo, not a production task management service. It has no authentication, server persistence, or API integration.
