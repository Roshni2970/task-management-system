# Postman Testing Guide

Start the server first: `npm run dev`. Base URL: `http://localhost:5000` (use your Render URL after deployment).
For every request with a body: **Headers** `Content-Type: application/json`, Body → raw → JSON.

## Quick way: import the collection
Postman → Import → choose `docs/Task-Management-System.postman_collection.json`. Run "2. Create task" first; it saves `taskId` automatically for the other requests.

## 1. Server status
GET `{{baseUrl}}/` — Expected **200**
```json
{ "success": true, "message": "Task Management System API is running" }
```

## 2. Create task
POST `/api/tasks` — Expected **201**
```json
{ "title": "Finish assignment", "description": "Complete the Node.js milestone", "priority": "High", "dueDate": "2026-12-31", "category": "Study" }
```
Response:
```json
{ "success": true, "message": "Task created successfully",
  "data": { "_id": "665f1c...", "title": "Finish assignment", "description": "Complete the Node.js milestone",
    "status": "Pending", "priority": "High", "dueDate": "2026-12-31T00:00:00.000Z", "category": "Study",
    "createdAt": "2026-12-13T10:00:00.000Z", "updatedAt": "2026-12-13T10:00:00.000Z", "__v": 0 } }
```
Copy `_id` (the collection does this automatically).

## 3. Get all tasks
GET `/api/tasks` — **200**
```json
{ "success": true, "message": "Tasks retrieved successfully", "count": 1, "data": [ { "...": "task" } ] }
```

## 4. Get single task
GET `/api/tasks/<taskId>` — **200**
```json
{ "success": true, "message": "Task retrieved successfully", "data": { "...": "task" } }
```

## 5. Update task
PATCH `/api/tasks/<taskId>` — **200**, body: `{ "status": "In Progress", "priority": "Medium" }`
```json
{ "success": true, "message": "Task updated successfully", "data": { "...": "updated task" } }
```

## 6. Delete task
DELETE `/api/tasks/<taskId>` — **200**
```json
{ "success": true, "message": "Task deleted successfully", "data": { "...": "deleted task" } }
```

## 7. Filter by status
GET `/api/tasks?status=Pending` — **200** (also try `In Progress`, `Completed`; `?status=Done` gives **400**)

## 8. Filter by priority
GET `/api/tasks?priority=High` — **200** (also `Low`, `Medium`)

## 9. Search tasks
GET `/api/tasks?search=assignment` — **200** (try `ASSIGNMENT`; same result)

## 10. Sort tasks
GET `/api/tasks?sort=latest` / `?sort=oldest` / `?sort=dueDate` / `?sort=dueDateDesc` — **200**. `?sort=abc` gives **400**.

## 11. Task statistics
GET `/api/tasks/stats` — **200**
```json
{ "success": true, "message": "Task statistics retrieved successfully",
  "data": { "total": 5, "pending": 2, "inProgress": 2, "completed": 1 } }
```

## 12. Invalid ID testing
GET `/api/tasks/abc123` — **400**
```json
{ "success": false, "message": "Invalid task ID" }
```

## 13. Missing task testing
GET `/api/tasks/507f1f77bcf86cd799439011` — **404**
```json
{ "success": false, "message": "Task not found" }
```

## 14. Invalid input testing
| Body | Expected |
|---|---|
| `{ "title": "" }` | 400 `Title is required` |
| `{ "title": "Test", "status": "Done" }` | 400 `Status must be one of: Pending, In Progress, Completed` |
| `{ "title": "Test", "priority": "Urgent" }` | 400 `Priority must be one of: Low, Medium, High` |
| `{ "title": "Test", "dueDate": "not-a-date" }` | 400 `Invalid value for field "dueDate"` |
| `{}` | 400 `Request body cannot be empty` |
| `{ "title": "Test", "color": "red" }` | 400 `Unknown field(s): color...` |
| Broken JSON `{bad` | 400 `Invalid JSON in request body` |
| GET `/api/unknown` | 404 `Route not found: GET /api/unknown` |

## Bonus endpoints
- GET `/api/tasks?page=1&limit=5` → adds `pagination: { currentPage, limit, totalTasks, totalPages }`
- GET `/api/tasks/overdue` → tasks with past due date that are not Completed
- GET `/api/tasks?category=Study`

## Create and export your Postman collection
1. Postman → **Collections → New Collection**, name it "Task Management System API".
2. Add a request for each endpoint above (or import the provided file).
3. Create collection variables `baseUrl` and `taskId` (Collection → Variables).
4. Save an example response for each request (Save as example) for your screenshots.
5. Export: click `...` next to the collection → **Export** → Collection v2.1 → save the JSON file and put it in the `docs` folder.
6. For deployment, change `baseUrl` to your Render URL and run the collection again.
