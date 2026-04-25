import React, { useState, useEffect } from "react";

const ImageModal = ({ images, currentIndex, onClose }) => {
  const [index, setIndex] = useState(currentIndex);

  const next = () => {
    setIndex((i) => (i + 1) % images.length);
  };

  const prev = () => {
    setIndex((i) => (i - 1 + images.length) % images.length);
  };

  // 🔥 Keyboard support
  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKey);

    // disable scroll when modal open
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "auto";
    };
  }, []);

  return (
    <div style={styles.overlay}>
      {/* 🔙 Back Button */}
      <button style={styles.backBtn} onClick={onClose}>
        ← Back
      </button>

      {/* ◀ LEFT */}
      <button style={{ ...styles.navBtn, left: "20px" }} onClick={prev}>
        ◀
      </button>

      {/* IMAGE */}
      <img src={images[index]} style={styles.image} />

      {/* ▶ RIGHT */}
      <button style={{ ...styles.navBtn, right: "20px" }} onClick={next}>
        ▶
      </button>
    </div>
  );
};

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.95)",
    zIndex: 999,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  image: {
    maxHeight: "90%",
    maxWidth: "85%",
    objectFit: "contain",
  },

  // 🔙 Back button (top-left)
  backBtn: {
    position: "absolute",
    top: "20px",
    left: "20px",
    background: "rgba(255,255,255,0.1)",
    color: "#fff",
    border: "none",
    padding: "10px 16px",
    fontSize: "16px",
    cursor: "pointer",
    borderRadius: "6px",
  },

  // ◀ ▶ Navigation buttons
  navBtn: {
    position: "absolute",
    top: "50%",
    transform: "translateY(-50%)",
    background: "rgba(255,255,255,0.1)",
    color: "#fff",
    border: "none",
    fontSize: "40px", // 🔥 BIG
    padding: "10px 16px",
    cursor: "pointer",
    borderRadius: "10px",
  },
};



export default ImageModal;





// // import React, { useState } from "react";

// // const ImageModal = ({ image, onClose }) => {
// //   const [zoom, setZoom] = useState(1);

// //   return (
// //     <div style={styles.overlay} onClick={onClose}>
// //       <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        
// //         <img
// //           src={image}
// //           alt=""
// //           style={{
// //             ...styles.image,
// //             transform: `scale(${zoom})`,
// //           }}
// //         />

// //         <div style={styles.controls}>
// //           <button onClick={() => setZoom((z) => z + 0.2)}>+</button>
// //           <button onClick={() => setZoom((z) => Math.max(1, z - 0.2))}>-</button>
// //           <button onClick={onClose}>Close</button>
// //         </div>

// //       </div>
// //     </div>
// //   );
// // };



// import React, { useState } from "react";

// const ImageModal = ({ images, currentIndex, onClose }) => {
//   const [index, setIndex] = useState(currentIndex);

//   const next = () => {
//     setIndex((i) => (i + 1) % images.length);
//   };

//   const prev = () => {
//     setIndex((i) => (i - 1 + images.length) % images.length);
//   };

//   return (
//     <div style={styles.overlay}>
//       <div style={styles.header}>
//         <button onClick={onClose}>⬅ Back</button>
//       </div>

//       <div style={styles.viewer}>
//         <button onClick={prev}>◀</button>

//         <img src={images[index]} style={styles.image} />

//         <button onClick={next}>▶</button>
//       </div>
//     </div>
//   );
// };





// const styles = {
//   overlay: {
//     position: "fixed",
//     inset: 0,
//     background: "#000",
//     color: "#fff",
//     zIndex: 999,
//     display: "flex",
//     flexDirection: "column",
//   },
//   header: {
//     padding: "10px",
//   },
//   viewer: {
//     flex: 1,
//     display: "flex",
//     alignItems: "center",
//     justifyContent: "space-between",
//   },
//   image: {
//     maxHeight: "90%",
//     maxWidth: "80%",
//     margin: "auto",
//   },
// };

// export default ImageModal;


// // const styles = {
// //   overlay: {
// //     position: "fixed",
// //     inset: 0,
// //     background: "rgba(0,0,0,0.7)",
// //     display: "flex",
// //     justifyContent: "center",
// //     alignItems: "center",
// //     zIndex: 999,
// //   },
// //   modal: {
// //     background: "#fff",
// //     padding: "10px",
// //     borderRadius: "10px",
// //     maxWidth: "90%",
// //     maxHeight: "90%",
// //     overflow: "auto",
// //   },
// //   image: {
// //     width: "100%",
// //     transition: "transform 0.2s",
// //   },
// //   controls: {
// //     marginTop: "10px",
// //     display: "flex",
// //     gap: "10px",
// //     justifyContent: "center",
// //   },
// // };

// // export default ImageModal;