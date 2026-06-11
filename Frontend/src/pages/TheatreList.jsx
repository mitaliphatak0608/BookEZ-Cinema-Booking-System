import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./Theatre.css";

function TheatreList({ selectedCity }) {
  const navigate = useNavigate();
  const location = useLocation();
  const selectedMovieId = location.state?.selectedMovieId; 

  // 1. Date Generation Logic
  const generateUpcomingDates = () => {
    const dates = [];
    for (let i = 0; i < 4; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      dates.push(d);
    }
    return dates;
  };

  const upcomingDates = generateUpcomingDates();
  
  const formatDateForBackend = (dateObj) => {
    return dateObj.toISOString().split('T')[0]; // Returns YYYY-MM-DD
  };

  const [selectedDate, setSelectedDate] = useState(formatDateForBackend(upcomingDates[0]));
  const [cityTheatres, setCityTheatres] = useState([]);
  const [loading, setLoading] = useState(true);

  // 2. Fetch Logic
  useEffect(() => {
    const fetchTheatres = async () => {
      if (!selectedCity || !selectedMovieId) return;

      setLoading(true);
      try {
        // We encode the city to handle spaces in names correctly
        const cityParam = encodeURIComponent(selectedCity);
        const url = `http://localhost:5000/api/theatres/${cityParam}?movieId=${selectedMovieId}&date=${selectedDate}`;
        
        const res = await fetch(url);
        const data = await res.json();
        setCityTheatres(data);
      } catch (err) {
        console.error("Fetch Error:", err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchTheatres();
  }, [selectedCity, selectedMovieId, selectedDate]);

  if (!selectedMovieId) {
    return (
      <div className="theatre-container text-center pt-5">
        <h3 className="text-white">Please select a movie first</h3>
        <button className="btn btn-danger mt-3" onClick={() => navigate("/home")}>Go to Home</button>
      </div>
    );
  }

  return (
    <div className="theatre-container">
      <button className="back-to-home-btn" onClick={() => navigate("/home")}>
        ← Back to Movies
      </button>

      <h2 className="text-center text-white mb-2">Theatres in {selectedCity}</h2>

      {/* DATE SELECTOR */}
      <div className="date-selector-bar d-flex justify-content-center gap-3 mb-5 mt-4 flex-wrap">
        {upcomingDates.map((dateObj, index) => {
          const backendDateString = formatDateForBackend(dateObj);
          const isSelected = selectedDate === backendDateString;
          
          return (
            <button 
              key={index}
              onClick={() => setSelectedDate(backendDateString)}
              className="date-btn"
              style={{
                backgroundColor: isSelected ? "#dc3545" : "rgba(255,255,255,0.05)",
                border: isSelected ? "2px solid #dc3545" : "1px solid rgba(255,255,255,0.1)",
                color: isSelected ? "white" : "#aaa"
              }}
            >
              <div className="day-name">{index === 0 ? "TODAY" : dateObj.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase()}</div>
              <div className="day-num">{dateObj.getDate()}</div>
              <div className="month-name">{dateObj.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}</div>
            </button>
          );
        })}
      </div>

      {/* THEATRE LIST */}
      {loading ? (
        <div className="text-white text-center mt-5"><h5>Scanning for Shows...</h5></div>
      ) : cityTheatres.length > 0 ? (
        cityTheatres.map((theatre) => (
          <div key={theatre.id} className="theatre-card">
            <div className="theatre-info">
              <h5 className="theatre-title">{theatre.name}</h5>
              <p className="theatre-sub"><i className="fas fa-map-marker-alt me-2"></i>{selectedCity} | M-Ticket Available</p>
            </div>
            
            <div className="show-times">
              {theatre.shows.map((show) => (
                <button 
                  key={show._id} 
                  className="time-btn"
                  onClick={() => navigate(`/booking/${show._id}`)}
                >
                  {show.show_time}
                </button>
              ))}
            </div>
          </div>
        ))
      ) : (
        <div className="text-center text-white mt-5 pt-5">
          <h4 className="opacity-50">No shows found for this movie on {new Date(selectedDate).toDateString()}</h4>
          <p className="text-secondary">Try selecting a different date or city.</p>
        </div>
      )}
    </div>
  );
}

export default TheatreList;