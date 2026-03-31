const omdbService = require('../services/omdbService');

/**
 * HELPER: Fetch movies across multiple years and prioritize modern results.
 * Logic: Fetch for 2025, 2024, 2023. Fallback to 2022 if empty.
 * Filter: year >= 2020.
 */
const fetchModernMovies = async (query, page = 1) => {
    const targetYears = [2025, 2024, 2023];
    let allSearchResults = [];

    // 1. Fetch movies for multiple years in parallel
    const searchPromises = targetYears.map(year => omdbService.searchMovies(query, page, year));
    const results = await Promise.all(searchPromises);
    allSearchResults = results.flat();

    // 2. Fallback to 2022 if no recent movies found
    if (allSearchResults.length === 0) {
        allSearchResults = await omdbService.searchMovies(query, page, 2022);
    }

    // 3. Remove duplicates by imdbID
    const uniqueIds = new Set();
    const uniqueMovies = allSearchResults.filter(movie => {
        if (movie && movie.imdbID && !uniqueIds.has(movie.imdbID)) {
            uniqueIds.add(movie.imdbID);
            return true;
        }
        return false;
    });

    // 4. Fetch full movie details (limit to top 15 for performance)
    const detailPromises = uniqueMovies.slice(0, 15).map(m => omdbService.getMovieDetails(m.imdbID));
    const fullMovies = await Promise.all(detailPromises);

    // 5. Filter for year >= 2020 and sort by latest
    const modernMovies = fullMovies
        .filter(movie => movie && parseInt(movie.year) >= 2020)
        .sort((a, b) => parseInt(b.year) - parseInt(a.year));

    // 6. Final fallback: If filtering >= 2020 leaves nothing, return best available from original results
    if (modernMovies.length === 0 && fullMovies.length > 0) {
        return fullMovies.filter(m => m !== null).sort((a, b) => parseInt(b.year) - parseInt(a.year));
    }

    return modernMovies;
};

/**
 * FEATURE 1: LANDING PAGE (Movie Grid)
 * Fetches a list of movies across multiple categories, prioritizing 2020-2025.
 */
exports.getMovies = async (req, res) => {
    try {
        const categories = ['action', 'comedy', 'thriller', 'horror'];
        const page = parseInt(req.query.page) || 1;

        const categoryPromises = categories.map(cat => fetchModernMovies(cat, page));
        const categoryResults = await Promise.all(categoryPromises);

        // Combine all categories and remove any duplicates across categories
        const uniqueIds = new Set();
        const allMovies = categoryResults.flat().filter(movie => {
            if (movie && !uniqueIds.has(movie.id)) {
                uniqueIds.add(movie.id);
                return true;
            }
            return false;
        });

        res.json({ movies: allMovies.slice(0, 40) });
    } catch (error) {
        console.error('Error in getMovies controller:', error.message);
        res.status(500).json({ error: 'Failed to fetch movies.' });
    }
};

/**
 * FEATURE 2: SEARCH
 * Searches for movies by title, prioritizing modern releases.
 */
exports.searchMovies = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) {
            return res.status(400).json({ error: 'Search query "q" is required.' });
        }

        const movies = await fetchModernMovies(q);
        res.json({ movies });
    } catch (error) {
        console.error('Error in searchMovies controller:', error.message);
        res.status(500).json({ error: 'Search failed.' });
    }
};

/**
 * FEATURE 2: FILTER
 * Filters movies manually by genre, prioritizing modern releases.
 */
exports.filterByGenre = async (req, res) => {
    try {
        const { genre } = req.query;
        if (!genre) {
            return res.status(400).json({ error: 'Genre parameter is required.' });
        }

        // Search for a general term like "movie" or the genre itself to get a pool
        const movies = await fetchModernMovies(genre);
        
        // Manual secondary filter to ensure it strictly matches the genre
        const filteredMovies = movies.filter(movie => 
            movie.genre.toLowerCase().includes(genre.toLowerCase())
        );

        res.json({ movies: filteredMovies });
    } catch (error) {
        console.error('Error in filterByGenre controller:', error.message);
        res.status(500).json({ error: 'Filtering failed.' });
    }
};

/**
 * FEATURE 3: MOVIE QUIZ (RECOMMENDATION ENGINE)
 * Improved keyword generation + Modern priority.
 */
exports.recommendMovies = async (req, res) => {
    try {
        const { mood, genre, yearPreference } = req.body;

        if (!mood || !genre || !yearPreference) {
            return res.status(400).json({ error: 'All quiz answers (mood, genre, yearPreference) are required.' });
        }

        // 1. Enhanced keyword generation (Injecting 2024/2025 into queries)
        let searchKeyword = `${genre} 2024`; 

        if (mood === 'happy' && genre === 'comedy') {
            searchKeyword = 'feel good comedy 2024';
        } else if (mood === 'thrill') {
            searchKeyword = 'thriller 2025';
        } else if (mood === 'sad') {
            searchKeyword = 'drama 2024';
        } else if (mood === 'romantic') {
            searchKeyword = 'romance 2024';
        }

        // 2. Fetch movies based on year preference
        let results;
        if (yearPreference === 'latest') {
            results = await fetchModernMovies(searchKeyword);
        } else if (yearPreference === 'classic') {
            // If classic is requested, we don't use the modern helper
            const rawResults = await omdbService.searchMovies(genre);
            const detailPromises = rawResults.slice(0, 15).map(m => omdbService.getMovieDetails(m.imdbID));
            const fullMovies = await Promise.all(detailPromises);
            results = fullMovies
                .filter(m => m && parseInt(m.year) < 2000)
                .sort((a, b) => parseInt(b.year) - parseInt(a.year));
        } else {
            results = await fetchModernMovies(searchKeyword);
        }

        res.json({ recommendations: results.slice(0, 10) });
    } catch (error) {
        console.error('Error in recommendMovies controller:', error.message);
        res.status(500).json({ error: 'Recommendation failed.' });
    }
};
