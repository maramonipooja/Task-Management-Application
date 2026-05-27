# ⚡ Taskly - Full-Stack Task Management Web Application

Taskly is a premium, real-time, and responsive full-stack Task Management application built using **React, Tailwind CSS, Node.js, Express, MongoDB**, and **Socket.IO**. It features beautiful typography (Outfit & Inter), glassmorphism, responsive drawers, visual statistics cards, interactive drag-and-drop Kanban boards, monthly calendar grids, and dynamic dark mode toggling.

---

## 🚀 Key Features

*   **Secure Authentication**: JWT-based authorization, bcrypt password hashing, and token-backed route guards.
*   **Real-time Synchronization**: Interactive multi-tab updates using WebSockets (`Socket.IO`), syncing creation, updates, and deletion instantly across devices.
*   **Summary Statistics Cards**: Visual gradient cards summarizing total, pending, completed, and high-priority workloads.
*   **Multiple Workspaces (Tabs)**:
    *   *Dashboard*: Filter by completion state, priority dropdowns, keyword title search, and sorted lists.
    *   *Kanban Board*: Native HTML5 Drag-and-Drop board to shift tasks between Pending and Completed.
    *   *Calendar View*: Responsive interactive monthly calendar rendering tasks on their deadline days.
*   **Dual Themes (Light/Dark)**: Premium dark mode styling synced with system preferences and local states.

---

## 📂 Folder Structure

```text
Task Management Application/
├── backend/
│   ├── config/            # DB Connections
│   │   └── db.js
│   ├── controllers/       # Business Logic Handlers
│   │   ├── authController.js
│   │   └── taskController.js
│   ├── middleware/        # JWT & Error Guards
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/            # Database Schemas
│   │   ├── Task.js
│   │   └── User.js
│   ├── routes/            # Router endpoints
│   │   ├── authRoutes.js
│   │   └── taskRoutes.js
│   ├── .env               # Secrets configuration
│   ├── package.json
│   └── server.js          # Entrypoint Runner
│
├── frontend/
│   ├── src/
│   │   ├── components/    # Reusable UI elements
│   │   │   ├── FilterBar.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── TaskCard.jsx
│   │   │   └── TaskForm.jsx
│   │   ├── contexts/      # Shared State Providers
│   │   │   ├── AuthContext.jsx
│   │   │   └── ThemeContext.jsx
│   │   ├── pages/         # Page Views
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── NotFoundPage.jsx
│   │   │   └── RegisterPage.jsx
│   │   ├── services/      # Axios API clients
│   │   │   ├── api.js
│   │   │   ├── authService.js
│   │   │   └── taskService.js
│   │   ├── App.jsx        # Root shell
│   │   ├── index.css      # Core styles
│   │   └── main.jsx       # Mounting point
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js # Custom layouts
│   └── vite.config.js     # Dev-proxies
└── README.md
```

---

## 🛠️ Local Setup Instructions

### 1. Prerequisites
Ensure you have the following installed on your machine:
*   [Node.js](https://nodejs.org/) (v16 or higher)
*   [MongoDB Community Server](https://www.mongodb.com/try/download/community) running locally

### 2. Backend Setup
1. Open a terminal and navigate to the `backend` folder:
    ```bash
    cd backend
    ```
2. Install dependencies:
    ```bash
    npm install
    ```
3. Configure Environment variables. Create or open the `.env` file:
    ```env
    PORT=5000
    MONGO_URI=mongodb://127.0.0.1:27017/taskmanager
    JWT_SECRET=your_super_secret_jwt_key_here
    ```
4. Start the server (Dev mode with live reloading):
    ```bash
    npm run dev
    ```
    *(The backend will start running on `http://localhost:5000`)*

### 3. Frontend Setup
1. Open a new terminal and navigate to the `frontend` folder:
    ```bash
    cd ../frontend
    ```
2. Install dependencies:
    ```bash
    npm install
    ```
3. Start the Vite React development server:
    ```bash
    npm run dev
    ```
    *(The frontend will start running on `http://localhost:3000` with the proxy preconfigured)*

---

## 📡 API Endpoints Documentation

### Authentication (`/api/auth`)
*   `POST /api/auth/register` - Registers a new user. Body: `{ name, email, password }`
*   `POST /api/auth/login` - Authenticates a user. Body: `{ email, password }`

### Tasks CRUD (`/api/tasks`)
*   `GET /api/tasks` - Fetches all tasks of the logged-in user. Queries: `?search=keyword&status=pending&priority=high&sortBy=deadline`
*   `POST /api/tasks` - Creates a new task. Body: `{ title, description, priority, deadline }`
*   `PUT /api/tasks/:id` - Updates task fields. Body: `{ title, description, status, priority, deadline }`
*   `DELETE /api/tasks/:id` - Removes the task permanently.

---

## ☁️ Deployment Guide

### Part 1: Deploying the Backend on Render
1.  **Prepare Repository**: Commit your code to a Git repository (GitHub/GitLab).
2.  **Create MongoDB Database**:
    *   Sign up at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
    *   Create a **Shared Free Cluster**.
    *   Under Network Access, allow access from `0.0.0.0/0` (anywhere).
    *   Create a database user and copy the connection string. Replace `<password>` with your user's password.
3.  **Deploy Web Service**:
    *   Login to [Render](https://render.com/).
    *   Click **New +** and select **Web Service**.
    *   Connect your GitHub repository.
    *   Configure settings:
        *   **Name**: `taskly-api`
        *   **Root Directory**: `backend` (Critical: point to backend!)
        *   **Runtime**: `Node`
        *   **Build Command**: `npm install`
        *   **Start Command**: `node server.js`
    *   Add Environment Variables in the "Environment" tab:
        *   `MONGO_URI` = `mongodb+srv://...` (your Atlas string)
        *   `JWT_SECRET` = `some_long_random_jwt_secret_key`
        *   `NODE_ENV` = `production`
    *   Click **Deploy Web Service**.

### Part 2: Deploying the Frontend on Vercel
1.  **Adjust API Base URL**:
    *   Open `frontend/src/services/api.js`.
    *   Instead of using the local `/api` relative URL (which proxy manages locally), update the Axios `baseURL` for production to point to your deployed Render URL (e.g. `https://taskly-api.onrender.com/api`).
    *   *Tip: You can use environmental variables so Vercel handles it dynamically:*
        ```javascript
        const api = axios.create({
          baseURL: import.meta.env.VITE_API_URL || '/api',
        });
        ```
2.  **Deploy on Vercel**:
    *   Login to [Vercel](https://vercel.com/).
    *   Click **Add New...** -> **Project**.
    *   Import your GitHub repository.
    *   Configure Settings:
        *   **Framework Preset**: `Vite`
        *   **Root Directory**: `frontend` (Critical: point to frontend!)
        *   **Build Command**: `npm run build`
        *   **Output Directory**: `dist`
    *   Add Environment Variables in Vercel settings:
        *   `VITE_API_URL` = `https://your-backend-render-url.onrender.com/api`
    *   Click **Deploy**.
3.  **Vercel Routing Fallback**:
    If using absolute paths on reloads, create a `vercel.json` file inside `frontend/` to rewrite all URLs to `index.html` (since React is an SPA):
    ```json
    {
      "rewrites": [
        { "source": "/(.*)", "destination": "/index.html" }
      ]
    }
    ```
