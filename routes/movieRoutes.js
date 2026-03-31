const express = require('express');
const router = express.Router();
const movieController = require('../controllers/movieController');

// GET /movies - Landing page
router.get('/movies', movieController.getMovies);

// GET /search?q=... - Search functionality
router.get('/search', movieController.searchMovies);

// GET /filter?genre=... - Filter functionality
router.get('/filter', movieController.filterByGenre);

// POST /recommend - Movie Quiz recommendation
router.post('/recommend', movieController.recommendMovies);

module.exports = router;
