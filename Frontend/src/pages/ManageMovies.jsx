import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./Admin.css"; 

function ManageMovies() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
  movie_name: "", poster_url: "", genre: "", rating: "", description: "", duration: ""
});

  const fetchMovies = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/movies");
      const data = await res.json();
      setMovies(data);
    } catch (err) {
      console.error("Error fetching movies:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMovies(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/admin/movies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        alert("🎉 Movie added successfully!");
        fetchMovies(); 
        setFormData({ movie_name: "", image_url: "", genre: "", rating: "", description: "", duration: "" });
      } else { alert("Failed to add movie."); }
    } catch (err) { alert("Backend server error."); }
  };

  const handleDelete = async (id) => {
    if (window.confirm("⚠️ Are you sure? Deleting this movie will also remove all its scheduled shows!")) {
      try {
        const res = await fetch(`http://localhost:5000/api/admin/movies/${id}`, { method: "DELETE" });
        if (res.ok) { setMovies(movies.filter((m) => m._id !== id)); }
      } catch (err) { alert("Delete failed."); }
    }
  };

  return (
    <div className="container-fluid admin-container min-vh-100 p-5 fade-in">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-danger fw-bold mb-0">Movie Inventory</h2>
          <p className="text-secondary">Add or remove titles from the library</p>
        </div>
        <Link to="/admin" className="btn btn-outline-light rounded-pill px-4">Dashboard</Link>
      </div>

      <div className="card dark-form-card p-4 mb-5 shadow-lg border-0">
        <h4 className="text-white mb-4"><i className="fas fa-plus-circle text-danger me-2"></i>Add New Movie</h4>
        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-4">
              <label>Movie Title</label>
              <input type="text" className="form-control admin-input" value={formData.movie_name} onChange={(e) => setFormData({...formData, movie_name: e.target.value})} required />
            </div>
           <div className="col-md-5">
  <label className="text-secondary small">Poster Image URL</label>
  <input type="text" className="form-control admin-input" 
    value={formData.poster_url} 
    onChange={(e) => setFormData({...formData, poster_url: e.target.value})} 
    required />
</div>
            <div className="col-md-3">
              <label>Genre</label>
              <input type="text" className="form-control admin-input" value={formData.genre} onChange={(e) => setFormData({...formData, genre: e.target.value})} />
            </div>
            <div className="col-md-2">
              <label>Rating (1-10)</label>
              <input type="number" step="0.1" className="form-control admin-input" value={formData.rating} onChange={(e) => setFormData({...formData, rating: e.target.value})} />
            </div>
            <div className="col-md-2">
              <label>Duration</label>
              <input type="text" className="form-control admin-input" value={formData.duration} onChange={(e) => setFormData({...formData, duration: e.target.value})} />
            </div>
            <div className="col-md-6">
              <label>Description</label>
              <input type="text" className="form-control admin-input" value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} />
            </div>
            <div className="col-md-2 d-flex align-items-end">
              <button type="submit" className="btn btn-danger w-100 fw-bold py-2 rounded-pill">Upload Movie</button>
            </div>
          </div>
        </form>
      </div>

      <div className="table-responsive shadow-lg rounded-3">
        <table className="table table-dark admin-table mb-0">
          <thead>
            <tr>
              <th>Poster</th>
              <th>Movie Name</th>
              <th>Genre</th>
              <th>Rating</th>
              <th className="text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan="5" className="text-center py-5">Loading...</td></tr> : 
              movies.map((movie) => (
                <tr key={movie._id}>
<td><img src={movie.poster_url} alt="poster" className="poster-preview" /></td>
                  <td className="fw-bold">{movie.movie_name}</td>
                  <td>{movie.genre}</td>
                  <td className="text-warning fw-bold">{movie.rating} ⭐</td>
                  <td className="text-center">
                    <button className="btn btn-outline-danger btn-sm px-3 rounded-pill" onClick={() => handleDelete(movie._id)}>Remove</button>
                  </td>
                </tr>
              ))
            }
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ManageMovies;