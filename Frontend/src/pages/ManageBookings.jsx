import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import "./Admin.css";

function ManageBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/admin/bookings");
      setBookings(await res.json());
    } catch (err) {
      console.error("Error fetching bookings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchBookings(); }, []);

  const handleDelete = async (id) => {
    if (window.confirm("⚠️ Cancel this booking? This will remove the record entirely.")) {
      try {
        const res = await fetch(`http://localhost:5000/api/admin/bookings/${id}`, { method: "DELETE" });
        if (res.ok) {
          setBookings(bookings.filter((b) => b._id !== id));
        }
      } catch (err) { alert("Failed to cancel booking."); }
    }
  };

  return (
    <div className="container-fluid admin-container min-vh-100 p-5 fade-in">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h2 className="text-info fw-bold mb-0">Transaction Ledger</h2>
          <p className="text-secondary">Monitor all ticket sales and customer bookings</p>
        </div>
        <Link to="/admin" className="btn btn-outline-light rounded-pill px-4">Dashboard</Link>
      </div>

      <div className="table-responsive shadow-lg rounded-3 mt-4">
        <table className="table table-dark admin-table mb-0">
          <thead>
            <tr>
              <th>Date</th>
              <th>Customer</th>
              <th>Movie & Theatre</th>
              <th className="text-center">Seats</th>
              <th className="text-center">Amount</th>
              <th className="text-center">Status</th>
              <th className="text-end px-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? <tr><td colSpan="7" className="text-center py-5">Loading Ledger...</td></tr> : 
              bookings.length > 0 ? bookings.map((booking) => {
                
                // Safety checks
                const customerName = booking.user_id ? booking.user_id.name : "Guest / Deleted User";
                const dateObj = new Date(booking.booking_date);
                const formattedDate = !isNaN(dateObj) ? dateObj.toLocaleDateString('en-GB') : "Unknown Date";

                return (
                  <tr key={booking._id}>
                    <td className="text-info">{formattedDate}</td>
                    <td className="fw-bold">{customerName}</td>
                    <td>
                      <span className="fw-bold">{booking.movie_name}</span><br/>
                      <small className="text-secondary">{booking.theatre_name}</small>
                    </td>
                    <td className="text-center">
                      <span className="badge bg-secondary">{booking.seat_numbers.join(", ")}</span>
                    </td>
                    <td className="text-success text-center fw-bold">₹{booking.total_amount}</td>
                    <td className="text-center">
                      <span className={`badge ${booking.booking_status === 'Confirmed' ? 'bg-success' : 'bg-warning text-dark'}`}>
                        {booking.booking_status}
                      </span>
                    </td>
                    <td className="text-end px-4">
                      <button className="btn btn-outline-danger btn-sm rounded-pill" onClick={() => handleDelete(booking._id)}>Cancel</button>
                    </td>
                  </tr>
                );
              }) : <tr><td colSpan="7" className="text-center py-5 text-secondary">No transactions found.</td></tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ManageBookings;