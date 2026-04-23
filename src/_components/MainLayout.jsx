import React, { useState } from "react";
import Header from "./Header";
import Footer from "./Footer";
import ContentViewer from "./ContentViewer"; // create this

const MainLayout = ({ children }) => {
  const [selectedChapter, setSelectedChapter] = useState(null);

  return (
    <div style={styles.container}>
      {/* Pass setter to Header */}
      <Header onSelectChapter={setSelectedChapter} />

      <main style={styles.main}>
        {selectedChapter ? (
          <ContentViewer data={selectedChapter} />
        ) : (
          children
        )}
      </main>

      <Footer />
    </div>
  );
};

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    minHeight: "100vh",
  },
  main: {
    flex: 1,
    padding: "10px",
    background: "#f8fafc",
  },
};

export default MainLayout;