document.addEventListener('DOMContentLoaded', () => {
    // Note: In a real production app, you would use an environment variable for the API key.
    // For this portfolio project, we'll use a placeholder or a public demo key if available.
    const API_KEY = '3fd2be37162ba06444d89856a89ee751'; // Example TMDB API Key
    const BASE_URL = 'https://api.themoviedb.org/3';
    const IMG_URL = 'https://image.tmdb.org/t/p/w500';

    const movieGrid = document.getElementById('movie-grid');
    const searchForm = document.getElementById('search-form');
    const searchInput = document.getElementById('search-input');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const resultsTitle = document.getElementById('results-title');
    const modal = document.getElementById('movie-modal');
    const modalBody = document.getElementById('modal-body');
    const closeModal = document.querySelector('.close-modal');

    // Fetch Movies
    const fetchMovies = async (endpoint, title = 'Popular Movies') => {
        movieGrid.innerHTML = '<div class="loader"></div>';
        resultsTitle.textContent = title;
        
        try {
            const res = await fetch(`${BASE_URL}${endpoint}?api_key=${API_KEY}`);
            const data = await res.json();
            renderMovies(data.results);
        } catch (error) {
            movieGrid.innerHTML = '<p class="error">Failed to load movies. Please check your API key or connection.</p>';
        }
    };

    // Render Movies
    const renderMovies = (movies) => {
        movieGrid.innerHTML = '';
        if (movies.length === 0) {
            movieGrid.innerHTML = '<p class="error">No movies found.</p>';
            return;
        }

        movies.forEach(movie => {
            const card = document.createElement('div');
            card.className = 'movie-card';
            const posterPath = movie.poster_path ? IMG_URL + movie.poster_path : 'https://via.placeholder.com/500x750?text=No+Poster';
            
            card.innerHTML = `
                <div class="movie-poster">
                    <img src="${posterPath}" alt="${movie.title}">
                    <div class="movie-rating">
                        <i class="fas fa-star"></i> ${movie.vote_average.toFixed(1)}
                    </div>
                </div>
                <div class="movie-info">
                    <h3>${movie.title}</h3>
                    <p>${movie.release_date ? movie.release_date.split('-')[0] : 'N/A'}</p>
                </div>
            `;

            card.addEventListener('click', () => showMovieDetails(movie.id));
            movieGrid.appendChild(card);
        });
    };

    // Show Movie Details
    const showMovieDetails = async (id) => {
        try {
            const res = await fetch(`${BASE_URL}/movie/${id}?api_key=${API_KEY}`);
            const movie = await res.json();
            
            const posterPath = movie.poster_path ? IMG_URL + movie.poster_path : 'https://via.placeholder.com/500x750?text=No+Poster';
            
            modalBody.innerHTML = `
                <div class="modal-body">
                    <div class="modal-poster">
                        <img src="${posterPath}" alt="${movie.title}">
                    </div>
                    <div class="modal-details">
                        <h2>${movie.title}</h2>
                        <div class="modal-meta">
                            <span><i class="fas fa-calendar"></i> ${movie.release_date}</span>
                            <span><i class="fas fa-clock"></i> ${movie.runtime} min</span>
                            <span><i class="fas fa-star"></i> ${movie.vote_average.toFixed(1)}</span>
                        </div>
                        <p class="modal-overview">${movie.overview}</p>
                        <div class="modal-genres">
                            ${movie.genres.map(g => `<span class="trending-badge">${g.name}</span>`).join(' ')}
                        </div>
                        <div class="hero-actions" style="margin-top: 2rem;">
                            <button class="btn btn-primary">Watch Now</button>
                            <button class="btn btn-outline">Add to Watchlist</button>
                        </div>
                    </div>
                </div>
            `;
            modal.classList.add('active');
        } catch (error) {
            console.error('Error fetching movie details:', error);
        }
    };

    // Search Logic
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const query = searchInput.value;
        if (query) {
            fetchMovies(`/search/movie&query=${query}`, `Search Results for "${query}"`);
            filterBtns.forEach(btn => btn.classList.remove('active'));
        }
    });

    // Filter Logic
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.dataset.filter;
            const title = btn.textContent + ' Movies';
            fetchMovies(`/movie/${filter}`, title);
        });
    });

    // Modal Close
    closeModal.addEventListener('click', () => modal.classList.remove('active'));
    window.addEventListener('click', (e) => {
        if (e.target === modal) modal.classList.remove('active');
    });

    // Initial Fetch
    fetchMovies('/movie/popular');
});
