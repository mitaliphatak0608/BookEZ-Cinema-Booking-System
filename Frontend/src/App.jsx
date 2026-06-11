import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";

// --- COMPONENTS & PAGES ---
import Navbar from "./components/Navbar";
import Home from "./components/Home";
import Login from "./pages/Login"; 
import Signup from "./pages/Signup"; 
import TheatreList from "./pages/TheatreList";
import BookingScreen from "./pages/BookingScreen";
import Payment from "./pages/Payment";
import Ticket from "./pages/Ticket";
import AdminDashboard from "./pages/AdminDashboard"; 
import ManageMovies from "./pages/ManageMovies";
import ManageTheatres from "./pages/ManageTheatres";
import ManageShows from "./pages/ManageShows";
import ManageBookings from "./pages/ManageBookings";
import ManageUsers from "./pages/ManageUsers";

function AppContent({ globalSearch, setGlobalSearch, selectedCity, setSelectedCity }) {
  const location = useLocation();
  
  // Logic: Hide Navbar on Login, Signup, and Admin Dashboard (Admin has its own nav)
  const isAuthPage = location.pathname === "/login" || location.pathname === "/signup";
  const isAdminPage = location.pathname.startsWith("/admin");

  // --- SHARED LOCATION DETECTION LOGIC ---
  const handleAutoLocation = (callback = null) => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
            );
            const data = await response.json();
            const city = data.address.city || data.address.town || data.address.village || data.address.suburb || data.address.state_district;

            if (city) {
              setSelectedCity(city);
              if (callback) callback(); 
              alert(`Location detected: ${city}`);
            }
          } catch (error) {
            console.error("Location Error:", error);
            alert("Failed to detect city name.");
          }
        },
        () => alert("Please enable location settings in your browser.")
      );
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  };

  return (
    <>
      {/* Navbar visible only for logged-in users, non-admin pages */}
      {!isAuthPage && !isAdminPage && (
        <Navbar 
          onSearch={setGlobalSearch} 
          onCityChange={setSelectedCity} 
          handleAutoLocation={handleAutoLocation}
        />
      )}
      
      <Routes>
        {/* Redirect Root to Login */}
        <Route path="/" element={<Navigate to="/login" />} />
        
        {/* Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        
        {/* User Routes */}
        <Route 
          path="/home" 
          element={
            <Home 
              searchTerm={globalSearch} 
              onCityChange={setSelectedCity} 
              handleAutoLocation={handleAutoLocation} 
            />
          } 
        />
        <Route path="/theatres" element={<TheatreList selectedCity={selectedCity} />} />
        <Route path="/booking/:showId" element={<BookingScreen />} />        
        <Route path="/payment" element={<Payment />} />
        <Route path="/ticket" element={<Ticket />} />

        {/* Admin Routes */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/manage-movies" element={<ManageMovies />} />
        <Route path="/admin/manage-theatres" element={<ManageTheatres />} />
        <Route path="/admin/manage-shows" element={<ManageShows />} />
        <Route path="/admin/manage-bookings" element={<ManageBookings />} />
        <Route path="/admin/manage-users" element={<ManageUsers />} />
        
        {/* Catch-all: Redirect unknown routes to home */}
        <Route path="*" element={<Navigate to="/home" />} />
      </Routes>
    </>
  );
}

function App() {
  const [globalSearch, setGlobalSearch] = useState("");
  const [selectedCity, setSelectedCity] = useState("Chh Sambhajinagar");

  // Persist city selection in local storage so it doesn't reset on refresh
  useEffect(() => {
    const savedCity = localStorage.getItem("userCity");
    if (savedCity) setSelectedCity(savedCity);
  }, []);

  useEffect(() => {
    localStorage.setItem("userCity", selectedCity);
  }, [selectedCity]);

  return (
    <Router>
      <AppContent 
        globalSearch={globalSearch} 
        setGlobalSearch={setGlobalSearch}
        selectedCity={selectedCity}
        setSelectedCity={setSelectedCity}
      />
    </Router>
  );
}

export default App;