# Project 01: Static Frontend

A standalone static task-management frontend built with HTML, CSS, and vanilla JavaScript for the DevOps, Cloud & AI Bootcamp.

## Features

- Responsive dashboard layout.
- Add and delete tasks.
- Mark tasks as completed.
- Search and filter tasks.
- Task summary statistics.
- No framework, build tool, API, or backend required.

Demo tasks are stored in browser memory and reset when the page is refreshed. This project is intentionally independent of any particular cloud provider.

## Run locally

From this directory, start a simple local web server:

```bash
python3 -m http.server 8080
```

Open <http://localhost:8080>.

## Files

- `index.html`: page structure.
- `styles.css`: responsive presentation.
- `app.js`: browser-side task interactions.

## Learning outcome

Understand how a browser loads and renders a static website, how HTML/CSS/JavaScript work together, and how to prepare static assets for hosting.

Cloud hosting (for example, object storage and a CDN) can be introduced as a separate deployment exercise later.

## Scope

This is a learning demo, not a production task-management service. It has no authentication, server persistence, or API integration.
