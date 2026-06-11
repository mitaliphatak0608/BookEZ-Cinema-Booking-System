import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import Chart from "chart.js/auto";
import "./Admin.css";

function AdminDashboard() {
  const [stats, setStats] = useState({
    bookingsCount: 0,
    moviesCount: 0,
    theatresCount: 0,
    totalRevenue: 0,
    revenueByMovie: [], 
  });

  const [activeTab, setActiveTab] = useState("revenue");
  const mainChartRef = useRef(null);
  const chartInstance = useRef(null);

  useEffect(() => {
    fetch("http://localhost:5000/api/admin/stats")
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(err => console.error("Error fetching stats:", err));
  }, []);

  useEffect(() => {
    if (chartInstance.current) chartInstance.current.destroy();

    if (mainChartRef.current) {
      let config = {};

      switch (activeTab) {
        case "revenue":
          config = {
            type: "bar",
            data: {
              labels: stats.revenueByMovie?.length > 0 ? stats.revenueByMovie.map(m => m.name) : ["No Data"],
              datasets: [{
                label: "Revenue (₹)",
                data: stats.revenueByMovie?.length > 0 ? stats.revenueByMovie.map(m => m.revenue) : [0],
                backgroundColor: "rgba(220, 53, 69, 0.7)",
                borderColor: "#dc3545",
                borderWidth: 2
              }]
            }
          };
          break;
        case "bookings":
          config = {
            type: "pie",
            data: {
              labels: ["Chh Sambhajinagar", "Mumbai", "Pune", "Delhi"],
              datasets: [{
                data: [stats.bookingsCount * 0.4, stats.bookingsCount * 0.3, stats.bookingsCount * 0.2, stats.bookingsCount * 0.1],
                backgroundColor: ["#dc3545", "#ffc107", "#0dcaf0", "#6610f2"],
                borderWidth: 0
              }]
            }
          };
          break;
        case "movies":
          config = {
            type: "doughnut",
            data: {
              labels: ["Action", "Drama", "Comedy", "Sci-Fi"],
              datasets: [{
                data: [4, 3, 2, 1], // The original distribution placeholder
                backgroundColor: ["#fd7e14", "#20c997", "#d63384", "#0d6efd"],
                hoverOffset: 10
              }]
            }
          };
          break;
        case "theatres":
          config = {
            type: "polarArea",
            data: {
              labels: ["Multiplex", "Single Screen", "IMAX"],
              datasets: [{
                data: [stats.theatresCount * 0.6, stats.theatresCount * 0.3, stats.theatresCount * 0.1],
                backgroundColor: ["rgba(13, 110, 253, 0.5)", "rgba(25, 135, 84, 0.5)", "rgba(255, 193, 7, 0.5)"]
              }]
            }
          };
          break;
        default:
          break;
      }

      chartInstance.current = new Chart(mainChartRef.current, {
        ...config,
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom', labels: { color: "white", padding: 20 } } },
          scales: (activeTab === "revenue") ? {
            y: { ticks: { color: "white", stepSize: 1 }, grid: { color: "rgba(255,255,255,0.1)" } },
            x: { ticks: { color: "white" }, grid: { display: false } }
          } : { x: { display: false }, y: { display: false } }
        }
      });
    }

    return () => chartInstance.current?.destroy();
  }, [activeTab, stats]);

  return (
    <div className="container-fluid admin-container p-5 fade-in">
      <div className="d-flex justify-content-between align-items-center mb-5">
        <h1 className="admin-title text-center text-danger mb-0">Control Center</h1>
<Link to="/login" className="btn btn-outline-light rounded-pill px-4">Exit Admin</Link>
      </div>

      {/* INTERACTIVE CARDS */}
      <div className="row justify-content-center g-4 mb-5 text-center">
        <div className="col-md-3 col-sm-6" onClick={() => setActiveTab("revenue")} style={{ cursor: "pointer" }}>
          <div className={`admin-card h-100 ${activeTab === "revenue" ? "active-glow" : ""}`}>
            <div className="stat-icon"><i className="fas fa-wallet"></i></div>
            <h6 className="text-secondary small">REVENUE</h6>
            <h4 className="fw-bold">₹{stats.totalRevenue.toLocaleString()}</h4>
          </div>
        </div>
        
        <div className="col-md-3 col-sm-6" onClick={() => setActiveTab("bookings")} style={{ cursor: "pointer" }}>
          <div className={`admin-card h-100 ${activeTab === "bookings" ? "active-glow" : ""}`}>
            <div className="stat-icon text-warning"><i className="fas fa-ticket-alt"></i></div>
            <h6 className="text-secondary small">BOOKINGS</h6>
            <h4 className="fw-bold">{stats.bookingsCount}</h4>
          </div>
        </div>

        <div className="col-md-3 col-sm-6" onClick={() => setActiveTab("movies")} style={{ cursor: "pointer" }}>
          <div className={`admin-card h-100 ${activeTab === "movies" ? "active-glow" : ""}`}>
            <div className="stat-icon text-info"><i className="fas fa-film"></i></div>
            <h6 className="text-secondary small">MOVIES</h6>
            <h4 className="fw-bold">{stats.moviesCount}</h4>
          </div>
        </div>
        
        <div className="col-md-3 col-sm-6" onClick={() => setActiveTab("theatres")} style={{ cursor: "pointer" }}>
          <div className={`admin-card h-100 ${activeTab === "theatres" ? "active-glow" : ""}`}>
            <div className="stat-icon text-success"><i className="fas fa-building"></i></div>
            <h6 className="text-secondary small">THEATRES</h6>
            <h4 className="fw-bold">{stats.theatresCount}</h4>
          </div>
        </div>
      </div>

      {/* MAIN ANALYSIS VIEW */}
      <div className="row mb-5">
        <div className="col-12">
          <div className="admin-card py-4 shadow-lg" style={{ minHeight: "500px" }}>
            <h4 className="text-center mb-4 text-white">
              <span className={`text-uppercase ${
                  activeTab === 'revenue' ? 'text-danger' : 
                  activeTab === 'bookings' ? 'text-warning' : 
                  activeTab === 'theatres' ? 'text-success' : 'text-info'
              }`}>
                  {activeTab}
              </span> INSIGHTS
            </h4>
            <div style={{ height: "350px", position: "relative" }}>
              <canvas ref={mainChartRef}></canvas>
            </div>
          </div>
        </div>
      </div>

      {/* QUICK ACTIONS */}
      <div className="d-flex gap-3 justify-content-center flex-wrap">
        <Link to="/admin/manage-movies" className="action-btn"><i className="fas fa-film"></i> Manage Movies</Link>
        <Link to="/admin/manage-theatres" className="action-btn"><i className="fas fa-building"></i> Manage Theatres</Link>
        <Link to="/admin/manage-shows" className="action-btn"><i className="fas fa-calendar-alt"></i> Manage Shows</Link>
        <Link to="/admin/manage-bookings" className="action-btn"><i className="fas fa-receipt"></i> Bookings</Link>
        <Link to="/admin/manage-users" className="action-btn"><i className="fas fa-users"></i> Users</Link>
      </div>
      
    </div>
  );
}

export default AdminDashboard;