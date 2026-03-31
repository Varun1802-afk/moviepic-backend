const express = require('express');
const cors = require('cors');
require('dotenv').config();
const movieRoutes = require('./routes/movieRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); // Enable CORS for frontend connection
app.use(express.json()); // Parse JSON request bodies

// Routes
app.use('/api', movieRoutes); // Use movie routes with /api prefix

// Health check endpoint
app.get('/', (req, res) => {
    res.send('Movie Recommendation Backend is running!');
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
