# Backend Simulation — Step by Step With Real Data

This document walks through every major flow in the backend using real example data.
It shows exactly which file handles each step, what happens inside every function,
and what goes into MongoDB and what comes back out.

---

## Scenario Setup

We have two users:

- Arjun (Admin) registers first and creates a project
- Priya (Member) registers, gets added to the project, and works on a task

---

## Flow 1 — Arjun Registers

### Request

```
POST http://localhost:6000/api/auth/register
Content-Type: application/json

{
  "name": "Arjun Sharma",
  "email": "arjun@example.com",
  "password": "secret123",
  "role": "Admin"
}
```

### Step by step

**server.js** receives the HTTP request on port 6000.
Express matches `POST /api/auth` and forwards to `auth.route.js`.

**rateLimiter.js — authLimiter**
Checks the IP's request count against 100 per 15 minutes. Passes through.

**authValidate.js — signupRules**
express-validator checks:
- name: not empty, max 50 chars — passes
- email: valid format, normalised to lowercase — `arjun@example.com`
- password: min 6 chars — `secret123` passes
- role: optional, must be Admin or Member — `Admin` passes

**validate.js**
`validationResult(req)` is called. No errors found. Calls `next()`.

**auth.controller.js — register()**

1. Destructures `{ name, email, password, role }` from req.body.
2. `User.findOne({ email: "arjun@example.com" })` — returns null. User does not exist.
3. `User.create({ name, email, password, role })` is called.

**User.js — pre save hook**
Before the document is saved, the hook fires:
- `this.isModified("password")` is true because this is a new document
- `bcrypt.genSalt(10)` generates a salt
- `bcrypt.hash("secret123", salt)` produces something like `$2b$10$K9Lr...`
- `this.password` is replaced with the hash
- Document is saved to MongoDB

MongoDB `users` collection now has:

```json
{
  "_id": "664a1b2c3d4e5f6a7b8c9d0e",
  "name": "Arjun Sharma",
  "email": "arjun@example.com",
  "password": "$2b$10$K9Lr...",
  "role": "Admin",
  "refreshToken": "",
  "createdAt": "2026-05-07T...",
  "updatedAt": "2026-05-07T..."
}
```

4. `generateAccessToken("664a1b2c3d4e5f6a7b8c9d0e")` calls `jwt.sign({ userId: "664a..." }, JWT_ACCESS_SECRET, { expiresIn: "15m" })`. Returns a signed JWT string.
5. `generateRefreshToken("664a1b2c...")` calls `jwt.sign({ userId: "664a..." }, JWT_REFRESH_SECRET, { expiresIn: "7d" })`. Returns a different JWT string.
6. `user.refreshToken = refreshToken` and `user.save()` updates the DB record.
7. `res.cookie("refreshToken", refreshToken, { httpOnly: true, maxAge: 7days, secure: false in dev, sameSite: lax })` sets the cookie on the response.
8. Response is sent:

```json
{
  "success": true,
  "message": "User registered successfully",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "664a1b2c3d4e5f6a7b8c9d0e",
    "name": "Arjun Sharma",
    "email": "arjun@example.com",
    "role": "Admin"
  }
}
```

The browser stores the `accessToken` in memory (Zustand store). The `refreshToken` cookie is stored automatically by the browser.

---

## Flow 2 — Priya Registers

Same flow as above with `role: "Member"`. MongoDB now has two users.

Priya's `_id`: `"664b2c3d4e5f6a7b8c9d0e1f"`

---

## Flow 3 — Arjun Creates a Project

### Request

```
POST http://localhost:6000/api/projects
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "name": "Website Redesign",
  "description": "Full redesign of the company homepage"
}
```

### Step by step

**server.js** matches `/api/projects`, forwards to `project.route.js`.

**project.route.js — router.use(protect)**
Every project route runs `protect` first.

**protect.js**
1. Reads `req.headers.authorization` — finds `Bearer eyJ...`
2. Splits on space, extracts the token string.
3. `jwt.verify(token, process.env.JWT_ACCESS_SECRET)` decodes it. Gets `{ userId: "664a1b2c..." }`.
4. `User.findById("664a1b2c...").select("-password -refreshToken")` fetches Arjun's document from MongoDB.
5. `req.user` is set to the full Mongoose user document.
6. Calls `next()`.

**isAdmin.js**
`req.user.role` is `"Admin"`. Passes. Calls `next()`.

**projectValidator.js — createProjectRules**
- name: "Website Redesign" — not empty, under 100 chars — passes
- description: optional, under 500 chars — passes

**validate.js** — no errors, calls `next()`.

**project.controller.js — createProject()**

1. Destructures `{ name, description }` from req.body.
2. `Project.create({ name, description, owner: req.user._id, members: [req.user._id] })`

MongoDB `projects` collection now has:

```json
{
  "_id": "664c3d4e5f6a7b8c9d0e1f2a",
  "name": "Website Redesign",
  "description": "Full redesign of the company homepage",
  "owner": "664a1b2c3d4e5f6a7b8c9d0e",
  "members": ["664a1b2c3d4e5f6a7b8c9d0e"],
  "createdAt": "2026-05-07T...",
  "updatedAt": "2026-05-07T..."
}
```

3. `project.populate("owner", "name email role")` replaces the owner ObjectId with the actual user object in the response.
4. Response:

```json
{
  "success": true,
  "project": {
    "_id": "664c3d4e5f6a7b8c9d0e1f2a",
    "name": "Website Redesign",
    "description": "Full redesign of the company homepage",
    "owner": {
      "_id": "664a1b2c3d4e5f6a7b8c9d0e",
      "name": "Arjun Sharma",
      "email": "arjun@example.com",
      "role": "Admin"
    },
    "members": ["664a1b2c3d4e5f6a7b8c9d0e"]
  }
}
```

---

## Flow 4 — Arjun Adds Priya to the Project

### Request

```
POST http://localhost:6000/api/projects/664c3d4e5f6a7b8c9d0e1f2a/members
Authorization: Bearer eyJ...
Content-Type: application/json

{
  "userId": "664b2c3d4e5f6a7b8c9d0e1f"
}
```

**project.route.js** matches `POST /:id/members`. Runs `protect`, then `isAdmin`, then `addMemberRules`, then `validate`, then `addMember`.

**project.controller.js — addMember()**

1. `userId = "664b2c3d..."` from req.body.
2. `Project.findById("664c3d...")` — finds the project.
3. `User.findById("664b2c3d...")` — finds Priya. She exists.
4. `project.members.includes("664b2c3d...")` — false. She is not already a member.
5. `project.members.push("664b2c3d...")` adds her.
6. `project.save()` — MongoDB project document now has:

```json
{
  "members": [
    "664a1b2c3d4e5f6a7b8c9d0e",
    "664b2c3d4e5f6a7b8c9d0e1f"
  ]
}
```

7. `project.populate("members", "name email role")` hydrates the array.
8. Response with the populated members array.

---

## Flow 5 — Arjun Creates a Task and Assigns It to Priya

### Request

```
POST http://localhost:6000/api/tasks
Authorization: Bearer eyJ...
Content-Type: application/json

{
  "title": "Redesign the homepage hero section",
  "description": "Use the new brand colors",
  "project": "664c3d4e5f6a7b8c9d0e1f2a",
  "assignee": "664b2c3d4e5f6a7b8c9d0e1f",
  "priority": "High",
  "dueDate": "2026-05-20T00:00:00.000Z"
}
```

**tasks.route.js** matches `POST /`. Runs `protect`, `isAdmin`, `createTaskRules`, `validate`, then `createTask`.

**taskValidator.js — createTaskRules**
- title: not empty, max 200 — passes
- project: valid MongoId — passes
- assignee: valid MongoId — passes
- priority: must be Low, Medium, or High — `High` passes
- dueDate: must be ISO8601 — passes, converted to a Date object

**task.controller.js — createTask()**

1. Destructures all fields from req.body.
2. `assertProjectMember("664c3d...", req.user._id)`:
   - `Project.findById("664c3d...")` — finds the project
   - Checks `project.members.some(m => m.toString() === req.user._id.toString())` — Arjun is in members. Returns the project.
3. `assignee` is set. Fetches the project again and checks if `"664b2c3d..."` is in members. Priya is a member. Passes.
4. `Task.create({...})` — creates the task.

MongoDB `tasks` collection now has:

```json
{
  "_id": "664d4e5f6a7b8c9d0e1f2a3b",
  "title": "Redesign the homepage hero section",
  "description": "Use the new brand colors",
  "project": "664c3d4e5f6a7b8c9d0e1f2a",
  "assignee": "664b2c3d4e5f6a7b8c9d0e1f",
  "createdBy": "664a1b2c3d4e5f6a7b8c9d0e",
  "status": "Todo",
  "priority": "High",
  "dueDate": "2026-05-20T00:00:00.000Z",
  "createdAt": "2026-05-07T...",
  "updatedAt": "2026-05-07T..."
}
```

5. `task.populate([...])` hydrates assignee, createdBy, and project.
6. Response with the full task object.

---

## Flow 6 — Priya Logs In and Updates the Task Status

### Step A — Priya Logs In

```
POST http://localhost:6000/api/auth/login
Content-Type: application/json

{
  "email": "priya@example.com",
  "password": "mypassword"
}
```

**auth.controller.js — login()**

1. `User.findOne({ email: "priya@example.com" })` — finds her document.
2. `user.comparePassword("mypassword")` calls `bcrypt.compare("mypassword", user.password)`. Returns true.
3. Generates access token and refresh token for Priya's `_id`.
4. Saves new refresh token to DB. Sets cookie. Returns access token.

### Step B — Priya Updates the Task Status

```
PATCH http://localhost:6000/api/tasks/664d4e5f6a7b8c9d0e1f2a3b
Authorization: Bearer eyJ...(Priya's token)
Content-Type: application/json

{
  "status": "In Progress",
  "priority": "Low"
}
```

**task.controller.js — updateTask()**

1. `protect` runs. Decodes Priya's token. `decoded.userId = "664b2c3d..."`. Fetches Priya from DB. `req.user = priya`.
2. `Task.findById("664d4e...").populate("project", "members")` — finds the task with its project's members populated.
3. Membership check: `task.project.members.some(m => m.toString() === req.user._id.toString())` — Priya is a member. Passes.
4. `isAdmin = req.user.role === "Admin"` — false. Priya is a Member.
5. `allowedFields = ["status"]` — only status is allowed for Members.
6. Iterates over `allowedFields`. `req.body.status = "In Progress"` — included. `req.body.priority = "Low"` — not in allowedFields, silently ignored.
7. `updates = { status: "In Progress" }`.
8. `Object.keys(updates).length` is 1. Not empty. Continues.
9. `updates.assignee` is undefined. Assignee validation is skipped.
10. `Task.findByIdAndUpdate("664d4e...", { status: "In Progress" }, { new: true, runValidators: true })` — updates the document.

MongoDB task document now has `status: "In Progress"`. The `priority` remains `"High"`.

11. Response with the updated task.

---

## Flow 7 — Priya's Access Token Expires, Frontend Refreshes It

The frontend (Axios interceptor) gets a 401 from any protected request.

```
POST http://localhost:6000/api/auth/refresh-token
(No Authorization header. The httpOnly cookie is sent automatically by the browser.)
```

**auth.controller.js — refreshToken()**

1. `req.cookies.refreshToken` — reads the cookie. Gets the old refresh token string.
2. `jwt.verify(refreshToken, JWT_REFRESH_SECRET)` — decodes it. Gets `{ userId: "664b2c3d..." }`.
3. `User.findById("664b2c3d...")` — fetches Priya.
4. `user.refreshToken !== refreshToken` — compares the DB value to the cookie value. They match. Continues.
5. Generates `newAccessToken` and `newRefreshToken`.
6. `user.refreshToken = newRefreshToken` and `user.save()`. The old refresh token is now invalid.
7. Sets the new refresh token in the cookie.
8. Returns `{ accessToken: newAccessToken }`.

The Zustand store on the frontend updates its `accessToken`. The failed request is retried with the new token.

---

## Flow 8 — Dashboard Load

```
GET http://localhost:6000/api/dashboard
Authorization: Bearer eyJ...(Arjun's token)
```

**dashboard.controller.js — getDashboard()**

1. `protect` runs. `req.user = arjun`.
2. `userId = req.user._id = "664a1b2c..."`.
3. `Project.find({ members: userId }).select("_id name")` — finds all projects Arjun is in. Returns `[{ _id: "664c3d...", name: "Website Redesign" }]`.
4. `projectIds = ["664c3d..."]`.
5. `Promise.all` runs 5 queries simultaneously:
   - `Task.countDocuments({ assignee: "664a1b2c..." })` — returns 0 (no tasks assigned to Arjun)
   - `Task.countDocuments({ assignee: "664a1b2c...", dueDate: { $lt: now }, status: { $ne: "Done" } })` — returns 0
   - `Task.aggregate([ { $match: { project: { $in: ["664c3d..."] } } }, { $group: { _id: "$status", count: { $sum: 1 } } }, { $sort: { _id: 1 } } ])` — groups tasks by status. Returns `[{ _id: "In Progress", count: 1 }]`
   - `Task.aggregate([ { $match: ... }, { $group: { _id: "$priority", count: { $sum: 1 } } } ])` — groups by priority. Returns `[{ _id: "High", count: 1 }]`
   - `Task.find({ assignee: "664a1b2c..." }).sort({ updatedAt: -1 }).limit(5)` — returns empty array
6. Response:

```json
{
  "success": true,
  "data": {
    "summary": {
      "projectCount": 1,
      "myTasksCount": 0,
      "overdueCount": 0
    },
    "statusBreakdown": [
      { "_id": "In Progress", "count": 1 }
    ],
    "priorityBreakdown": [
      { "_id": "High", "count": 1 }
    ],
    "recentTasks": [],
    "projects": [
      { "_id": "664c3d4e5f6a7b8c9d0e1f2a", "name": "Website Redesign" }
    ]
  }
}
```

---

## Flow 9 — Arjun Deletes the Project

```
DELETE http://localhost:6000/api/projects/664c3d4e5f6a7b8c9d0e1f2a
Authorization: Bearer eyJ...(Arjun's token)
```

**project.controller.js — deleteProject()**

1. `protect` and `isAdmin` pass.
2. `Project.findByIdAndDelete("664c3d...")` — removes the project document from MongoDB.
3. `Task.deleteMany({ project: "664c3d..." })` — removes every task that belonged to this project.

MongoDB now has no project and no tasks. Users remain untouched.

---

## Flow 10 — Arjun Promotes Priya to Admin

```
PATCH http://localhost:6000/api/users/664b2c3d4e5f6a7b8c9d0e1f/role
Authorization: Bearer eyJ...(Arjun's token)
Content-Type: application/json

{
  "role": "Admin"
}
```

**user.controller.js — updateUserRole()**

1. `protect` and `isAdmin` pass.
2. `role = "Admin"`. `["Admin", "Member"].includes("Admin")` — true.
3. `req.params.id === req.user._id.toString()` — `"664b2c3d..." !== "664a1b2c..."` — false. Arjun is not changing his own role.
4. `User.findByIdAndUpdate("664b2c3d...", { role: "Admin" }, { new: true }).select("-password")` — updates Priya's document.

MongoDB Priya document now has `role: "Admin"`.

5. Response: `{ success: true, message: "User role updated to Admin", user: { ...priya } }`.

---

## Flow 11 — Arjun Logs Out

```
POST http://localhost:6000/api/auth/logout
Authorization: Bearer eyJ...(Arjun's token)
```

**auth.controller.js — logout()**

1. `protect` runs. `req.user = arjun`.
2. `req.cookies.refreshToken` — reads the cookie. Gets the refresh token string.
3. `User.findOne({ refreshToken: refreshToken })` — finds Arjun.
4. `user.refreshToken = null` and `user.save()`. The DB record no longer holds a valid refresh token.
5. `res.clearCookie("refreshToken", { ... })` — instructs the browser to delete the cookie.
6. Response: `{ success: true, message: "Logged out successfully" }`.

If someone tries to call `/api/auth/refresh-token` with the old cookie after this, step 4 of that flow fails: `user.refreshToken !== refreshToken` because the DB value is now null.

---

## Error Handling — What Happens When Things Go Wrong

Every controller wraps its logic in try/catch and calls `next(err)` on any error.
All thrown `ApiError` instances and Mongoose errors flow to `errorHandler.js`.

Example — Priya tries to create a task (Member role):

```
POST /api/tasks
Authorization: Bearer eyJ...(Priya's token)
```

Flow:
1. `protect` passes.
2. `isAdmin` runs: `req.user.role !== "Admin"` — true. `throw new ApiError(403, "Access denied. Admins only.")`.
3. Express catches the thrown error and passes it to `errorHandler.js`.
4. `err instanceof ApiError` — true.
5. `res.status(403).json({ success: false, message: "Access denied. Admins only." })`.

Example — Request sent with an expired access token:

1. `protect` calls `jwt.verify(token, JWT_ACCESS_SECRET)`.
2. JWT throws `TokenExpiredError`.
3. `catch(error)` block in `protect.js` returns `{ success: false, message: "Not authorized, token invalid or expired" }`.
4. Frontend Axios interceptor sees 401, calls `/api/auth/refresh-token`, gets a new access token, and retries the original request.

---

## Complete Test Sequence With Real HTTP Calls

Use this order when testing manually with Postman or a REST client.

1. `POST /api/auth/register` with Arjun (Admin)
2. `POST /api/auth/register` with Priya (Member)
3. `GET /api/auth/me` with Arjun's access token
4. `POST /api/projects` with Arjun's token — create "Website Redesign"
5. `GET /api/projects` with Arjun's token — should return 1 project
6. `POST /api/projects/:projectId/members` with Arjun's token and Priya's userId
7. `GET /api/projects/:projectId` with Priya's token — she is now a member, should succeed
8. `POST /api/tasks` with Arjun's token — assign to Priya, set dueDate to a past date to test overdue
9. `GET /api/tasks?projectId=:projectId` with either token
10. `GET /api/tasks/my` with Priya's token — should show the task assigned to her
11. `PATCH /api/tasks/:taskId` with Priya's token, body: `{ "status": "In Progress", "priority": "Low" }` — priority should be ignored
12. `GET /api/dashboard` with Priya's token — verify overdue count and status breakdown
13. `POST /api/auth/refresh-token` — rotate tokens
14. `POST /api/auth/logout` with Arjun's token
15. `POST /api/auth/refresh-token` again — should fail with 401 because token was cleared
