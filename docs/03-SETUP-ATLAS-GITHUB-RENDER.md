# Setup Guide: MongoDB Atlas, GitHub, Render

## Part 1: MongoDB Atlas
1. Go to mongodb.com/cloud/atlas and sign up (free).
2. Create a project, then **Create** a cluster → choose the free **M0** tier, pick a nearby region, create.
3. **Database Access** → Add New Database User → username + password (Password authentication) → role "Read and write to any database". Save the password; avoid `@ : /` characters in it.
4. **Network Access** → Add IP Address.
   - Local testing: click "Add Current IP Address".
   - Render deployment: Render IPs change, so add `0.0.0.0/0` (allow from anywhere). This is acceptable for a student project because the database is still protected by your username and password. Use a strong password and never share the connection string.
5. **Database** → Connect → Drivers → copy the connection string:
   `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority`
6. Put it in `.env`, replace `<username>` and `<password>`, and add the database name before the `?`:
   `MONGO_URI=mongodb+srv://myuser:mypassword@cluster0.xxxxx.mongodb.net/taskdb?retryWrites=true&w=majority`
7. Run `npm run dev`. You should see `MongoDB connected: ...` and `Server running on port 5000`.
8. Verify permanent storage: create a task in Postman, stop the server, start it again, `GET /api/tasks` → the task is still there. Also check Atlas → Browse Collections → `taskdb` → `tasks`.

## Part 2: GitHub
1. github.com → New repository → name `task-management-system` → Public/Private → do NOT add README (we already have one) → Create.
2. In the project folder:
```bash
git init
git branch -M main
git add .gitignore package.json
git commit -m "chore: initialize Node.js project with package.json and .gitignore"
```
3. Confirm `.env` is NOT tracked: `git status` must not list `.env`.
4. Connect and push:
```bash
git remote add origin https://github.com/<your-username>/task-management-system.git
git push -u origin main
```
(GitHub asks for a Personal Access Token instead of a password: Settings → Developer settings → Tokens.)

### 14 meaningful commits in development order
Run each pair (add + commit) after finishing that step.
1. `chore: initialize Node.js project with package.json and .gitignore`  — `git add package.json .gitignore`
2. `chore: add environment variable template (.env.example)` — `git add .env.example`
3. `feat: add MongoDB connection configuration with error handling` — `git add config/db.js`
4. `feat: create Task schema with validation and timestamps` — `git add models/taskModel.js`
5. `feat: set up Express server with JSON middleware and status route` — `git add server.js`
6. `feat: add create task and get all tasks controllers` — `git add controllers/taskController.js`
7. `feat: add task routes using Express Router` — `git add routes/taskRoutes.js`
8. `feat: add get, update and delete task by ID with ID validation` — `git add controllers routes`
9. `feat: add status filter, priority filter and title search`
10. `feat: add sorting by latest, oldest and due date`
11. `feat: add task statistics endpoint using aggregation`
12. `feat: add centralized error handling middleware and 404 route handler` — `git add middleware server.js`
13. `feat: add pagination, overdue tasks endpoint and categories (bonus)`
14. `docs: add README, Postman collection and testing guides` — `git add README.md docs`

Tip: if you already have all files, split the commits by editing/adding files in this order, so each commit reflects real work. Do not make empty or fake commits.

## Part 3: Deploy on Render
1. Push your final code to GitHub (check `.env` is not in the repo).
2. render.com → sign up with GitHub.
3. **New +** → **Web Service** → connect your `task-management-system` repository.
4. Settings:
   - Name: `task-management-system`
   - Runtime: **Node**
   - Branch: `main`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Instance type: Free
5. **Environment** → Add variable `MONGO_URI` = your Atlas connection string. (Render sets `PORT` itself; the code uses `process.env.PORT`.)
6. Make sure Atlas Network Access allows `0.0.0.0/0`.
7. Click **Create Web Service**. Wait until the log shows `MongoDB connected` and `Server running`.
8. Open your URL `https://<your-service>.onrender.com/` → you should see the status message. (Free instances sleep after inactivity; the first request may take about 50 seconds.)
9. In Postman, change the `baseUrl` variable to your Render URL and run all requests. Put the URL in README under "Live API URL".
