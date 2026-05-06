# Team Task Manager — Backend API

A REST API for a collaborative task management platform with role-based access control, JWT authentication with refresh token rotation, project and team management, and task tracking with dashboard aggregations.

## Tech Stack

- Node.js with Express 5
- MongoDB with Mongoose
- JSON Web Tokens (access + refresh)
- bcrypt for password hashing
- express-validator for input validation
- cookie-parser for httpOnly refresh token cookies
- express-rate-limit for brute-force protection

## Project Structure

```
Server/
  server.js                    Entry point. Mounts middleware and all route groups.
  .env                         Environment variables. Never commit this file.
  src/
    config/
      db.js                    Mongoose connection with timeout config.
    models/
      User.js                  name, email, password (bcrypt), role, refreshToken
      Project.js               name, description, owner ref, members[] ref
      Task.js                  title, description, project ref, assignee ref, createdBy ref, status, priority, dueDate
    middlewares/
      protect.js               Verifies access token, loads user from DB, attaches full user doc to req.user
      isAdmin.js               Returns 403 if req.user.role is not Admin
      validate.js              Collects express-validator errors, returns 422 with field list if any fail
      rateLimiter.js           Global 1000 req/15min limiter, auth-specific 100 req/15min limiter
      errorHandler.js          Central error handler. Handles ApiError, Mongoose errors, JWT errors.
      verify.js                Not used. Kept for reference only.
    controllers/
      auth.controller.js       register, login, refreshToken, logout, getMe
      project.controller.js    createProject, getProjects, getProjectById, updateProject, deleteProject, addMember, removeMember
      task.controller.js       createTask, getTasks, getMyTasks, getTaskById, updateTask, deleteTask
      dashboard.controller.js  getDashboard - runs parallel aggregations
      user.controller.js       getAllUsers, getUserById, updateUserRole, deleteUser
    routes/
      auth.route.js
      project.route.js
      tasks.route.js
      users.route.js
      routes.dashboard.js
    validators/
      authValidate.js          signupRules, loginRules
      projectValidator.js      createProjectRules, updateProjectRules, addMemberRules
      taskValidator.js         createTaskRules, updateTaskRules
    utils/
      ApiError.js              Custom error class with statusCode property
```

## Environment Variables

Create a `.env` file inside the `Server/` directory.

```
MONGO_URI=your_mongodb_connection_string/database-name
PORT=6000
JWT_ACCESS_SECRET=minimum_32_character_random_string
JWT_REFRESH_SECRET=different_minimum_32_character_random_string
NODE_ENV=development
```

For production also set:

```
CLIENT_URL=https://your-frontend-domain.com
```

Multiple frontend origins can be separated by commas.

## Running the Server

Development:

```bash
cd Server
npm install
npm run dev
```

Production:

```bash
npm start
```

In production, set `NODE_ENV=production` and `CLIENT_URL` in your host environment. CORS will restrict to those origins. Cookies will be set with `secure: true` and `sameSite: none`.

## Authentication

Every protected route requires `Authorization: Bearer <accessToken>` in the request header.

Access tokens expire in 15 minutes. Refresh tokens expire in 7 days and are stored in an httpOnly cookie plus persisted in MongoDB for validation. On each refresh call the old token is invalidated and a new pair is issued (token rotation). Logging out clears both the cookie and the DB record.

## Role-Based Access Control

| Action | Admin | Member |
|---|---|---|
| Create project | Yes | No |
| Delete project | Yes | No |
| Add or remove project members | Yes | No |
| Create task | Yes | No |
| Edit any task field | Yes | No |
| Update own task status | Yes | Yes |
| View own projects | Yes | Yes |
| View own tasks | Yes | Yes |
| Access team management | Yes | No |

On `PATCH /api/tasks/:id`, Members can only send `status`. All other fields are silently ignored. Admins can update any field.

## API Reference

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
| GET | / | Auth | List all projects the user belongs to |
| GET | /:id | Auth, member | Project detail with populated members |
| PATCH | /:id | Admin | Update name or description |
| DELETE | /:id | Admin | Delete project and all its tasks |
| POST | /:id/members | Admin | Add a user to the project |
| DELETE | /:id/members/:userId | Admin | Remove a user from the project |

### Tasks — `/api/tasks`

| Method | Route | Access | Description |
|---|---|---|---|
| POST | / | Admin | Create task. Assignee must be a project member. |
| GET | /?projectId= | Auth, member | All tasks for a project |
| GET | /my | Auth | All tasks assigned to the logged-in user |
| GET | /:id | Auth, member | Single task detail |
| PATCH | /:id | Auth, member | Admin updates any field. Member updates status only. |
| DELETE | /:id | Admin | Delete task |

Optional query params on `GET /api/tasks`: `status`, `priority`, `assignee`.

### Users — `/api/users`

| Method | Route | Access | Description |
|---|---|---|---|
| GET | / | Admin | All users |
| GET | /:id | Admin | Single user |
| PATCH | /:id/role | Admin | Promote or demote user |
| DELETE | /:id | Admin | Delete user |

### Dashboard — `/api/dashboard`

| Method | Route | Access | Description |
|---|---|---|---|
| GET | / | Auth | Aggregated stats for the logged-in user |

Response includes: project count, total assigned tasks, overdue count, status breakdown per project, priority breakdown, and 5 most recently updated tasks.

## Error Format

All errors return:

```json
{
  "success": false,
  "message": "Description of what went wrong"
}
```

Validation errors (422) also include:

```json
{
  "errors": [
    { "field": "email", "message": "Invalid email format" }
  ]
}
```

## Security Notes

- Passwords use bcrypt with 10 salt rounds.
- Refresh token rotation means a stolen token is invalidated on the next legitimate refresh.
- Production cookies are HTTPS-only and cross-domain safe.
- Rate limiting protects auth routes from brute force.
- The `error.message` field is included in 500 responses during development. Strip it from error responses before going to production if you do not want internals exposed.
