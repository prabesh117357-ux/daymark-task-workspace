require('dotenv').config();

const cors = require("cors");
const express = require('express');
const connectDB = require('./config/db');

const authRoutes = require("./routes/authRoute");
const taskRoutes = require("./routes/taskRoutes");
const app = express();
const PORT = process.env.PORT || 3000;

const allowedOrigins = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  ...(process.env.FRONTEND_ORIGIN ? [process.env.FRONTEND_ORIGIN] : []),
]);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(new Error("Origin is not allowed by CORS"));
  },
  methods: ["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use(express.json({ limit: '20kb' }));
app.use("/api/auth", authRoutes);
app.use("/api/task", taskRoutes);
app.use("/api/tasks", taskRoutes);

app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ message: 'Request body must be valid JSON' });
  }
  console.error(error);
  return res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => console.log(`Task API listening on port ${PORT}`));
  } catch (error) {
    console.error('Unable to start server:', error.message);
    process.exitCode = 1;
  }
}

if (require.main === module) startServer();
module.exports = app;
