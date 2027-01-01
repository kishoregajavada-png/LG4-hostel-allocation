# LG 4 – Hostel Room Allocation and Complaints (Frontend)

Modern React + Ant Design frontend for managing hostel blocks, rooms, student room allocations (including streamed CSV bulk allocation), and maintenance complaints.

## Tech Stack

- **React 18** + **Vite**
- **Ant Design (`antd`)** + **`@ant-design/icons`**
- **Axios** for REST API integration
- **React Router (`react-router-dom`)** for protected & role-based routing

## Getting Started

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Environment variables:

- `VITE_API_URL`: Backend REST API base URL (default: `http://localhost:5000`)
- `VITE_USE_MOCK`: Set to `true` to preview the complete application with realistic in-memory mock data before connecting the backend (default: `false`)

### 3. Run Development Server

```bash
npm run dev
```

Open the local URL printed by Vite (by default `http://localhost:5173`).

### 4. Production Build

```bash
npm run build
```

The compiled static assets are output to `frontend/dist/`. You can preview the production build locally with:

```bash
npm run preview
```

## Deploying to Vercel

1. Push the repository to GitHub/GitLab/Bitbucket.
2. In Vercel, create a new project and set the **Root Directory** to `frontend`.
3. Vercel automatically detects Vite (`npm run build`, output directory `dist`).
4. Add environment variables in Vercel Project Settings:
   - `VITE_API_URL` = your deployed Node/Express backend URL
   - `VITE_USE_MOCK` = `false`
5. `vercel.json` is already configured to rewrite all routes to `/index.html` for client-side routing.

## User Roles

- **Resident (`resident`)**: View overview, browse rooms (read-only), view personal room allocation (or submit room preference if unallocated), raise and track complaints.
- **Warden (`warden`)**: Full access — create blocks and rooms, allocate/vacate rooms, run bulk CSV room allocation, raise complaints, and update complaint statuses.
- **Maintenance Staff (`maintenance_staff`)**: View overview, view rooms (read-only), and update complaint statuses with remarks.
