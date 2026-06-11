import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Seat from "../components/Seat"; 
import Theater3D from "../components/Theater3D";
import "./Booking.css";

const BookingScreen = () => {
  const { showId } = useParams();
  const navigate = useNavigate();

  // --- 1. STATE MANAGEMENT ---
  const [config, setConfig] = useState(null); 
  const [movieDetails, setMovieDetails] = useState({ title: "", time: "", date: "" });
  const [occupiedSeats, setOccupiedSeats] = useState([]); 
  const [selectedSeats, setSelectedSeats] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("2D");

  // --- 2. FETCH DATA ---
  useEffect(() => {
    const fetchBookingData = async () => {
      if (!showId || showId === "undefined") return;
      try {
        const response = await fetch(`http://localhost:5000/api/show-details/${showId}`);
        const data = await response.json();
        
        if (data.theatre) {
          setConfig(data.theatre); 
          setOccupiedSeats(data.bookedSeatNumbers || []);
          setMovieDetails({
            title: data.movie_name, 
            time: data.show_time,   
            date: new Date().toLocaleDateString()
          });
        }
      } catch (error) {
        console.error("Fetch Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchBookingData();
  }, [showId]);

  // --- 3. HELPER FUNCTIONS (Defined before use to avoid Initialization Error) ---
  
  const toggleSeat = (seatId) => {
    setSelectedSeats((prev) => 
      prev.includes(seatId) ? prev.filter(id => id !== seatId) : [...prev, seatId]
    );
  };

  const getPriceBreakdown = () => {
    if (!config || selectedSeats.length === 0) {
      return { subtotal: 0, totalConvFee: 0, gst: 0, grandTotal: 0 };
    }
    
    // Calculate Base Price
    const subtotal = selectedSeats.reduce((sum, seatId) => {
      const prefix = seatId.split('-')[0];
      const section = config.sections.find(sec => sec.prefix === prefix);
      return sum + (section ? section.price : 0);
    }, 0);

    const convFeePerTicket = 15; // Transparent Fee
    const totalConvFee = selectedSeats.length * convFeePerTicket;
    const gst = totalConvFee * 0.18; // 18% GST on Convenience Fee
    const grandTotal = subtotal + totalConvFee + gst;

    return { subtotal, totalConvFee, gst, grandTotal };
  };

  const handleConfirmBooking = async () => {
    const savedUser = localStorage.getItem("user");
    const user = savedUser ? JSON.parse(savedUser) : null;

    if (!user) {
      alert("Please login to proceed.");
      navigate("/login");
      return;
    }

    const { grandTotal } = getPriceBreakdown();

    const bookingPayload = {
      userId: user.id || user._id,
      showId: showId,
      movieTitle: movieDetails.title,
      theatreName: config.theatre_name,
      selectedSeats: selectedSeats,
      totalAmount: grandTotal, 
    };

    try {
      const res = await fetch("http://localhost:5000/api/confirm-booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingPayload)
      });

      const result = await res.json();
      if (res.ok) {
        navigate("/payment", {
          state: {
            bookingId: result.bookingId, 
            seats: selectedSeats,
            total: grandTotal,
            movieTitle: movieDetails.title,
            theatreName: config.theatre_name,
            time: movieDetails.time,
            date: movieDetails.date
          }
        });
      }
    } catch (err) {
      alert("Server error. Could not create booking.");
    }
  };

  const renderLayout2D = (rows, cols, prefix) => {
    let layout = [];
    for (let r = 0; r < rows; r++) {
      let rowSeats = [];
      const rowLetter = String.fromCharCode(65 + r);
      for (let c = 1; c <= cols; c++) {
        const id = `${prefix}-${rowLetter}-${c}`; 
        const status = occupiedSeats.includes(id) ? "occupied" : 
                       selectedSeats.includes(id) ? "selected" : "available";
        rowSeats.push(
            <Seat key={id} id={id} status={status} onSelect={() => toggleSeat(id)} />
        );
      }
      layout.push(<div className="seat-row" key={r}>{rowSeats}</div>);
    }
    return layout;
  };

  // --- 4. DATA CALCULATION & GUARD CLAUSES ---
  const { subtotal, totalConvFee, gst, grandTotal } = getPriceBreakdown();

  if (loading) return <div className="text-white text-center mt-5"><h5>Loading Cinema...</h5></div>;
  if (!config) return <div className="text-white text-center mt-5"><h5>Show details not found.</h5></div>;

  // --- 5. RENDER JSX ---
  return (
    <div className="booking-container pb-5">
      <div className="text-center mb-4 pt-4">
        <h2 className="text-danger fw-bold">{movieDetails.title}</h2>
        <h5 className="text-secondary">{config.theatre_name} | {movieDetails.time}</h5>
        
        <div className="btn-group mt-3 shadow">
          <button className={`btn px-4 ${viewMode === '2D' ? 'btn-danger' : 'btn-outline-danger'}`} onClick={() => setViewMode("2D")}>📋 2D Grid</button>
          <button className={`btn px-4 ${viewMode === '3D' ? 'btn-danger' : 'btn-outline-danger'}`} onClick={() => setViewMode("3D")}>🎮 Interactive 3D</button>
        </div>
      </div>

      <div className="container" style={{ minHeight: "550px" }}>
        {viewMode === "2D" ? (
          <div className="fade-in">
            <div className="screen-indicator">SCREEN THIS WAY</div>
            {config.sections.map((section) => (
              <div key={section.id} className="layout-section mb-5">
                <h4 className="text-white border-bottom border-secondary pb-2 mb-4">
                  {section.label} <small className="text-secondary" style={{fontSize: '14px'}}> (₹{section.price}/ticket)</small>
                </h4>
                <div className="seat-grid d-flex flex-column align-items-center">
                  {renderLayout2D(section.rows, section.cols, section.prefix)}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="fade-in shadow-lg border border-secondary rounded overflow-hidden" style={{ height: "600px" }}>
            <Theater3D 
              selectedSeat={selectedSeats[selectedSeats.length - 1]} 
              onSelectSeat={toggleSeat} 
              bookedSeats={occupiedSeats} 
            />
          </div>
        )}
      </div>

      {/* TRANSPARENT FOOTER */}
      <div className="booking-footer p-3 fixed-bottom bg-dark border-top border-danger shadow-lg">
        <div className="container d-flex justify-content-between align-items-center">
          <div className="text-white">
            <p className="mb-1 small text-secondary">
              Tickets: ₹{subtotal} | Fees: ₹{totalConvFee} | GST: ₹{gst.toFixed(2)}
            </p>
            <h4 className="text-danger fw-bold m-0">Total: ₹{grandTotal.toFixed(2)}</h4>
          </div>
          <button 
            className="btn btn-danger btn-lg px-5 fw-bold shadow" 
            disabled={selectedSeats.length === 0}
            onClick={handleConfirmBooking}
          >
            PROCEED TO PAY
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingScreen;