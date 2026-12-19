# Mini Social Post App (MERN)

React (Vite) + Express + MongoDB. Dark, TaskPlanet-style social feed. Two collections only: `users` and `posts` (likes and comments are embedded in posts).

## Features
- Signup / login with email and password (bcrypt + JWT)
- Create posts with text, image, or both (either one is enough)
- Public paginated feed with filters: All Post, Most Liked, Most Commented
- Like (toggle) and comment, updated instantly in the UI; usernames of likers and commenters are saved

## Run locally
```bash
# backend
cd backend && cp .env.example .env   # fill in MONGO_URI and JWT_SECRET
npm install && npm run dev

# frontend (new terminal)
cd frontend && cp .env.example .env
npm install && npm run dev
```

## Deploy
1. **MongoDB Atlas**: create a free cluster, add a database user, allow network access (0.0.0.0/0), copy the connection string.
2. **Render** (Web Service, root directory `backend`): build `npm install`, start `npm start`. Env vars: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel URL, no trailing slash).
3. **Vercel/Netlify** (root directory `frontend`): build `npm run build`, output `dist`. Env var: `VITE_API_URL=https://<your-render-app>.onrender.com/api`.

## API
| Method | Route | Auth |
|---|---|---|
| POST | /api/auth/signup, /api/auth/login | no |
| GET | /api/posts?page=1&limit=10&sort=new\|liked\|commented | no |
| POST | /api/posts | yes |
| POST | /api/posts/:id/like | yes |
| POST | /api/posts/:id/comments | yes |

Images are compressed in the browser and stored as base64 strings in the post document, which suits a demo because Render's disk is not persistent.
