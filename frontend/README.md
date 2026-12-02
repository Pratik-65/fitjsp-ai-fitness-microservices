# FitJSP Frontend

React 19 + Vite + Redux Toolkit + Material UI client for FitJSP.
Authenticates with Keycloak (Authorization Code + PKCE) and talks to the API Gateway at `http://localhost:8080/api`.

```bash
npm install
npm run dev     # http://localhost:5173
```

Keycloak settings live in `src/authConfig.js`. See the root README for the full setup.
