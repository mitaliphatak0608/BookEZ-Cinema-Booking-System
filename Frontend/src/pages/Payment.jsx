import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./Payment.css";

function Payment() {
  const location = useLocation();
  const navigate = useNavigate();

  // Provide defaults for every property to avoid "undefined" errors
  const { 
    seats = [], 
    // Look for 'total', then 'totalAmount', then default to 0
    total = location.state?.total || location.state?.totalAmount || 0, 
    movieTitle = "Movie", 
    theatreName = "Theatre",
    bookingId = null 
  } = location.state || {}; 

  const [method, setMethod] = useState("upi");
  const [formData, setFormData] = useState({
    upiId: "",
    cardNumber: "",
    expiry: "",
    cvv: "",
    cardName: ""
  });

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePay = async (e) => {
    e.preventDefault(); // Prevents the page from refreshing

    // --- SAFETY CHECK: Prevent crash if page was refreshed ---
    if (!bookingId) {
      alert("Session expired or missing booking ID. Please start the booking over.");
      navigate("/home");
      return;
    }
    
    // --- MANUAL VALIDATION CHECK ---
    if (method === 'upi' && !formData.upiId) {
      alert("Please enter a valid UPI ID before paying.");
      return;
    }
    if (method === 'card' && (!formData.cardNumber || !formData.cvv || !formData.expiry || !formData.cardName)) {
      alert("Please fill in all your Card details before paying.");
      return;
    }

    const user = JSON.parse(localStorage.getItem("user"));

    // Prepare data to pass forward to the Ticket page
    const finalTicketData = {
      bookingId: bookingId,
      seats: seats,
      total: total,
      movieTitle: movieTitle,
      theatreName: theatreName,
      date: location.state?.date || new Date().toLocaleDateString(),
      time: location.state?.time || "10:30 PM", 
      transactionId: "TNX-" + Math.random().toString(36).substr(2, 9).toUpperCase()
    };

    try {
      const response = await fetch("http://localhost:5000/api/record-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...finalTicketData,
          userId: user?._id || user?.id,
          method: method,
          location: user?.location || "Unknown",
          amount: total // <--- CRITICAL FIX: The backend expects 'amount'
        })
      });

      if (response.ok) {
        // SUCCESS: Go to ticket
        navigate("/ticket", { state: finalTicketData });
      } else {
        // SILENT ERROR CATCHER: Tell the user exactly why the DB rejected it
        const errorData = await response.json();
        alert(`Backend Error: ${errorData.error || "Failed to save payment"}`);
        console.error("Backend Error Data:", errorData);
      }
    } catch (err) {
      alert("Network Error: Could not reach the Node.js server. Is it running?");
      console.error(err);
    }
  };

  return (
    <div className="payment-container">
      <div className="payment-box">
        <div className="payment-header">
          <h3>Secure Checkout</h3>
          <p>{movieTitle} @ {theatreName}</p>
        </div>

     <div className="bill-summary p-3 rounded bg-secondary bg-opacity-10 mb-4">
  <h6 className="text-white border-bottom pb-2">Order Summary</h6>
  
  <div className="d-flex justify-content-between small mb-1">
    <span>Ticket Amount ({seats.length} seats)</span>
    <span>₹{total - (seats.length * 25) - ((seats.length * 25) * 0.18)}</span> 
    {/* Note: In a real app, pass the breakdown via location.state to avoid complex math here */}
  </div>

  <div className="d-flex justify-content-between small mb-1">
    <span>Convenience Fee (Transparent)</span>
    <span>₹{(seats.length * 25)}</span>
  </div>

  <div className="d-flex justify-content-between small mb-3">
    <span>GST @ 18%</span>
    <span>₹{((seats.length * 25) * 0.18).toFixed(2)}</span>
  </div>

  <div className="d-flex justify-content-between fw-bold border-top pt-2" style={{ fontSize: '1.2rem' }}>
    <span>Total Payable</span>
    <span className="text-danger">₹{total}</span>
  </div>
</div>

        <form onSubmit={handlePay}>
          <label className="section-label">Select Payment Method</label>
          <div className="payment-options">
            <div className={`option ${method === 'upi' ? 'active' : ''}`} onClick={() => setMethod('upi')}>
              <i className="fas fa-mobile-alt"></i> UPI (GPay/PhonePe)
            </div>
            <div className={`option ${method === 'card' ? 'active' : ''}`} onClick={() => setMethod('card')}>
              <i className="fas fa-credit-card"></i> Card (Visa/Mastercard)
            </div>
          </div>

          {/* DYNAMIC FORM FIELDS */}
          <div className="method-details-box">
            {method === "upi" && (
              <div className="input-group fade-in">
                <label>Enter UPI ID</label>
                <input 
                  type="text" 
                  name="upiId"
                  placeholder="username@bankid" 
                  value={formData.upiId}
                  onChange={handleInputChange}
                  required 
                />
                <small>Ex: name@okaxis, name@paytm</small>
              </div>
            )}

            {method === "card" && (
              <div className="card-fields fade-in">
                <div className="input-group">
                  <label>Cardholder Name</label>
                  <input type="text" name="cardName" placeholder="John Doe" onChange={handleInputChange} required />
                </div>
                <div className="input-group">
                  <label>Card Number</label>
                  <input type="text" name="cardNumber" placeholder="xxxx xxxx xxxx xxxx" maxLength="16" onChange={handleInputChange} required />
                </div>
                <div className="row">
                  <div className="input-group half">
                    <label>Expiry (MM/YY)</label>
                    <input type="text" name="expiry" placeholder="MM/YY" maxLength="5" onChange={handleInputChange} required />
                  </div>
                  <div className="input-group half">
                    <label>CVV</label>
                    <input type="password" name="cvv" placeholder="***" maxLength="3" onChange={handleInputChange} required />
                  </div>
                </div>
              </div>
            )}
          </div>

          <button type="submit" className="pay-btn">
            PROCEED TO PAY ₹{total}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Payment;