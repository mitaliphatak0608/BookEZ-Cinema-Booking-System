import React, { useState } from "react";
import "./Auth.css";
import { useNavigate, Link } from "react-router-dom";

function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("user");
  const [adminSecret, setAdminSecret] = useState(""); // State for Secret Key
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // --- Basic Validations ---
    if (password.length < 8) return setError("Password must be at least 8 characters.");
    if (password !== confirmPassword) return setError("Passwords do not match!");
    if (!/^[0-9]{10}$/.test(phone)) return setError("Invalid 10-digit phone number.");

    setLoading(true);
    try {
      const response = await fetch("http://localhost:5000/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          location: city,
          phone,
          password,
          role,
          adminSecret: role === "admin" ? adminSecret : null // Send secret if admin
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("Account created successfully!");
        navigate("/login");
      } else {
        setError(data.message || "Signup failed.");
      }
    } catch (err) {
      setError("Server connection failed. Is your Backend running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box" style={{ maxWidth: "500px" }}>
        <h2 className="text-center mb-4 text-danger fw-bold">Join BookEZ</h2>

        {error && <div className="alert alert-danger text-center py-2">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="text-white small">Full Name</label>
            <input type="text" className="form-control" required onChange={(e) => setName(e.target.value)} />
          </div>

          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="text-white small">Email</label>
              <input type="email" className="form-control" required onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="col-md-6 mb-3">
              <label className="text-white small">Phone</label>
              <input type="tel" className="form-control" required maxLength="10" onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} />
            </div>
          </div>

          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="text-white small">City</label>
              <select className="form-select" required onChange={(e) => setCity(e.target.value)}>
                <option value="">Select City</option>
                <option value="Chh Sambhajinagar">Chh Sambhajinagar</option>
                <option value="Mumbai">Mumbai</option>
                <option value="Pune">Pune</option>
                <option value="Delhi">Delhi</option>
              </select>
            </div>
            <div className="col-md-6 mb-3">
              <label className="text-white small">Register as</label>
              <select className="form-select bg-dark text-white border-secondary" value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="user">User (Viewer)</option>
                <option value="admin">Admin (Manager)</option>
              </select>
            </div>
          </div>

          {/* HIDDEN ADMIN SECRET FIELD - Only shows if 'Admin' is selected */}
          {role === "admin" && (
            <div className="mb-3 animate__animated animate__fadeIn">
              <label className="text-warning small fw-bold">Admin Verification Key</label>
              <input 
                type="password" 
                className="form-control border-warning shadow-sm" 
                placeholder="Enter secret master key" 
                value={adminSecret}
                onChange={(e) => setAdminSecret(e.target.value)}
                required
              />
            </div>
          )}

          <div className="mb-3">
            <label className="text-white small">Password</label>
            <input type="password" className="form-control" required onChange={(e) => setPassword(e.target.value)} />
          </div>

          <div className="mb-3">
            <label className="text-white small">Confirm Password</label>
            <input type="password" className="form-control" required onChange={(e) => setConfirmPassword(e.target.value)} />
          </div>

          <button className="btn btn-danger w-100 fw-bold py-2 mt-2" type="submit" disabled={loading}>
            {loading ? "Creating Account..." : "Sign Up"}
          </button>

          <p className="text-center mt-3 text-secondary small">
            Already a member? <Link to="/login" className="text-danger fw-bold">Login here</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Signup;