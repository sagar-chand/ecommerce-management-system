# React + Vite

## Deployment

### Render backend

1. Import the repository and select [render.yaml](./render.yaml) as the Blueprint.
2. Set `MONGO_URI` to the production MongoDB Atlas connection string.
3. Set `CORS_ORIGIN` to the deployed Vercel frontend URL. Multiple origins can be comma-separated.
4. Deploy the `ecommerce-management-api` web service.

Render should use:

- Root directory: `server`
- Build: `npm install`
- Start: `npm start`
- Health check: `/api/health`

### Vercel frontend

1. Import the repository in Vercel.
2. Set the project root directory to `client`.
3. Set `VITE_API_URL` to `https://<render-service>.onrender.com/api`.
4. Deploy. [client/vercel.json](./client/vercel.json) provides the SPA route rewrite.

Never commit `.env` or secret values.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
