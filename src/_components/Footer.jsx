import React from "react";

const Footer = () => {
  return (
    <footer style={styles.footer}>
      <div style={styles.container}>
        <p style={styles.left}>
          © {new Date().getFullYear()} <span style={styles.brand}>E-Notes</span>
        </p>
      </div>
    </footer>
  );
};

const styles = {
  footer: {
    width: "100%",
    background: "#0f172a",
    borderTop: "1px solid #1e293b",
    padding: "12px 20px",
  },

  container: {
    maxWidth: "1200px",
    margin: "0 auto",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "10px",
  },

  left: {
    color: "#94a3b8",
    fontSize: "14px",
  },

  brand: {
    color: "#e2e8f0",
    fontWeight: "500",
  },

  links: {
    display: "flex",
    gap: "16px",
  },

  link: {
    color: "#94a3b8",
    fontSize: "14px",
    cursor: "pointer",
    transition: "color 0.2s",
  },
};

export default Footer;
