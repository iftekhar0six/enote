import React, { useState, useRef, useEffect } from "react";

const Dropdown = ({ title, items, onSelect }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef();

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div style={styles.wrapper} ref={ref}>
      <button
        style={{
          ...styles.button,
          ...(open ? styles.buttonActive : {}),
        }}
        onClick={() => setOpen(!open)}
      >
        {title} ▾
      </button>

      <ul
        style={{
          ...styles.menu,
          ...(open ? styles.menuOpen : {}),
        }}
      >
        {items.map((item, index) => (
          <li
            key={index}
            style={styles.item}
            onClick={() => {
              onSelect(item.data);
              setOpen(false);
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "#334155")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "transparent")
            }
          >
            {item.title}
          </li>
        ))}
      </ul>
    </div>
  );
};

const styles = {
  wrapper: {
    position: "relative",
  },

  button: {
    background: "transparent",
    color: "#e2e8f0",
    border: "1px solid transparent",
    padding: "8px 14px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "14px",
    transition: "all 0.2s ease",
  },

  buttonActive: {
    background: "#334155",
    border: "1px solid #475569",
  },

  menu: {
    position: "absolute",
    top: "120%",
    left: 0,
    background: "#1e293b",
    listStyle: "none",
    padding: "6px",
    margin: 0,
    width: "220px",
    borderRadius: "10px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.25)",
    opacity: 0,
    transform: "translateY(-10px)",
    pointerEvents: "none",
    transition: "all 0.2s ease",
    zIndex: 1000,
  },

  menuOpen: {
    opacity: 1,
    transform: "translateY(0)",
    pointerEvents: "auto",
  },

  item: {
    padding: "10px 12px",
    borderRadius: "6px",
    cursor: "pointer",
    color: "#e2e8f0",
    fontSize: "14px",
    transition: "background 0.2s",
  },
};

export default Dropdown;