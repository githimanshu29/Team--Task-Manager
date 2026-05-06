# Team Task Manager — Full Stack Application

A collaborative task management platform built with the MERN stack (MongoDB, Express, React, Node.js). This application features a "Global Workspace" environment, allowing teams to seamlessly share projects and tasks in real-time, utilizing Role-Based Access Control (RBAC), JWT authentication with refresh token rotation, and RTK Query short-polling for instant UI updates.

## Tech Stack

### Backend (Node.js & Express)
- **Node.js with Express 5**: RESTful API handling.
- **MongoDB with Mongoose**: Relational data modeling with advanced aggregation pipelines.
- **JSON Web Tokens**: Secure authentication utilizing access tokens and httpOnly refresh cookies.
- **bcryptjs**: Password hashing and security.
- **express-validator**: Middleware for strict input validation.
- **express-rate-limit**: Brute-force and DDOS protection.

### Frontend (React & Vite)
- **React 18 & Vite**: Lightning-fast frontend tooling and rendering.
- **Redux Toolkit (RTK) & RTK Query**: Advanced global state management, automated data fetching, caching, and background short-polling for real-time reactivity.
- **Tailwind CSS**: Utility-first CSS framework for a responsive, modern, and clean UI.
- **React Hook Form**: Performant and flexible form state management.
- **React Router DOM**: Client-side routing with nested layouts and protected guards.

---

## Project Architecture & Data Flow

This application uses a **Global Workspace Model**.
- All authenticated users (Admins and Members) have read-access to all projects and tasks globally within the company. 
- Real-time updates are achieved via **RTK Query Short-Polling**. The frontend silently checks for new data every 3 seconds, instantly rendering any changes made by other team members without requiring page reloads or a WebSocket server.
- **Cache Integrity:** Upon user logout, the Redux store aggressively purges its cache (`resetApiState()`) to prevent data leakage between different sessions on the same browser.

---

## Environment Variables

Create a `.env` file inside the `Server/` directory.

```env
MONGO_URI=your_mongodb_connection_string/database-name
PORT=6000
JWT_ACCESS_SECRET=minimum_32_character_random_string
JWT_REFRESH_SECRET=different_minimum_32_character_random_string
NODE_ENV=development
```

For production deployments, also set:

```env
CLIENT_URL=https://your-frontend-domain.com
```

---

## Running the Project

### Development Mode

You will need two terminal windows to run the frontend and backend simultaneously.

**Terminal 1 (Backend):**
```bash
cd Server
npm install
npm run dev
```

**Terminal 2 (Frontend):**
```bash
cd Frontend
npm install
npm run dev
```

### Production / Deployment Mode

In a unified deployment (like Render or Heroku), the Node.js backend serves the compiled React frontend.

1. Set `NODE_ENV=production` and `CLIENT_URL` in your host environment. 
2. Build the frontend: `cd Frontend && npm run build`
3. Start the server: `cd Server && npm start`

---

## Role-Based Access Control (RBAC)

The application enforces strict security based on user roles (`Admin` or `Member`). While Members can *view* all global data, the API rejects unauthorized mutations.

| Action | Admin | Member |
|---|---|---|
| View all global projects and tasks | Yes | Yes |
| Update own assigned task status | Yes | Yes |
| Create new projects | Yes | No |
| Delete projects | Yes | No |
| Manage project team members | Yes | No |
| Create tasks | Yes | No |
| Edit *any* task field (Title, Date, Assignee) | Yes | No |
| Access Team Management Dashboard | Yes | No |
| Create new Users directly from UI | Yes | No |
| Delete/Promote Users | Yes | No |

*Note: On `PATCH /api/tasks/:id`, Members can only send `status` updates. All other fields in the payload are silently stripped by the controller. Admins can update any field.*

---

## Backend API Reference

### Auth — `/api/auth`

| Method | Route | Access | Description |
|---|---|---|---|
| POST | /register | Public | Create account, returns access token + sets refresh cookie |
| POST | /login | Public | Login, returns access token + sets refresh cookie |
| POST | /refresh-token | Public | Rotate refresh token, returns new access token |
| POST | /logout | Auth | Invalidates refresh token, clears cookie |
| GET | /me | Auth | Returns current user profile |

### Projects — `/api/projects`

| Method | Route | Access | Description |
|---|---|---|---|
| POST | / | Admin | Create project. Owner is auto-added as member. |
| GET | / | Auth | List all projects globally |
| GET | /:id | Auth | Project detail with populated members |
| PATCH | /:id | Admin | Update name or description |
| DELETE | /:id | Admin | Delete project and cascade delete all its tasks |
| POST | /:id/members | Admin | Add a user to the project's member list |
| DELETE | /:id/members/:userId | Admin | Remove a user from the project |

### Tasks — `/api/tasks`

| Method | Route | Access | Description |
|---|---|---|---|
| POST | / | Admin | Create task. |
| GET | /?projectId= | Auth | All tasks for a specific project |
| GET | /my | Auth | All tasks globally (powers "All Tasks" view) |
| GET | /:id | Auth | Single task detail |
| PATCH | /:id | Auth | Admin updates any field. Member updates status only. |
| DELETE | /:id | Admin | Delete task |

### Users — `/api/users`

| Method | Route | Access | Description |
|---|---|---|---|
| POST | / | Admin | Manually register a new team member |
| GET | / | Admin | List all registered users |
| GET | /:id | Admin | Fetch single user |
| PATCH | /:id/role | Admin | Promote to Admin or demote to Member |
| DELETE | /:id | Admin | Permanently delete user |

### Dashboard — `/api/dashboard`

| Method | Route | Access | Description |
|---|---|---|---|
| GET | / | Auth | Aggregated stats (Task counts, Status/Priority breakdowns) |

*Response leverages MongoDB `Promise.all` aggregation pipelines for ultra-fast load times.*

---

## Security Notes

- **Password Storage**: Passwords are hashed utilizing `bcryptjs` with 10 salt rounds.
- **Token Rotation**: The refresh token rotation mechanism ensures a stolen token is invalidated on the next legitimate refresh.
- **Cookies**: Production cookies are strictly `HTTPS-only` and cross-domain safe (`sameSite: none`).
- **Data Pruning**: Passwords are automatically pruned from all database queries via Mongoose `.select('-password')`.
