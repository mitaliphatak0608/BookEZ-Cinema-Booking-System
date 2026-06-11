import React, { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import MovieCard from "./MovieCard";
import LocationModal from "./LocationModel"; // Import your new Modal file
import "./Home.css";

function Home({ searchTerm, onCityChange, handleAutoLocation }) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showLocationModal, setShowLocationModal] = useState(false);

  const location = useLocation();

  // 1. POP-UP LOGIC: Trigger on login
  useEffect(() => {
    if (location.state?.justLoggedIn) {
      setShowLocationModal(true);
    }
  }, [location]);

  // 2. FETCH MOVIES
  useEffect(() => {
    const fetchMovies = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/movies");
        const data = await response.json();
        setMovies(data);
      } catch (error) {
        console.error("Failed to fetch movies:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMovies();
  }, []);

  const filteredMovies = movies.filter((movie) => {
    const title = movie.movie_name || movie.title || "";
    return title.toLowerCase().includes((searchTerm || "").toLowerCase());
  });

  if (loading) return <div className="text-center mt-5 text-white"><h3>Loading Movies...</h3></div>;

  return (
    <div className="home-container">
      {/* --- LOCATION MODAL POPUP --- */}
      {showLocationModal && (
        <LocationModal 
          onCityChange={onCityChange} 
          handleAutoLocation={handleAutoLocation}
          onClose={() => setShowLocationModal(false)} 
        />
      )}

      <h2 className="text-center text-black mb-5 fw-bold">Now Showing 🎥</h2>
      <div className="movie-grid">
        {filteredMovies.length > 0 ? (
          filteredMovies.map((movie) => (
            <MovieCard key={movie._id} movie={movie} />
          ))
        ) : (
          <div className="no-results">
            <h3>No movies found.</h3>
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;