# Project 01: Static Frontend

Build and publish a small static task-management website. This is the first hands-on project in the DevOps, Cloud & AI Bootcamp.

## 1. Project objective

Create a responsive frontend using **HTML, CSS, and vanilla JavaScript**, then publish the static files using **Amazon S3 and Amazon CloudFront**.

The goal is to understand the difference between building a website and hosting/delivering it. The frontend does not need a backend, database, login system, or framework.

## 2. Features

- Responsive dashboard layout.
- Add and delete tasks.
- Mark tasks as completed.
- Search and filter tasks.
- Task summary statistics.
- No framework, build tool, API, or backend required.

Demo tasks are stored in browser memory and reset when the page is refreshed. This project is intentionally independent of any particular cloud provider; AWS is used for this hosting exercise.

## 3. Architecture

### Target architecture

```mermaid
flowchart TD
    U[User / Web Browser] -->|HTTPS request| CF[Amazon CloudFront]
    CF -->|Origin request via OAC| S3[(Private Amazon S3 Bucket)]
    S3 -->|Static assets: HTML, CSS, JS| CF
    CF -->|Cached response over HTTPS| U
```

### Request flow

1. A user opens the CloudFront distribution URL in a browser.
2. CloudFront receives the HTTPS request and checks its cache.
3. If the requested object is not cached, CloudFront retrieves it from the S3 origin.
4. CloudFront uses **Origin Access Control (OAC)** to access the private S3 bucket.
5. S3 returns the static files (`index.html`, `styles.css`, and `app.js`).
6. CloudFront caches the response and delivers it to the browser over HTTPS.

### AWS components and responsibilities

| Component | Responsibility |
|---|---|
| Amazon S3 | Stores the static website files as objects. |
| Amazon CloudFront | CDN that delivers content through edge locations and supports HTTPS. |
| CloudFront OAC | Allows CloudFront to access the private S3 origin without making the bucket public. |
| Bucket policy | Grants the intended CloudFront distribution permission to read the objects. |
| Browser | Downloads the files and renders/runs the website. |

**Security principle:** Keep the S3 bucket private. Do not enable public bucket access for this architecture. Use the S3 REST origin with CloudFront OAC rather than relying on the S3 website endpoint.

## 4. Run locally

From this directory, start a simple local web server:

```bash
python3 -m http.server 8080
```

Open <http://localhost:8080>.

## 5. Project files

- `index.html`: page structure.
- `styles.css`: responsive presentation.
- `app.js`: browser-side task interactions.

## 6. Implementation tasks

1. Review the supplied static frontend and run it locally.
2. Understand how HTML, CSS, and JavaScript work together.
3. Create an S3 bucket with a globally unique name.
4. Keep Block Public Access enabled and configure the bucket as a private origin.
5. Create a CloudFront distribution using the S3 bucket REST endpoint as its origin.
6. Configure Origin Access Control (OAC) and the bucket policy to allow the distribution to read objects.
7. Set `index.html` as the CloudFront default root object.
8. Upload the static website files to S3.
9. Open the CloudFront URL and test the website.
10. Update the website, upload the changed files, and invalidate the relevant CloudFront cache paths when necessary.

Do not commit AWS access keys, credentials, or secrets to the repository. Be aware that AWS resources may incur charges; review pricing and remove resources when the exercise is complete.

## 7. Student submission

After completing the project, submit your own implementation and evidence. Your submission should include:

- **GitHub repository or project folder link** containing your HTML, CSS, JavaScript, and README.
- **Architecture diagram** showing the browser, CloudFront, private S3 bucket, and the OAC access relationship.
- **CloudFront URL** where the website can be opened (if you completed the AWS deployment).
- **Screenshots** of the working website and the relevant S3/CloudFront configuration. Do not expose account IDs or sensitive information unnecessarily.
- **Short explanation** (around 5–10 sentences) describing the request flow from the browser through CloudFront to S3, and why the S3 bucket is private.
- **What you learned / challenges:** mention one issue you faced and how you solved it.

### Submission checklist

- [ ] Website works locally.
- [ ] Website is responsive and its main interactions work.
- [ ] Static files are stored in S3.
- [ ] CloudFront serves the website over HTTPS.
- [ ] S3 bucket remains private and CloudFront uses OAC.
- [ ] Architecture diagram and evidence are included.
- [ ] README explains how to run and deploy the project.

**Submit your work:** Share your GitHub project link, CloudFront URL (if deployed), architecture diagram, and screenshots with the instructor using the bootcamp's agreed submission channel. If you have not deployed to AWS yet, submit your local implementation and architecture first, and clearly mark the AWS deployment as pending.

## 8. Learning outcomes

By completing this project, you should be able to:

- Explain the difference between static frontend development and backend services.
- Describe how a browser loads HTML, CSS, and JavaScript.
- Explain the role of object storage and a CDN.
- Describe the request path from a browser through CloudFront to an S3 origin.
- Explain why a private S3 bucket with CloudFront OAC is preferable to a public bucket for this design.

## 9. Scope and limitations

This is a learning demo, not a production task-management service. It has no authentication, server persistence, or API integration. Demo task changes are held in browser memory and reset when the page is refreshed.