const express = require('express');
const app = express();
const authRoutes = require('./routes/auth.routes');
const connectDB = require('./config/db');
const sessionConfig = require('./config/session');
const errorMiddleware = require('./middlewares/error.middleware');

app.use(express.json());
app.use(sessionConfig);

connectDB();
app.use('/auth', authRoutes);
app.use(errorMiddleware);


module.exports = app;