import React, { useState } from "react";
import ImageModal from "./ImageModal";
import "./image.css";

/* 🔥 Load ALL images at build time */
const allImages = import.meta.glob(
  "/src/assets/**/*.{png,jpg,jpeg,webp}",
  { eager: true }
);

const getImages = (chapterName) => {
  return Object.entries(allImages)
    .filter(([path]) =>
      path.toLowerCase().includes(`/parta/${chapterName.toLowerCase()}/`)
    )
    .map(([, mod]) => mod.default);
};

const ImageGallery = ({ chapterName }) => {
  const [selected, setSelected] = useState(null);
  // const [selected, setSelected] = useState(null);
  const images = getImages(chapterName);

  if (!images.length) return null;

  return (
    <div className="image-section">
      <h2 className="image-title">📷 Diagrams</h2>

      {/* <div className="image-grid">
        {images.map((img, i) => (
          <img
            key={i}
            src={img}
            alt=""
            className="image-item"
            onClick={() => setSelected(img)}
          />
        ))}
      </div> */}

      <div className="image-list">
  {images.map((img, i) => (
    <img
      key={i}
      src={img}
      alt=""
      className="image-large"
      onClick={() => setSelected(i)} // store index, not image
    />
  ))}
</div>

      {/* {selected && (
        <ImageModal image={selected} onClose={() => setSelected(null)} />
      )} */}


      {selected !== null && (
  <ImageModal
    images={images}
    currentIndex={selected}
    onClose={() => setSelected(null)}
  />
)}


    </div>
  );
};

export default ImageGallery;