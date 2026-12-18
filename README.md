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

This project is built with .

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

This project is hosted on GitHub Pages. To deploy the project, run the following commands:

```sh
npm run predeploy
npm run deploy
```