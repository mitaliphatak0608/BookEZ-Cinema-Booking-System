import React from "react";
import { useNavigate } from "react-router-dom";

function MovieCard({ movie }) {
  const navigate = useNavigate();

  const handleBookClick = () => {
    // SECURITY CHECK: We grab the MongoDB _id OR the hardcoded id
    const finalMovieId = movie._id || movie.id;

    if (!finalMovieId) {
      alert("Error: Movie ID is missing!");
      return;
    }

    // PASS THE BATON
    navigate("/theatres", { 
      state: { 
        selectedMovieId: finalMovieId 
      } 
    });
  };

  return (
    <div className="movie-card">
      {/* Handle both database field names and frontend field names */}
<img src={movie.image_url || movie.image || movie.poster_url} alt={movie.title || movie.movie_name} className="movie-poster" />
      <div className="movie-details">
        <h5>{movie.title || movie.movie_name}</h5>
        <p>⭐ {movie.rating || movie.genre}</p>
        <p>{movie.language}</p>
        
        <button className="btn btn-danger w-100" onClick={handleBookClick}>
          Book Tickets
        </button>
      </div>
    </div>
  );
}

export default MovieCard;