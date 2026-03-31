Moviepic (Movie Recommendation App)

Welcome to the Moviepic backend and frontend repository! This document explains how the Application Programming Interface (API) works in simple terms, step-by-step. 

The API is the bridge that allows our React frontend to securely ask our Node.js backend for movie data.

--------------------------------------------------------------------------------

API Endpoints (The "Menu" of available data)

Here are the 4 main endpoints our backend provides. Think of them like ordering different items from a menu:

1. Get All Movies
* Path: GET /api/movies
* What it does: This tells the backend to send the default, entire list of trending or top movies. 
* When it's used: It's used the moment you open the app to fill the screen with the initial movie cards.
* Response: { "movies": [...] }

2. Search for a Movie
* Path: GET /api/search?q=YOUR_KEYWORD
* What it does: It takes a keyword you typed (like "Batman" or "Action") and asks the backend to find any movies matching that word.
* When it's used: It's used when you type into the top Navigation search bar and press Enter.
* Response: { "movies": [...] }

3. Filter by Genre
* Path: GET /api/filter?genre=GENRE_NAME
* What it does: Instead of searching everything, it asks the backend strictly for movies belonging to a specific genre (like Horror or Comedy).
* When it's used: It's used when you click the "Sort by" dropdown in the top Navigation bar and choose a category.
* Response: { "movies": [...] }

4. Get Quiz Recommendations
* Path: POST /api/recommend
* What it does: Unlike the others, this is a POST request, meaning it sends a custom "package" of data to the backend to calculate a result. Specifically, it sends the user's Mood, Genre, and Era (Year) preferences. The backend analyzes these 3 clues to send back a tailored list of movies.
* When it's used: It's used when you click "Account Quiz", fill out the form, and hit the big purple button.
* Request Package: { "mood": "...", "genre": "...", "yearPreference": "..." }
* Response: { "recommendations": [...] }
