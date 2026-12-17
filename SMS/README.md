# Project 1: Userspace

The project is split into two parts:

- `Backend/` contains the Express API and persistent user data.
- `Frontend/` contains the browser UI (`index.html` and `login.js`).

## Start the backend

```powershell
cd Backend
npm install
npm start
```

The API runs at `http://localhost:4000`. Demo login: `admin@example.com` / `admin123`.
Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` environment variables to override the demo credentials.

## Start the frontend

Open `Frontend/index.html` with VS Code Live Server (or another static file server), then sign in. The frontend sends requests to the backend at `http://localhost:4000/api`.

User edits are saved in `Backend/userData.json`.