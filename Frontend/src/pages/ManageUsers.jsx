import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./Admin.css";

function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/admin/users");
      setUsers(await res.json());
    } catch (err) {
      console.error("Error fetching users:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleDelete = async (id, role) => {
    if (role === 'admin') {
      alert("❌ You cannot delete another Admin account from here!");
      return;
    }
    if (window.confirm("⚠️ Are you sure you want to ban/remove this user?")) {
      try {
        const res = await fetch(`http://localhost:5000/api/admin/users/${id}`, { method: "DELETE" });
        if (res.ok) {
          setUsers(users.filter((u) => u._id !== id));
        }
      } catch (err) { alert("Failed to remove user."); }
    }
  };

  return (
    <div className="container-fluid admin-container min-vh-100 p-5 fade-in">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          {/* Using custom inline purple color for variety */}
          <h2 className="fw-bold mb-0" style={{ color: "#d63384" }}>User Directory</h2>
          <p className="text-secondary">Manage customer accounts and access</p>
        </div>
        <Link to="/admin" className="btn btn-outline-light rounded-pill px-4">Dashboard</Link>
      </div>

      <div className="table-responsive shadow-lg rounded-3 mt-4">
        <table className="table table-dark admin-table mb-0">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Location</th>
              <th className="text-center">Role</th>
              <th className="text-end px-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan="6" className="text-center py-5">Loading Directory...</td></tr> : 
              users.length > 0 ? users.map((user) => (
                <tr key={user._id}>
                  <td className="fw-bold">{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.phone}</td>
                  <td>{user.location}</td>
                  <td className="text-center">
                    <span className={`badge ${user.role === 'admin' ? 'bg-danger' : 'bg-primary'}`}>
                      {user.role.toUpperCase()}
                    </span>
                  </td>
                  <td className="text-end px-4">
                    <button 
                      className="btn btn-outline-danger btn-sm rounded-pill" 
                      onClick={() => handleDelete(user._id, user.role)}
                      disabled={user.role === 'admin'} // Prevents admins from deleting admins
                    >
                      Ban User
                    </button>
                  </td>
                </tr>
              )) : <tr><td colSpan="6" className="text-center py-5 text-secondary">No users found.</td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ManageUsers;