# Shubham Upgrade — Dynamic Link-in-Bio Platform (MERN + TypeScript)

A fast, mobile-first, **Linktree-style** dynamic Link-in-Bio website with a secure **7-module Admin Dashboard** built with **MongoDB Atlas** (including **GridFSBucket** image storage), **Express.js**, **React + Vite**, **Node.js**, and **TypeScript**.

---

## Architecture Overview

```text
shubhamupgrade/
├── client/                 # React 19 + Vite + TypeScript + Tailwind CSS v4 frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── admin/      # AdminShell + Drag-and-Drop GridFS ImageUploader with cropper
│   │   │   ├── public/     # LinkInBioCanvas (live landing page & mobile preview)
│   │   │   ├── shared/     # DynamicIcon, SmartImage, LogoMark, ErrorBoundary
│   │   │   └── ui/         # Button, Badge, Card, Input, Dialog, Skeleton, Toast
│   │   ├── constants/      # 12 social platform presets & default white-orange appearance
│   │   ├── contexts/       # AuthContext (session state)
│   │   ├── hooks/          # useDocumentMeta (dynamic title, description, favicon)
│   │   ├── pages/
│   │   │   ├── public/     # HomePage (/) & NotFoundPage (*)
│   │   │   └── admin/      # Login, Dashboard, Manage Links, Profile, Social Links, Appearance, Account
│   │   ├── routes/         # AppRoutes & ProtectedAdminRoute
│   │   └── services/       # Axios API client + publicService & adminService
│   └── vite.config.ts      # Dev proxy (/api -> http://localhost:5000)
├── server/                 # Node.js + Express + TypeScript + Mongoose backend
│   ├── scripts/            # seed-admin.ts & seed-sample.ts
│   ├── src/
│   │   ├── config/         # Environment validation & IPv4-friendly MongoDB connection
│   │   ├── constants/      # Default profile, appearance, and social platform catalog
│   │   ├── controllers/    # Auth, public, and admin CRUD + GridFS upload/serve handlers
│   │   ├── middleware/     # JWT HttpOnly auth, NoSQL sanitization, rate limiters, errors
│   │   ├── models/         # Admin, ActivityLog, Profile, Link, SocialLink, Appearance
│   │   ├── routes/         # /api/auth/*, /api/admin/*, /api/*
│   │   ├── services/       # Non-destructive migration, landing bootstrap, GridFS image storage
│   │   └── validators/     # Zod schemas for links, profile, social links, appearance, auth
│   └── tests/              # Vitest unit, validator, service & API route tests
└── package.json            # Root scripts running client & server together
```

---

## Routes

### Public
- `/` — Single dynamic Link-in-Bio landing page (profile, cover banner, brand logo, bio, social icons, WhatsApp CTA, share button, published links, footer)
- `*` — Branded 404 page

### Admin
- `/admin/login` — Secure administrator sign-in
- `/admin/dashboard` — Live link counts, recent activity, `View Live Website`, `Quick Add Link`
- `/admin/links` — Add, edit, duplicate, show/hide, pin, feature, copy, delete, thumbnail upload, and drag-and-drop reordering
- `/admin/profile` — Profile photo, brand logo, cover banner, favicon, bio, tagline, email, footer & metadata with live mobile preview
- `/admin/social-links` — Unlimited social links (12 platforms + custom icon upload, reorder, toggle)
- `/admin/appearance` — Colors, background image, font, border radius, image size, section visibility, link layouts (`list`, `thumbnail`, `minimal`), live mobile preview & Reset to Default
- `/admin/account` — Update display name, email, and password

---

## Local Setup & Commands

```bash
# 1. Install dependencies
npm install
npm run setup

# 2. Seed initial administrator (reads server/.env)
npm run seed:admin

# 3. Optional sample links & social links
npm run seed:sample

# 4. Run full stack (Express API :5000 + React Vite :5173)
npm run dev
```

Verification scripts:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

---

## API Reference

### Public
- `GET /api/health` — API & MongoDB health check
- `GET /api/landing` — Aggregated profile, active links, active social links, and appearance
- `GET /api/profile` — Public profile & website metadata
- `GET /api/links` — Active links sorted by pinned & display order
- `GET /api/social-links` — Active social links sorted by display order
- `GET /api/appearance` — Active theme & layout settings
- `GET /api/images/:id` — Public MongoDB GridFS image streaming with `ETag` and `Cache-Control` headers

### Auth & Protected Admin (`/api/admin/*`)
- `GET /api/auth/session`, `POST /api/auth/admin/login`, `POST /api/auth/logout`
- `GET /api/admin/dashboard`
- `GET|POST /api/admin/links`, `PATCH /api/admin/links/reorder`, `PATCH|DELETE /api/admin/links/:id`, `POST /api/admin/links/:id/duplicate`
- `GET|PUT /api/admin/profile`
- `GET|POST /api/admin/social-links`, `PATCH /api/admin/social-links/reorder`, `PATCH|DELETE /api/admin/social-links/:id`
- `GET|PUT /api/admin/appearance`, `POST /api/admin/appearance/reset`
- `GET|PUT /api/admin/account`
- `POST /api/admin/uploads` — Authenticated multipart upload (`JPEG`, `PNG`, `WebP` up to 5 MB) stored in MongoDB GridFSBucket
- `DELETE /api/admin/uploads/:id` — Reference-checked GridFS image deletion (skips deletion if referenced by another record)

---

## Production Deployment (Vercel + Render)

### Frontend (`client/`) on Vercel (`https://shubhamupgrade.vercel.app`)
1. Root Directory: `client`
2. Build Command: `npm install && npm run build`
3. Output Directory: `dist`
4. `client/vercel.json` proxies `/api/:path*` to `https://shubhamupgrade.onrender.com/api/:path*` before falling back to `/index.html` for React Router SPA routes.
5. Environment Variables (also committed in `client/.env.production`):
   - `VITE_APP_NAME=Shubham Upgrade`
   - `VITE_APP_URL=https://shubhamupgrade.vercel.app`
   - `VITE_API_BASE_URL=/api`

### Backend (`server/`) on Render (`https://shubhamupgrade.onrender.com`)
1. Root Directory: `server`
2. Build Command: `npm install && npm run build`
3. Start Command: `npm start` (`node dist/server.js`, listens on `0.0.0.0:$PORT`)
4. Health Check Path: `/api/health`
5. Required Environment Variables:
   - `NODE_ENV=production`
   - `CLIENT_URL=https://shubhamupgrade.vercel.app`
   - `PUBLIC_SITE_URL=https://shubhamupgrade.vercel.app`
   - `MONGODB_URI=<your MongoDB Atlas URI>`
   - `AUTH_SECRET=<strong random 32+ char secret>`
