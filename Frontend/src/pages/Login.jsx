import React, { useState } from "react";
import "./Auth.css";
import { useNavigate, Link } from "react-router-dom";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        // Store user data (including role) in localStorage
        localStorage.setItem("user", JSON.stringify(data));
        
        // --- ROLE BASED REDIRECTION ---
        if (data.role === "admin") {
          alert(`Welcome to Admin Panel, ${data.name}!`);
          navigate("/admin");
        } else {
          alert(`Welcome back, ${data.name}!`);
          // Navigate to home and trigger the location pop-up
          navigate("/home", { state: { justLoggedIn: true } });
        }
      } else {
        setError(data.message || "Invalid Email or Password.");
      }
    } catch (err) {
      setError("Server connection failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2 className="text-center mb-4 text-danger fw-bold">BookEZ Login</h2>

        {error && <div className="alert alert-danger text-center">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="text-white">Email Address</label>
            <input
              type="email"
              className="form-control"
              placeholder="example@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="text-white">Password</label>
            <input
              type="password"
              className="form-control"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-danger w-100 mt-3 py-2 fw-bold" disabled={loading}>
            {loading ? "Verifying..." : "Login to BookEZ"}
          </button>

          <p className="text-center mt-4 text-secondary">
            New to BookEZ? <Link to="/signup" className="text-danger fw-bold">Create an Account</Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Login;