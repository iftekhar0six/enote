import React, { useState } from "react";

const ImageModal = ({ image, onClose }) => {
  const [zoom, setZoom] = useState(1);

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        
        <img
          src={image}
          alt=""
          style={{
            ...styles.image,
            transform: `scale(${zoom})`,
          }}
        />

        <div style={styles.controls}>
          <button onClick={() => setZoom((z) => z + 0.2)}>+</button>
          <button onClick={() => setZoom((z) => Math.max(1, z - 0.2))}>-</button>
          <button onClick={onClose}>Close</button>
        </div>

      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.7)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  },
  modal: {
    background: "#fff",
    padding: "10px",
    borderRadius: "10px",
    maxWidth: "90%",
    maxHeight: "90%",
    overflow: "auto",
  },
  image: {
    width: "100%",
    transition: "transform 0.2s",
  },
  controls: {
    marginTop: "10px",
    display: "flex",
    gap: "10px",
    justifyContent: "center",
  },
};

export default ImageModal;