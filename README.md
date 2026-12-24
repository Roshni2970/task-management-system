# Task Management System API

A beginner-friendly REST API for managing tasks, built with Node.js, Express.js, MongoDB Atlas and Mongoose.

## Project Description
This backend lets users create, read, update and delete tasks. Tasks can be filtered, searched, sorted and counted. All data is stored permanently in MongoDB Atlas. No frontend is included; the API is tested with Postman.

## Objectives
- Build a REST API using Express Router, controllers and models
- Store data in MongoDB with Mongoose
- Validate input and handle errors in one central place
- Test every endpoint with Postman
- Use Git/GitHub and deploy on Render

## Features
- Full CRUD (create, read, update, delete)
- Filter by status and priority
- Case-insensitive title search
- Sort by latest, oldest, or due date (ascending or descending)
- Task statistics (total, pending, in progress, completed)
- Input validation and centralized error handling
- Consistent JSON response: `success`, `message`, `data`
- Bonus: pagination, overdue tasks endpoint, task categories

## Technologies Used
Node.js, Express.js, MongoDB Atlas, Mongoose, dotenv, Nodemon, Postman, Git and GitHub, Render

## Folder Structure
```
task-management-system/
├── config/db.js
├── models/taskModel.js
├── controllers/taskController.js
├── routes/taskRoutes.js
├── middleware/errorMiddleware.js
├── docs/                (guides, Postman collection)
├── server.js
├── .env
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Installation
```bash
git clone <your-github-repository-url>
cd task-management-system
npm install
```

## Environment Variables
Create a `.env` file in the project root (copy `.env.example`):
```
PORT=5000
MONGO_URI=your_mongodb_connection_string
NODE_ENV=development
```
Never commit `.env` to GitHub.

## MongoDB Setup
1. Create a free cluster on MongoDB Atlas.
2. Create a database user and allow network access.
3. Copy the connection string and paste it into `MONGO_URI` (add `/taskdb` before the `?`).
Full steps: `docs/03-SETUP-ATLAS-GITHUB-RENDER.md`.

## How to Run Locally
```bash
npm run dev     # development with nodemon
npm start       # normal start
```
Open `http://localhost:5000` — you should see the "API is running" message.

## API Endpoint Documentation
Base URL: `http://localhost:5000`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Server status |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks` | Get all tasks |
| GET | `/api/tasks/:id` | Get one task |
| PATCH | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| GET | `/api/tasks/stats` | Task statistics |
| GET | `/api/tasks/overdue` | Overdue tasks (bonus) |

**Query parameters for `GET /api/tasks`**

| Parameter | Example | Meaning |
|---|---|---|
| status | `?status=Pending` | Pending, In Progress, Completed |
| priority | `?priority=High` | Low, Medium, High |
| search | `?search=assignment` | Case-insensitive title search |
| sort | `?sort=latest` | latest, oldest, dueDate, dueDateDesc |
| category | `?category=Study` | Case-insensitive filter by category (bonus) |
| page, limit | `?page=1&limit=5` | Pagination (bonus; positive integers, max limit 100) |

**Task fields:** `title` (required), `description`, `status` (default Pending), `priority` (default Medium), `dueDate`, `category` (default General), `createdAt`, `updatedAt`.

**Response format**
```json
{ "success": true, "message": "Task created successfully", "data": { } }
```
Errors: `{ "success": false, "message": "Invalid task ID" }`

Status codes: 200 OK, 201 Created, 400 Bad request, 404 Not found, 500 Server error.

## Postman Testing Instructions
Import `docs/Task-Management-System.postman_collection.json` into Postman. It uses two variables: `baseUrl` and `taskId` (set automatically after "Create task"). Detailed steps and expected responses: `docs/01-POSTMAN-TESTING-GUIDE.md`.

## Live API URL
`https://your-app-name.onrender.com` (replace after deployment)

## GitHub Repository
`https://github.com/your-username/task-management-system` (replace with your link)

## AI Usage Disclosure
This project was initially created with help from an AI assistant (Claude by Anthropic) for generating the code structure, documentation and explanations. It was later reviewed and refined with AI assistance to align `.env.example`, strengthen input/query validation, harden error handling, add `dueDateDesc` sorting and expand Postman test cases. I reviewed, ran and tested the code, set up my own MongoDB database, and understand how each file works.
