import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./Admin.css";

function ManageShows() {
  const [shows, setShows] = useState([]);
  const [movies, setMovies] = useState([]);
  const [theatres, setTheatres] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [formData, setFormData] = useState({
    movie_name: "",
    theatre_name: "",
    show_date: "",
    show_time: "",
    screen_number: 1,
    price: ""
  });

  // Fetch Data on Component Mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [showsRes, moviesRes, theatresRes] = await Promise.all([
          fetch("http://localhost:5000/api/shows"),
          fetch("http://localhost:5000/api/movies"),
          fetch("http://localhost:5000/api/theatres")
        ]);
        
        setShows(await showsRes.json());
        setMovies(await moviesRes.json());
        setTheatres(await theatresRes.json());
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/admin/shows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        alert("🗓️ Show scheduled successfully!");
        // Refresh the shows list
        const updatedShows = await fetch("http://localhost:5000/api/shows").then(r => r.json());
        setShows(updatedShows);
        // Reset form but keep date/theatre for rapid entry
        setFormData({ ...formData, movie_name: "", show_time: "" });
      } else {
        alert("Failed to schedule show.");
      }
    } catch (err) {
      alert("Backend error.");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("⚠️ Remove this show? Users who booked tickets will need refunds!")) {
      try {
        const res = await fetch(`http://localhost:5000/api/admin/shows/${id}`, { method: "DELETE" });
        if (res.ok) {
          setShows(shows.filter((s) => s._id !== id));
        }
      } catch (err) {
        alert("Failed to delete.");
      }
    }
  };

  return (
    <div className="container-fluid admin-container min-vh-100 p-5 fade-in">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-warning fw-bold mb-0">Schedule Master</h2>
          <p className="text-secondary">Link movies to theatres and set showtimes</p>
        </div>
        <Link to="/admin" className="btn btn-outline-light rounded-pill px-4">Dashboard</Link>
      </div>

      {/* SCHEDULING FORM */}
      <div className="card dark-form-card p-4 mb-5 shadow-lg border-0">
        <h4 className="text-white mb-4"><i className="fas fa-calendar-alt text-warning me-2"></i>Create New Show</h4>
        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            
            {/* Movie Dropdown */}
            <div className="col-md-4">
              <label className="text-secondary small">Select Movie</label>
              <select className="form-control admin-input" value={formData.movie_name} onChange={(e) => setFormData({...formData, movie_name: e.target.value})} required>
                <option value="" disabled>Choose a movie...</option>
                {movies.map(m => <option key={m._id} value={m.movie_name}>{m.movie_name}</option>)}
              </select>
            </div>

            {/* Theatre Dropdown */}
            <div className="col-md-4">
              <label className="text-secondary small">Select Theatre</label>
              <select className="form-control admin-input" value={formData.theatre_name} onChange={(e) => setFormData({...formData, theatre_name: e.target.value})} required>
                <option value="" disabled>Choose a theatre...</option>
                {theatres.map(t => <option key={t._id} value={t.theatre_name}>{t.theatre_name} ({t.location})</option>)}
              </select>
            </div>

            {/* Screen Number */}
            <div className="col-md-2">
              <label className="text-secondary small">Screen No.</label>
              <input type="number" min="1" className="form-control admin-input" value={formData.screen_number} onChange={(e) => setFormData({...formData, screen_number: e.target.value})} required />
            </div>

            {/* Price Override */}
            <div className="col-md-2">
              <label className="text-secondary small">Ticket Price (₹)</label>
              <input type="number" className="form-control admin-input" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} required />
            </div>

            {/* Date Picker */}
            <div className="col-md-3">
              <label className="text-secondary small">Date</label>
              <input type="date" className="form-control admin-input" value={formData.show_date} onChange={(e) => setFormData({...formData, show_date: e.target.value})} required />
            </div>

            {/* Time Picker */}
            <div className="col-md-3">
              <label className="text-secondary small">Time</label>
              <input type="time" className="form-control admin-input" value={formData.show_time} onChange={(e) => setFormData({...formData, show_time: e.target.value})} required />
            </div>
            
            <div className="col-md-6 d-flex align-items-end">
              <button type="submit" className="btn btn-warning w-100 fw-bold py-2 rounded-pill text-dark">
                Publish Show to Users
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* SCHEDULED SHOWS TABLE */}
      <div className="table-responsive shadow-lg rounded-3">
        <table className="table table-dark admin-table mb-0">
          <thead>
            <tr>
              <th>Date & Time</th>
              <th>Movie</th>
              <th>Theatre</th>
              <th className="text-center">Screen</th>
              <th className="text-center">Price</th>
              <th className="text-end px-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan="6" className="text-center py-5">Loading Schedule...</td></tr> : 
              shows.length > 0 ? shows.map((show) => {
                
                // Bulletproof Data Mapping
                const mName = show.movie_name || (show.movie_id && typeof show.movie_id === 'object' ? show.movie_id.movie_name : "Unknown Movie");
                const tName = show.theatre_name || (show.theatre_id && typeof show.theatre_id === 'object' ? show.theatre_id.theatre_name : "Unknown Theatre");
                const showPrice = show.ticket_price || show.price || 0; 

                // Date Formatting
                let formattedDate = show.show_date;
                try {
                  const dateObj = new Date(show.show_date);
                  if (!isNaN(dateObj)) {
                    formattedDate = dateObj.toLocaleDateString('en-GB');
                  }
                } catch (e) {
                  // Fallback to original string if parsing fails
                }

                return (
                  <tr key={show._id}>
                    <td>
                      <span className="text-warning fw-bold">{formattedDate}</span>
                      <br/><small className="text-secondary">{show.show_time}</small>
                    </td>
                    <td className="fw-bold">{mName}</td>
                    <td>{tName}</td>
                    <td className="text-center">Screen {show.screen_number}</td>
                    <td className="text-success text-center fw-bold">₹{showPrice}</td>
                    <td className="text-end px-4">
                      <button className="btn btn-outline-danger btn-sm rounded-pill" onClick={() => handleDelete(show._id)}>Cancel Show</button>
                    </td>
                  </tr>
                );
              }) : <tr><td colSpan="6" className="text-center py-5 text-secondary">No shows scheduled yet.</td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ManageShows;