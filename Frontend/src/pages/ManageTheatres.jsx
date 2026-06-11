import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./Admin.css"; 

function ManageTheatres() {
  const [theatres, setTheatres] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // 1. Match state keys to your actual DB schema
  const [formData, setFormData] = useState({
    theatre_name: "",
    location: "",
    total_screens: 1
  });

  const fetchTheatres = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/theatres");
      const data = await res.json();
      setTheatres(data);
    } catch (err) {
      console.error("Error fetching theatres:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTheatres(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:5000/api/admin/theatres", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData), // Now sending theatre_name, location, total_screens
      });

      if (res.ok) {
        alert("🎉 Theatre registered successfully!");
        fetchTheatres(); 
        setFormData({ theatre_name: "", location: "", total_screens: 1 });
      } else {
        const errorData = await res.json();
        alert(`Failed: ${errorData.message || "Check backend console"}`);
      }
    } catch (err) {
      alert("Network error: Could not connect to backend.");
    }
  };

  return (
    <div className="container-fluid admin-container min-vh-100 p-5 fade-in">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="text-success fw-bold mb-0">Theatre Network</h2>
        <Link to="/admin" className="btn btn-outline-light rounded-pill px-4">Dashboard</Link>
      </div>

      <div className="card dark-form-card p-4 mb-5 shadow-lg border-0">
        <h4 className="text-white mb-4">Register New Theatre</h4>
        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-md-5">
              <label className="text-secondary small">Theatre Name</label>
              <input 
                type="text" 
                className="form-control admin-input" 
                value={formData.theatre_name} 
                onChange={(e) => setFormData({...formData, theatre_name: e.target.value})} 
                required 
              />
            </div>
            
            <div className="col-md-4">
              <label className="text-secondary small">City Location</label>
              <select 
                className="form-control admin-input" 
                value={formData.location} 
                onChange={(e) => setFormData({...formData, location: e.target.value})} 
                required
              >
                <option value="" disabled>Select City...</option>
                <option value="Chh Sambhajinagar">Chh Sambhajinagar</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Pune">Pune</option>
                <option value="Delhi">Delhi</option>
              </select>
            </div>

            <div className="col-md-3">
              <label className="text-secondary small">Screens</label>
              <input 
                type="number" 
                className="form-control admin-input" 
                value={formData.total_screens} 
                onChange={(e) => setFormData({...formData, total_screens: e.target.value})} 
                required 
              />
            </div>
            
            <div className="col-12 mt-4 text-end">
              <button type="submit" className="btn btn-success fw-bold px-5 py-2 rounded-pill">
                Register Theatre
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Table logic (using theatre_name and location) */}
      <div className="table-responsive shadow-lg rounded-3">
        <table className="table table-dark admin-table mb-0">
          <thead>
            <tr>
              <th>Name</th>
              <th>Location</th>
              <th className="text-center">Screens</th>
              <th className="text-end px-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {!loading && theatres.map((t) => (
              <tr key={t._id}>
                <td className="fw-bold">{t.theatre_name}</td>
                <td><span className="badge bg-secondary">{t.location}</span></td>
                <td className="text-center">{t.total_screens}</td>
                <td className="text-end px-4">
                  <button className="btn btn-outline-danger btn-sm rounded-pill" onClick={() => {/* delete logic */}}>
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ManageTheatres;