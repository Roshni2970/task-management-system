# Viva Questions and Answers

**1. What is a REST API?**
A way for a client (Postman, browser, app) to talk to a server using HTTP methods (GET, POST, PATCH, DELETE) and URLs, usually exchanging JSON.

**2. What is Node.js? Why Express?**
Node.js runs JavaScript outside the browser. Express is a small framework on top of it that makes routing and middleware easy.

**3. What is MongoDB? What is Mongoose?**
MongoDB is a NoSQL database that stores JSON-like documents. Mongoose is a library that gives MongoDB schemas, validation and easy functions.

**4. What is a schema?**
A blueprint of a document: fields, types, defaults and validation rules (see `taskModel.js`).

**5. What do `timestamps: true` do?**
Mongoose adds `createdAt` and `updatedAt` automatically and updates `updatedAt` on every change.

**6. Why do we use dotenv and `.env`?**
To keep secrets (database password) out of the code and out of GitHub.

**7. What is middleware?**
A function that runs between the request and the response. Example: `express.json()` reads the JSON body; `errorHandler` formats errors.

**8. Why does the error middleware have four parameters?**
`(err, req, res, next)` — that signature tells Express it is an error handler.

**9. Why are `/stats` and `/overdue` before `/:id`?**
Express checks routes in order. If `/:id` came first, "stats" would be treated as an ID.

**10. Difference between PUT and PATCH?**
PUT replaces the whole resource; PATCH updates only the fields sent. We use PATCH.

**11. What do `new: true` and `runValidators: true` do?**
`new: true` returns the updated document instead of the old one. `runValidators: true` applies schema validation during updates (it is off by default).

**12. How do you validate an ObjectId?**
An ObjectId is 24 hex characters; we check it with a regular expression and return 400 if it is invalid.

**13. Why 400 and 404?**
400 = client sent something wrong (bad ID, bad input). 404 = request was fine but the task or route does not exist.

**14. How does search work?**
`$regex` with option `i` makes a case-insensitive match on `title`. We escape special characters for safety.

**15. How are statistics calculated?**
With `aggregate` and `$group`, which groups tasks by status and counts them.

**16. How does sorting by dueDate work?**
Aggregation sorts by due date ascending, and tasks with no due date are pushed to the end.

**17. How do you handle unknown fields?**
`validateBody` compares request keys with the allowed list and returns 400 for unknown ones. This also stops users from setting fields like `_id`.

**18. How does the app avoid crashing?**
Every controller uses try/catch and `next(error)`; the error middleware always sends a JSON response; the server also handles `unhandledRejection` and port errors.

**19. What is async/await?**
A clean way to write asynchronous code. `await` pauses inside an `async` function until the database finishes.

**20. What is CORS? (extra)**
A browser security rule for requests between different origins. Not needed here because we test with Postman and have no frontend.

**21. Why allow `0.0.0.0/0` in Atlas?**
Render's IP addresses change. The database is still protected by username and password; for production we would use stricter options.

**22. What is the difference between `npm start` and `npm run dev`?**
`start` runs Node once (used on Render). `dev` uses nodemon, which restarts on file changes (development only).

**23. What are Git commits and why meaningful messages?**
A commit is a saved snapshot. Clear messages explain what changed and why, which helps teamwork and history.

**24. How do you know data is permanent?**
Restart the server and fetch the tasks again, and see them in Atlas Browse Collections.

**25. What is pagination?**
Returning data in small pages using `page` and `limit`, with `skip` and `limit` in MongoDB.
