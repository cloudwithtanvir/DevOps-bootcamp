# Project 01: Static Frontend

Build and publish a small static task-management website. This is the first hands-on project in the DevOps, Cloud & AI Bootcamp.

## 1. Project objective

Build or choose a small static web application, then deploy it using a cloud object-storage service and a CDN. Students may choose AWS, Azure, or Google Cloud.

**You have three valid ways to start:**

1. **Use the provided Taskflow app** in this folder (recommended for the fastest start).
2. **Use your own existing project**, as long as it can be published as static files.
3. **Create a new project** of your choice using HTML, CSS, JavaScript, a static-site generator, or an AI coding assistant.

You are welcome to use AI assistants and coding tools to brainstorm, generate, explain, debug, and improve your application. You are responsible for reviewing and testing generated code, understanding the files you deploy, and documenting any AI assistance. Do not upload API keys, credentials, personal data, or other secrets. The goal is to understand the difference between building a website and hosting/delivering it; a backend or database is not required.

## 2. Features

- Responsive dashboard layout.
- Add and delete tasks.
- Mark tasks as completed.
- Search and filter tasks.
- Task summary statistics.
- No framework, build tool, API, or backend required.

Demo tasks are stored in browser memory and reset when the page is refreshed. This project is intentionally independent of any particular cloud provider.

## 3. Reference architecture

### Generic architecture

```mermaid
flowchart TD
    U[User / Web Browser] -->|HTTPS request| CDN[Cloud CDN]
    CDN -->|Cache miss / origin fetch| OBJ[(Cloud Object Storage)]
    OBJ -->|HTML, CSS, JavaScript| CDN
    CDN -->|Cached response over HTTPS| U
```

### Cloud service mapping

| Cloud | Object storage | CDN / delivery service | Typical origin pattern |
|---|---|---|---|
| AWS | Amazon S3 | Amazon CloudFront | Private S3 REST origin with CloudFront OAC |
| Microsoft Azure | Azure Blob Storage static website | Azure Front Door | Static website endpoint as an origin; configure HTTPS and origin restrictions where supported |
| Google Cloud | Cloud Storage bucket | Cloud CDN | Backend bucket behind an external Application Load Balancer |

Choose **one** provider for the required deployment. The other two are extension options. Service features and private-origin capabilities differ, so follow the provider-specific guide rather than assuming the configurations are interchangeable.

### Core request flow

1. A user opens the CDN URL in a browser.
2. The CDN receives the HTTPS request and checks its cache.
3. If the object is not cached, the CDN retrieves it from the configured storage origin.
4. The storage service returns the static files (`index.html`, `styles.css`, and `app.js`).
5. The CDN caches the response and delivers it to the browser over HTTPS.

**Security principle:** Prefer a private storage origin and a provider-supported origin identity/private connection where available. Do not assume that enabling static website hosting automatically provides private origin access. If a chosen provider's static website endpoint requires public reads, document that trade-off and use the provider's recommended private-origin pattern when the exercise requires private storage.

## 4. Run locally

From this directory, start a simple local web server:

```bash
python3 -m http.server 8080
```

Open <http://localhost:8080>.

If port 8080 is already in use, choose another port, for example:

```bash
python3 -m http.server 8081
```

## 5. Project files

- `index.html`: page structure.
- `styles.css`: responsive presentation.
- `app.js`: browser-side task interactions.

## 6. Implementation tasks

1. Choose your starting point: the supplied Taskflow app, your own static project, or a new project you create (AI coding assistants are allowed).
2. Run the application locally and explain how its HTML, CSS, JavaScript, and any build output work together.
3. Choose AWS, Azure, or Google Cloud.
4. Create an object-storage bucket/container and upload the static files.
5. Configure a CDN using the storage service as its origin.
6. Configure HTTPS and the default root document (`index.html`).
7. Configure origin access according to the selected provider. Keep storage private where the chosen architecture supports it.
8. Test the CDN URL and all frontend interactions.
9. Update one frontend file, upload the change, and invalidate or refresh the CDN cache.
10. Record the architecture, access model, and any cost considerations.

See [CLOUD_DEPLOYMENT.md](./CLOUD_DEPLOYMENT.md) for provider-specific implementation paths.

Do not commit cloud access keys, credentials, or secrets to the repository. Cloud resources may incur charges; review pricing and remove resources when the exercise is complete.

## 7. Student submission

Submit your own implementation and evidence:

- **GitHub repository or project folder link** containing your application source, deployment instructions, and README.
- **Project choice:** provided Taskflow, your own existing project, or a newly created project.
- **AI/tool usage (if applicable):** briefly state which assistant/tool you used and what you used it for; explain how you reviewed and tested its output.
- **Cloud provider selected** (AWS, Azure, or Google Cloud).
- **Architecture diagram** showing browser, CDN, and object-storage origin.
- **Public CDN URL** where the website can be opened.
- **Screenshots** of the working website and relevant storage/CDN configuration. Hide account IDs and sensitive information.
- **Short explanation** (around 5–10 sentences) describing the request flow, cache behavior, and how origin access is controlled.
- **What you learned / challenges:** mention one issue and how you solved it.

### Submission checklist

- [ ] Website works locally.
- [ ] Main interactions work and layout is responsive.
- [ ] Static files are stored in cloud object storage.
- [ ] CDN serves the website over HTTPS.
- [ ] Default root document is configured.
- [ ] Origin access model is understood and documented.
- [ ] Updated content is visible after cache invalidation/refresh.
- [ ] Architecture diagram, screenshots, and deployment notes are included.

If you have not completed the cloud deployment, submit your local implementation and architecture first, and clearly mark the deployment as pending.

## 8. Learning outcomes

By completing this project, you should be able to:

- Explain the difference between static frontend development and backend services.
- Use an AI coding assistant responsibly to help create or troubleshoot a project, while validating the resulting code.
- Describe how a browser loads HTML, CSS, and JavaScript.
- Explain the role of object storage and a CDN.
- Describe the request path from a browser through a CDN to an object-storage origin.
- Explain cache behavior, HTTPS, and origin access controls.
- Compare the object-storage/CDN building blocks across AWS, Azure, and Google Cloud.

## 9. Scope and limitations

This is a learning demo, not a production task-management service. It has no authentication, server persistence, or API integration. Demo task changes are held in browser memory and reset when the page is refreshed.
