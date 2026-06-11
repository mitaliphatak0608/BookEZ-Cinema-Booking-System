import React from "react";

function LocationModal({ onCityChange, onClose, handleAutoLocation }) {
  return (
    <div className="modal-overlay" style={styles.overlay}>
      <div className="modal-content bg-dark text-white p-5 shadow-lg border border-danger" style={styles.content}>
        <h2 className="text-danger fw-bold mb-4">Set Your Location</h2>
        <p className="text-secondary mb-4">To show you the best cinema experiences nearby, please select your city.</p>
        
        <div className="d-flex flex-column gap-3">
          {/* AUTO DETECT */}
          <button 
            className="btn btn-danger btn-lg fw-bold py-3" 
            onClick={() => { handleAutoLocation(); onClose(); }}
          >
            <i className="fas fa-location-arrow me-2"></i> Auto-Detect My Location
          </button>

          <div className="text-center text-secondary my-2">— OR SELECT MANUALLY —</div>

          {/* MANUAL SELECTION */}
          <select 
            className="form-select form-select-lg bg-dark text-white border-secondary"
            onChange={(e) => { onCityChange(e.target.value); onClose(); }}
          >
            <option value="">Choose a City...</option>
            <option value="Chh Sambhajinagar">Chh Sambhajinagar</option>
            <option value="Mumbai">Mumbai</option>
            <option value="Pune">Pune</option>
            <option value="Delhi">Delhi</option>
            <option value="Bangalore">Bangalore</option>
          </select>
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed", top: 0, left: 0, width: "100%", height: "100%",
    backgroundColor: "rgba(0,0,0,0.9)", zIndex: 2000,
    display: "flex", justifyContent: "center", alignItems: "center"
  },
  content: {
    width: "450px", borderRadius: "20px", textAlign: "center"
  }
};

export default LocationModal;