import React, { useState, useRef } from "react";
import { useLocation, Link } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import "./Ticket.css";

function Ticket() {
  const location = useLocation();
  const ticketRef = useRef(); 

  // --- 1. Extract Data with Fallbacks ---
  const { 
    seats = [], 
    total = 0, 
    movieTitle = "Movie Name", 
    theatreName = "Theatre Name", 
    time = "Showtime", 
    date = "Date",
    bookingId = "N/A"
  } = location.state || {};  

  // --- 2. Transparency & Split Logic ---
  const maxSplit = seats?.length > 0 ? seats.length : 1;
  const [splitCount, setSplitCount] = useState(1);
  const [myUpiId, setMyUpiId] = useState("user@upi"); // Change this to your actual UPI

  // Math for the Breakdown
  const count = seats.length || 1;
  const convFeeTotal = count * 15; 
  const gstTotal = convFeeTotal * 0.18; 
  const subtotal = total - convFeeTotal - gstTotal;

  // Math for the Split
  const individualShare = total ? (total / splitCount).toFixed(2) : 0;
  const upiPayBackLink = `upi://pay?pa=${myUpiId}&pn=BookEZ_User&am=${individualShare}&tn=Share_for_${movieTitle?.replace(/\s/g, '_')}&cu=INR`;

  const handleSplitChange = (e) => {
    const value = parseInt(e.target.value);
    if (isNaN(value) || value < 1) setSplitCount(1);
    else if (value > maxSplit) setSplitCount(maxSplit); // ⚡ STOPS SPLITTING MORE THAN SEATS
    else setSplitCount(value);
  };

  const downloadPDF = () => {
    const element = ticketRef.current;
    html2canvas(element, { scale: 3, backgroundColor: "#0a0a0a" }).then((canvas) => {
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      pdf.addImage(imgData, "PNG", 10, 10, 190, 0);
      pdf.save(`BookEZ_Ticket_${movieTitle}.pdf`);
    });
  };

  return (
    <div className="ticket-page">
      <div className="ticket-card shadow-lg" ref={ticketRef}>
        
        {/* TICKET HEADER */}
        <div className="ticket-header">
          <h2>BookEZ TICKET</h2>
          <div className="status">CONFIRMED</div>
        </div>

        {/* TOP SECTION - CINEMATIC DARK */}
        <div className="ticket-body-top text-center">
          <h1 className="movie-name">{movieTitle}</h1>
          <p className="theatre-name text-secondary">{theatreName}</p>
          <p className="text-danger fw-bold">{date} | {time}</p>

          <div className="info-grid mt-4">
            <div className="info-row">
              <span>Seats:</span> <strong>{seats?.join(", ")}</strong>
            </div>
            <div className="info-row">
              <span>Booking ID:</span> <strong>{bookingId.substring(0, 8).toUpperCase()}</strong>
            </div>
          </div>
        </div>

        {/* BOTTOM SECTION - WHITE "TEAR-OFF" STUB */}
        <div className="post-pay-split">
          
          {/* PRICE BREAKDOWN (Transparency Advantage) */}
          <div className="price-breakdown mb-4">
            <div className="d-flex justify-content-between small text-muted">
              <span>Tickets ({count})</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="d-flex justify-content-between small text-muted">
              <span>Convenience Fee</span>
              <span>₹{convFeeTotal.toFixed(2)}</span>
            </div>
            <div className="d-flex justify-content-between small text-muted">
              <span>GST @ 18%</span>
              <span>₹{gstTotal.toFixed(2)}</span>
            </div>
            <div className="d-flex justify-content-between fw-bold mt-2 pt-2 border-top border-secondary text-dark h5">
              <span>Total Paid</span>
              <span className="text-success">₹{total.toFixed(2)}</span>
            </div>
          </div>

          {/* SPLIT BILL LOGIC */}
          <div className="split-section pt-3 border-top border-secondary">
            <h5 className="text-danger fw-bold mb-3">Split with Friends</h5>
            <div className="split-input-wrapper">
              <span>Split between</span>
              <input 
                type="number" 
                value={splitCount} 
                onChange={handleSplitChange} 
                max={maxSplit}
                min="1"
              />
              <span>people</span>
            </div>
            <small className="text-muted d-block mb-3">(Max {maxSplit} people for {maxSplit} seats)</small>

            {splitCount > 1 && (
              <div className="fade-in">
                <div className="share-amount-box">
                  <span>Each friend owes you</span>
                  <p>₹{individualShare}</p>
                </div>
                <div className="qr-container">
                  <QRCodeCanvas value={upiPayBackLink} size={130} />
                </div>
                <button className="whatsapp-btn mt-3" onClick={() => window.open(`https://wa.me/?text=Hey! Pay me ₹${individualShare} for ${movieTitle}: ${upiPayBackLink}`, '_blank')}>
                  <i className="fab fa-whatsapp me-2"></i>Share on WhatsApp
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* ACTIONS */}
      <div className="ticket-actions">
         <button onClick={downloadPDF} className="download-btn w-100 mb-3">
           <i className="fas fa-file-pdf me-2"></i> DOWNLOAD PDF TICKET
         </button>
         <Link to="/home" className="home-btn">Finish & Go Home</Link>
      </div>
    </div>
  );
}

export default Ticket;