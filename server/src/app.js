
const express = require('express');
const cors = require('cors');
const deadlineRoutes = require('./routes/deadlines');
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/api/deadlines', deadlineRoutes);
// Test route
app.get('/', (req, res) => {
    res.send('Duedate API is running!');
});

module.exports = app;
