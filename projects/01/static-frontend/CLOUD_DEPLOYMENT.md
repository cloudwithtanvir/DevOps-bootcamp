# Project 01 — Cloud Deployment Guide

This guide explains how to deploy a static web application using object storage and a CDN. You may reuse the Taskflow app in this folder, bring your own static project, or create a new one. AI coding assistants are allowed to help plan, build, explain, and troubleshoot your project.

Choose one cloud provider for the class exercise. Deploy the files produced by your project (for Taskflow, these are `index.html`, `styles.css`, and `app.js`). If your project uses a build tool, deploy its generated static output directory (often named `dist` or `build`), not the development source folder.

## Before deploying

1. Run your chosen app locally and test its main features.
2. If it has a build step, build it and identify the static output directory.
3. Confirm the deployable files are at the upload root (or record the folder prefix and configure the origin path accordingly).
4. Review AI-generated code before deployment; test it and understand the resources and dependencies it introduces.
5. Never upload credentials, local environment files, API keys, or secrets.
6. Review cloud pricing and delete resources after the lab.

## Option A — AWS: Amazon S3 + CloudFront

**Recommended class path when learning a private object-storage origin.**

Architecture: Browser → CloudFront (HTTPS/CDN) → private S3 bucket (REST origin).

1. Create a general-purpose S3 bucket in your chosen region.
2. Keep all four S3 Block Public Access settings enabled.
3. Upload `index.html`, `styles.css`, and `app.js` to the bucket root. If uploading into a prefix such as `static-frontend/`, remember that prefix.
4. In CloudFront, create an Origin Access Control (OAC) using SigV4 signing.
5. Create a distribution and select the bucket's **regional S3 REST endpoint**, not the S3 static website endpoint.
6. Attach the OAC to the origin. Set the default root object to `index.html`, viewer protocol policy to **Redirect HTTP to HTTPS**, and allowed methods to **GET, HEAD**.
7. Add the CloudFront-generated bucket policy (or an equivalent policy scoped to this distribution ARN) granting `s3:GetObject` on the bucket objects to `cloudfront.amazonaws.com`.
8. Wait for the distribution to deploy and test its `https://...` domain.
9. After uploading changes, create a CloudFront invalidation for the changed paths (use `/*` for the simple lab).

**Important:** An S3 static website endpoint is a custom HTTP origin and does not support OAC. For the private-origin architecture, use the S3 REST endpoint. If you use the website endpoint as a beginner shortcut, the bucket must allow public reads; document that it is a different, less restrictive architecture.

## Option B — Microsoft Azure: Blob Storage + Azure Front Door

Architecture: Browser → Azure Front Door (HTTPS/CDN) → Azure Storage static website endpoint.

1. Create a Storage Account.
2. Under **Data management → Static website**, enable static website hosting and set the index document name to `index.html`.
3. Upload the three application files to the static website container named `$web`, preserving any required folder structure.
4. Create an Azure Front Door profile and endpoint (Standard or Premium, subject to current regional/service availability).
5. Create an origin group and add the Storage static website endpoint hostname as the origin. Use the storage website hostname, not the Blob service hostname, for this static website origin.
6. Configure origin protocol as HTTPS where supported by the selected endpoint and configure the route to forward requests to the origin group.
7. Set the route's default domain and HTTPS redirect/certificate settings. Configure caching for static assets.
8. Test the Front Door endpoint. If the root path does not return the index document, configure a rule to rewrite `/` to `/index.html`.
9. After changing files, purge the relevant Front Door cache paths.

**Access note:** The static website endpoint and private-origin options differ from the Blob REST endpoint. Verify the current Front Door origin/private-link support for the selected SKU before claiming the storage origin is private. For this lab, document whether the origin is publicly reachable or protected by a supported private-origin configuration.

## Option C — Google Cloud: Cloud Storage + Cloud CDN

Architecture: Browser → external Application Load Balancer with Cloud CDN → Cloud Storage backend bucket.

1. Create a Cloud Storage bucket and upload the three application files.
2. Create an external Application Load Balancer using a backend bucket that points to the Cloud Storage bucket.
3. Enable Cloud CDN on the backend bucket.
4. Configure a URL map, target HTTPS proxy, and frontend forwarding rule. Use a Google-managed certificate for a custom domain, or follow the current console-supported certificate setup for your lab.
5. Configure the default URL behavior so requests to `/` serve `index.html` (for example, with a URL map path rule or an index-page hosting configuration appropriate to the selected setup).
6. Grant the Cloud CDN cache-fill identity the minimum Cloud Storage object-read permission required by the configured backend bucket. Follow the current Google Cloud console guidance for the service identity and IAM binding.
7. Test the HTTPS load-balancer address and verify that the HTML, CSS, and JavaScript load.
8. After changing files, invalidate the Cloud CDN cache for the updated paths.

**Important:** Cloud CDN is enabled through an external Application Load Balancer backend bucket; it is not simply a toggle on a Cloud Storage bucket. Follow the current Google Cloud console workflow and review load-balancer and CDN charges.

## Validation checklist (all providers)

- [ ] CDN endpoint loads the dashboard over HTTPS.
- [ ] CSS and JavaScript load without 403/404 errors.
- [ ] Add, complete, delete, search, and filter interactions work.
- [ ] Root URL serves `index.html`.
- [ ] Storage origin access is configured and accurately documented.
- [ ] A changed file becomes visible after cache purge/invalidation.
- [ ] No secrets or credentials are present in the bucket or repository.

## Troubleshooting hints

- **403:** Check object path, origin hostname, origin access identity/policy, and whether the CDN is using the correct origin.
- **404:** Check whether the files are in the bucket root or a subfolder and whether the origin path/default root document is correct.
- **HTML loads without styling:** Check the browser Network panel for the CSS and JS requests; verify relative paths and object names/case.
- **Old content appears:** Purge/invalidate the CDN cache and check cache-control settings.
- **Root URL fails but `/index.html` works:** Configure the CDN/default route to serve or rewrite to `index.html`.

Cloud consoles and product capabilities change. Use the provider's current official documentation for exact screen labels and service availability.

## Using AI coding assistants responsibly

You may use an AI assistant to suggest a project idea, generate starter code, explain unfamiliar code, improve accessibility or responsiveness, and help debug deployment issues. You must still:

- Review the generated code and test the application locally.
- Understand which files are published and which cloud resources are created.
- Check dependencies and avoid adding unnecessary frameworks or services.
- Never paste cloud credentials, API keys, private customer data, or secrets into an AI tool.
- Disclose the tool and the parts of the work it assisted with in your submission.

AI assistance is encouraged; submitting code you cannot explain or have not tested is not.
