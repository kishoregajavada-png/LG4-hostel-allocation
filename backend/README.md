# LG 4 – Hostel Room Allocation and Complaints (Backend)

Node.js, Express, and MongoDB (Mongoose) REST API for managing hostel blocks, rooms, resident allocations (including streamed CSV bulk imports), and maintenance complaints with role-based access control and non-blocking file logging.

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure MongoDB Atlas & Environment Variables

Open `backend/.env` (created from `.env.example`) and replace `MONGO_URI` with your MongoDB Atlas connection string:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/lg4_hostel?retryWrites=true&w=majority
JWT_SECRET=super_secret_jwt_key_lg4_2026
CLIENT_URL=http://localhost:5173
```

**Steps to get your Atlas `MONGO_URI`:**
1. Sign in to [MongoDB Atlas](https://www.mongodb.com/atlas) and open your cluster.
2. Click **Connect** → **Drivers** → copy the Node.js connection string.
3. Replace `<password>` with your database user's password and append a database name (e.g., `/lg4_hostel`) before `?retryWrites=true&w=majority`.
4. Ensure your IP (or `0.0.0.0/0` for development) is added under **Network Access**.

### 3. Start the Server

- **Development (auto-restart with nodemon):**
  ```bash
  npm run dev
  ```
- **Production:**
  ```bash
  npm start
  ```

When connected to MongoDB, the console prints:
```text
Server running on port 5000
```

---

## Postman Testing Guide

Base URL: `http://localhost:5000`

For protected endpoints, add Header:
- `Authorization: Bearer <token>`

### Health Check
- **GET** `/api/health` (Public)
  - Response: `{ "status": "ok", "database": "connected", "timestamp": "..." }`

### Authentication
1. **POST** `/api/auth/register` (Public)
   ```json
   {
     "name": "Dr. Arvind Sharma",
     "email": "warden@lg4hostel.edu",
     "password": "password123",
     "rollNumber": "STF-101",
     "role": "warden"
   }
   ```
2. **POST** `/api/auth/login` (Public)
   ```json
   {
     "email": "warden@lg4hostel.edu",
     "password": "password123"
   }
   ```
   Copy the returned `token` for subsequent requests.
3. **GET** `/api/auth/me` (Protected)

### Blocks & Rooms
4. **POST** `/api/blocks` (Warden only)
   ```json
   {
     "name": "Block A",
     "description": "Main Undergraduate Wing"
   }
   ```
5. **POST** `/api/rooms` (Warden only)
   ```json
   {
     "block": "Block A",
     "roomNumber": "A-101",
     "type": "Double Non-AC",
     "capacity": 2
   }
   ```
6. **GET** `/api/rooms?block=Block%20A&status=Available&search=A-10` (Protected)

### Allocations
7. **POST** `/api/allocations` (Warden only)
   ```json
   {
     "residentId": "<RESIDENT_OBJECT_ID>",
     "roomId": "<ROOM_OBJECT_ID>",
     "note": "Initial allocation"
   }
   ```
8. **GET** `/api/allocations` (Warden only)
9. **GET** `/api/allocations/my-allocation` (Protected)
10. **POST** `/api/allocations/preferences` (Protected)
    ```json
    {
      "roomPreference": "Single AC",
      "preferredBlock": "Block C",
      "notes": "Quiet floor preferred"
    }
    ```
11. **DELETE** `/api/allocations/:id` (Warden only)
12. **POST** `/api/allocations/import-csv` (Warden only)
    - Body type: `form-data`
    - Key: `file` (type: File) → select a `.csv` with headers `name,email,rollNumber,roomPreference`

### Complaints
13. **POST** `/api/complaints` (Protected)
    ```json
    {
      "title": "Ceiling fan not working",
      "description": "Fan in A-101 stops after 5 minutes.",
      "block": "Block A",
      "roomNumber": "A-101",
      "category": "Electrical",
      "priority": "High"
    }
    ```
14. **GET** `/api/complaints?search=fan&block=Block%20A&category=Electrical&status=Open&sortBy=priority` (Protected)
15. **GET** `/api/complaints/:id` (Protected)
16. **PATCH** `/api/complaints/:id/status` (Warden or Maintenance Staff)
    ```json
    {
      "status": "In Progress",
      "remark": "Electrician assigned for inspection"
    }
    ```
17. **GET** `/api/complaints/:id/updates` (Protected)

---

## Deploying to Render

1. Push the repository to GitHub/GitLab.
2. In Render, create a new **Web Service** and connect the repository.
3. Set **Root Directory** to `backend`.
4. Configure build & start commands:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Add the Environment Variables from `.env.example`:
   - `PORT` = `5000` (or leave Render's default)
   - `MONGO_URI` = your MongoDB Atlas connection string
   - `JWT_SECRET` = strong random secret key
   - `CLIENT_URL` = your deployed Vercel frontend URL (e.g. `https://your-app.vercel.app`)
6. Click **Create Web Service** and verify `/api/health` returns `status: "ok"`.
