import React from "react";

const Seat = ({ id, status, onSelect }) => {
  // Logic to determine the CSS class based on database status
  const getSeatClass = () => {
    switch (status) {
      case "occupied": 
        return "seat occupied";
      case "selected": 
        return "seat selected";
      case "blocked": 
        return "seat blocked"; 
      default: 
        return "seat available";
    }
  };

  // Ensure this return is INSIDE the Seat function
  return (
    <div 
      className={getSeatClass()} 
      // Toggle logic: Only allow click if NOT occupied
      onClick={() => status !== "occupied" && onSelect(id)}
      // Tooltip for debugging/Verification phase
      title={`Seat: ${id} | Status: ${status}`}
    >
      {/* Optional: Visual indicator for selection */}
      {status === "selected" && <div className="selected-dot" />}
    </div>
  );
};

export default Seat;