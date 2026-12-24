# File-by-File Explanation (for your viva)

Create all files inside the `task-management-system` folder. Install and run:
```bash
npm install
npm run dev
```

## How the files connect
```
Postman request → server.js → routes/taskRoutes.js → controllers/taskController.js → models/taskModel.js → MongoDB
                                         ↓ (any error)
                              middleware/errorMiddleware.js → JSON error response
```

## package.json
**Why:** lists project info, dependencies and scripts. `npm start` runs `node server.js`; `npm run dev` runs `nodemon server.js` (restarts on file save).
**Dependencies:** express (web framework), mongoose (talks to MongoDB), dotenv (reads `.env`), nodemon (dev only).
Create with `npm init -y`, then `npm install express mongoose dotenv` and `npm install -D nodemon`.

## .env, .env.example, .gitignore
**.env** stores secrets (`PORT`, `MONGO_URI`). **.env.example** is a safe copy without the real password, committed to GitHub so others know what to set. **.gitignore** stops `node_modules/`, `.env`, `.DS_Store` from going to GitHub.

## config/db.js
**Why:** keeps database connection code separate.
**Key function:** `connectDB()` calls `mongoose.connect(process.env.MONGO_URI)`. On failure it prints the error and stops the app (`process.exit(1)`), because the API cannot work without a database.
**Connects to:** called by `server.js` before the server starts listening.

## models/taskModel.js
**Why:** the schema tells MongoDB what a task looks like and enforces validation.
**Key points:** `title` is `required` and `trim`med; `status` and `priority` use `enum` so only allowed values are saved, with defaults `Pending` and `Medium`; `timestamps: true` creates `createdAt` and `updatedAt` automatically; `category` is a bonus field.
**Connects to:** used by the controller (`Task.create`, `Task.find`, ...).

## controllers/taskController.js
**Why:** holds the logic of each endpoint, so routes stay clean.
**Helper functions:**
- `isValidId` checks that an ID is 24 hex characters.
- `createError` makes an error carrying a status code.
- `validateBody` rejects empty bodies and unknown fields.
- `escapeRegex` makes search safe.

**Main functions:**
- `createTask` → validate body, `Task.create`, send 201.
- `getTasks` → builds a `filter` object from `status`, `priority`, `category`, `search`; sorts; optional pagination. `dueDate` sorting uses an aggregation so tasks without a due date go last.
- `getTaskStats` → `aggregate` with `$group` by status, then fills total/pending/inProgress/completed.
- `getOverdueTasks` → `dueDate < now` and status not Completed.
- `getTaskById`, `updateTask` (uses `findByIdAndUpdate` with `new: true, runValidators: true`), `deleteTask` → validate ID, 404 if missing.

Every function uses `try/catch` and `next(error)` to pass errors to the middleware.

## routes/taskRoutes.js
**Why:** maps URL + HTTP method to a controller function using `express.Router()`.
**Important:** `/stats` and `/overdue` are written before `/:id`; otherwise Express would think "stats" is an ID.

## middleware/errorMiddleware.js
**Why:** one place to turn every error into a clean JSON response.
- `notFound` creates a 404 for unknown routes.
- `errorHandler` (4 parameters, so Express recognises it as an error handler) converts: Mongoose ValidationError → 400, CastError (bad ID/date) → 400, invalid JSON → 400, database connection errors → 500, everything else → 500 with a safe message.

## server.js
**Why:** the starting point. It loads `.env`, creates the Express app, adds `express.json()`, defines `GET /`, mounts `/api/tasks`, adds `notFound` and `errorHandler` last, connects to MongoDB, then calls `app.listen`. It also handles "port in use" errors and unhandled promise rejections so the app does not crash silently.
