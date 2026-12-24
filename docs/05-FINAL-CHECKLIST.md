# Final Requirement Checklist

Tick each item after you verify it yourself.

## Project and code
- [ ] Folder structure matches the assignment (config, models, controllers, routes, middleware)
- [ ] CommonJS JavaScript, no frontend, no JWT/auth
- [ ] `npm install` works; `npm run dev` and `npm start` work
- [ ] `.env`, `.env.example`, `.gitignore` created; `.env` NOT on GitHub
- [ ] MongoDB Atlas connected; connection errors handled
- [ ] Task schema: title (required), description, status (default Pending), priority (default Medium), dueDate, timestamps

## Endpoints
- [ ] GET `/` status route
- [ ] POST `/api/tasks` → 201
- [ ] GET `/api/tasks` → 200
- [ ] GET `/api/tasks/:id` → 200 / 400 / 404
- [ ] PATCH `/api/tasks/:id` → updated task
- [ ] DELETE `/api/tasks/:id` → success / 404
- [ ] Filter by status, Filter by priority
- [ ] Search by title (case-insensitive)
- [ ] Sort: latest, oldest, dueDate
- [ ] GET `/api/tasks/stats`
- [ ] Bonus: pagination, overdue, categories

## Validation and errors
- [ ] Empty title rejected; invalid status/priority/date rejected
- [ ] Invalid ID → 400; missing task → 404
- [ ] Empty body and unknown fields rejected
- [ ] Unknown routes → 404 JSON
- [ ] Central error middleware; all responses JSON with success/message/data

## Documentation and delivery
- [ ] Postman: all 14 test groups run, collection exported
- [ ] README complete (with AI usage disclosure, URLs filled in)
- [ ] GitHub repository with at least 12 meaningful commits
- [ ] Deployed on Render; live URL tested in Postman
- [ ] Viva questions practised
