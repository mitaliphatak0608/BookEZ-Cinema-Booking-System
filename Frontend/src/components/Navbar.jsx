import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

function Navbar({ onSearch, onCityChange }) {
  const navigate = useNavigate();
  const [isDetecting, setIsDetecting] = useState(false);

  const handleAutoLocation = () => {
    if ("geolocation" in navigator) {
      setIsDetecting(true);
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;

          try {
            // Reverse Geocoding using OpenStreetMap
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
            );
            const data = await response.json();

            // Extract city from the address object
            const city =
              data.address.city ||
              data.address.town ||
              data.address.village ||
              data.address.suburb ||
              data.address.state_district;

            if (city) {
              // We call the prop function to update the global state in App.js
              onCityChange(city);
              alert(`Location detected: ${city}`);
            } else {
              alert("Could not determine city name. Please select manually.");
            }
          } catch (error) {
            console.error("Error detecting location:", error);
            alert("Failed to reach location service.");
          } finally {
            setIsDetecting(false);
          }
        },
        (error) => {
          setIsDetecting(false);
          if (error.code === 1) {
            alert("Location access denied. Please enable it in browser settings.");
          } else {
            alert("Location unavailable.");
          }
        }
      );
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-4 py-3 shadow border-bottom border-secondary">
      <div className="container-fluid">
        {/* LOGO */}
        <Link className="navbar-brand text-danger fw-bold fs-3" to="/home">
          BookEZ
        </Link>

        <div className="d-flex ms-auto gap-3 align-items-center">
          {/* SEARCH BAR */}
          <div className="position-relative">
            <input
              type="text"
              className="form-control bg-dark text-white border-secondary ps-4"
              placeholder="Search Movies..."
              onChange={(e) => onSearch(e.target.value)}
              style={{ minWidth: "250px", borderRadius: "20px" }}
            />
          </div>

          {/* AUTO-DETECT BUTTON */}
          <button
            className={`btn ${isDetecting ? "btn-secondary" : "btn-outline-info"} btn-sm fw-bold`}
            onClick={handleAutoLocation}
            disabled={isDetecting}
            title="Auto-detect location"
            style={{ borderRadius: "20px", padding: "8px 15px" }}
          >
            {isDetecting ? (
              <span className="spinner-border spinner-border-sm me-2"></span>
            ) : (
              <i className="fas fa-location-arrow me-2"></i>
            )}
            {isDetecting ? "Detecting..." : "Auto-Detect"}
          </button>

          {/* CITY DROPDOWN */}
          <div className="d-flex align-items-center gap-2">
            <select
              className="form-select bg-dark text-white border-secondary fw-bold"
              onChange={(e) => onCityChange(e.target.value)}
              style={{ cursor: "pointer", minWidth: "180px", borderRadius: "20px" }}
            >
              <option value="Chh Sambhajinagar">📍 Chh Sambhajinagar</option>
              <option value="Pune">📍 Pune</option>
              <option value="Mumbai">📍 Mumbai</option>
              <option value="Delhi">📍 Delhi</option>
              <option value="Bangalore">📍 Bangalore</option>
            </select>
          </div>

          {/* LOGOUT BUTTON */}
          <button
            className="btn btn-danger fw-bold px-4"
            onClick={handleLogout}
            style={{ borderRadius: "20px" }}
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;