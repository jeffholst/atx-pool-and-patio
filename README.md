# Welcome to ATX Pool and Patio 

## Project info

**URL**: https://github.com/jeffholst/atx-pool-and-patio 

Requirements: **Node.js 20.19+, 22.13+ or 24+** (the range every build and lint tool supports) and npm. The easiest way to get the right version is [nvm](https://github.com/nvm-sh/nvm#installing-and-updating): run `nvm install` in the project folder, which uses the version in `.nvmrc`. `npm install` stops with an error on an unsupported Node version (`engine-strict` in `.npmrc`).

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone git@github.com:jeffholst/atx-pool-and-patio.git 

# Step 2: Navigate to the project directory.
cd atx-pool-and-patio

# Step 3: Use the project's Node version (reads .nvmrc), then install dependencies.
nvm install
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- Tailwind CSS

## How can I deploy this project?

Deployment is automatic. Every push to `main` (including merging a pull request) runs the
[Deploy to GitHub Pages](.github/workflows/deploy.yml) workflow, which installs, lints, typechecks,
builds and publishes the site to https://atxpoolandpatio.com, usually within about a minute.

- Pull requests run the same install, lint, typecheck and build as a check, without deploying. `main` is protected: changes go in through a pull request, and it can only be merged once that `build` check passes.
- Watch progress, or re-run a deploy, in the repository's **Actions** tab ("Run workflow" deploys `main` on demand).
- The build output (`dist/`) is not committed; it's built fresh by the workflow.
- The custom domain is set in repo **Settings → Pages** (and kept in `public/CNAME`).

To run the same checks locally before opening a pull request:

```sh
npm run lint
npx tsc --noEmit -p tsconfig.app.json
npm run build
npm run preview
```
