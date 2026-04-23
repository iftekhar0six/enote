import React from "react";
import MainLayout from "../MainLayout";
import "./home.css";

const Home = () => {
  return (
    <MainLayout>
      <div className="container">
        
        {/* HERO */}
        <div className="hero">
          <h1 className="title">🚔 Police Wireless Exam Prep</h1>
          <p className="subtitle">
            Focus on Part B — Your 120 Marks Game Changer
          </p>
        </div>

        {/* STRUCTURE */}
        <div className="section">
          <h2 className="section-title">📊 Exam Structure</h2>

          <div className="cards">
            <div className="card">
              <h3>Part A</h3>
              <p>80 Marks</p>
              <small>Reasoning • GK • Maths</small>
            </div>

            <div className="card highlight">
              <h3>Part B 🚀</h3>
              <p>120 Marks</p>
              <small>Core Technical Subjects</small>
            </div>
          </div>
        </div>

        {/* PART B TOPICS */}
        <div className="section">
          <h2 className="section-title">⚡ Part B Topics</h2>

          <div className="grid">
            {topics.map((t, i) => (
              <div key={i} className="topic-card">
                {t}
              </div>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="cta">
          <button className="button">Start Studying</button>
        </div>

      </div>
    </MainLayout>
  );
};

const topics = [
  "Electronics & Circuits",
  "Digital Electronics & VLSI",
  "Communication Engineering",
  "Microprocessors",
  "Computer Networks",
  "Network Security",
  "Web Technology",
  "Android Development",
];

export default Home;