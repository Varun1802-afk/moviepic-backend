const axios = require('axios');
require('dotenv').config();

const API_KEY = process.env.OMDB_API_KEY;
const BASE_URL = 'http://www.omdbapi.com/';

/**
 * Fetch a list of movies by search term, page, and optional year.
 */
const searchMovies = async (query, page = 1, year = null) => {
    try {
        const params = {
            apikey: API_KEY,
            s: query,
            page: page,
            type: 'movie'
        };

        if (year) {
            params.y = year;
        }

        const response = await axios.get(BASE_URL, { params });

        if (response.data.Response === 'True') {
            return response.data.Search;
        }
        return [];
    } catch (error) {
        console.error(`Error searching movies for query "${query}":`, error.message);
        return [];
    }
};

/**
 * Fetch full movie details by imdbID.
 */
const getMovieDetails = async (id) => {
    try {
        const response = await axios.get(BASE_URL, {
            params: {
                apikey: API_KEY,
                i: id,
                plot: 'full'
            }
        });

        if (response.data.Response === 'True') {
            return {
                id: response.data.imdbID,
                title: response.data.Title,
                year: response.data.Year,
                genre: response.data.Genre,
                rating: response.data.imdbRating,
                poster: response.data.Poster !== 'N/A' ? response.data.Poster : 'https://via.placeholder.com/300x450?text=No+Poster',
                overview: response.data.Plot
            };
        }
        return null;
    } catch (error) {
        console.error(`Error fetching movie details for ID "${id}":`, error.message);
        return null;
    }
};

module.exports = {
    searchMovies,
    getMovieDetails
};
