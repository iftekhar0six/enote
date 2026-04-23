import React from "react";
import Dropdown from "./Dropdown";
import { partA, partB } from "../data";

const Header = ({ onSelectChapter }) => {
  return (
    <header style={styles.header}>
      {/* LEFT */}
      <div style={styles.logo}>
        📘 <span style={styles.logoText}>E-Notes</span>
      </div>

      {/* CENTER (your dropdowns) */}
      <nav style={styles.nav}>
        <Dropdown title="Part A" items={partA} onSelect={onSelectChapter} />
        <Dropdown title="Part B" items={partB} onSelect={onSelectChapter} />
      </nav>

      {/* RIGHT (empty for balance) */}
      <div style={styles.rightSpace}></div>
    </header>
  );
};

const styles = {
  header: {
    display: "grid",
    gridTemplateColumns: "1fr auto 1fr", // 🔥 key trick
    alignItems: "center",
    padding: "12px 24px",
    background: "#0f172a",
    borderBottom: "1px solid #1e293b",
    position: "sticky",
    top: 0,
    zIndex: 1000,
  },

  logo: {
    justifySelf: "start",
    display: "flex",
    alignItems: "center",
    fontSize: "20px",
    fontWeight: "600",
    color: "#f1f5f9",
  },

  logoText: {
    marginLeft: "6px",
  },

  nav: {
    display: "flex",
    gap: "12px",
    justifyContent: "center",
    transform: "translateX(60px)",
  },

  rightSpace: {
    justifySelf: "end",
  },
};

export default Header;