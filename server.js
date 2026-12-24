// server.js
// Entry point of the application.
const path = require('path');
const express = require('express');
const dotenv = require('dotenv');

dotenv.config(); // load variables from .env BEFORE using them

const connectDB = require('./config/db');
const taskRoutes = require('./routes/taskRoutes');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

// Parse JSON request bodies
app.use(express.json());

// Server status route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Task Management System API is running',
  });
});

// Task routes
app.use('/api/tasks', taskRoutes);

// Screenshots gallery frontend
app.use('/screenshots', express.static(path.join(__dirname, 'public')));

// These two MUST be last
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  // Handle server errors such as "port already in use"
  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Change PORT in .env`);
    } else {
      console.error(`Server error: ${error.message}`);
    }
    process.exit(1);
  });
};

// Log unexpected promise errors instead of crashing silently
process.on('unhandledRejection', (error) => {
  console.error(`Unhandled rejection: ${error.message}`);
});

startServer();
