import React, { useState } from "react";
import MainLayout from "../MainLayout";
import ContentViewer from "../ContentViewer";
import { partA, partB } from "../../data/index";
import "./home.css";

const Home = () => {
  const [selectedPart, setSelectedPart] = useState(null);
  const [selectedChapter, setSelectedChapter] = useState(null);

  // ✅ SHOW CONTENT VIEWER
  if (selectedChapter) {
    return (
      <MainLayout>
        <button
          className="back-btn"
          onClick={() => setSelectedChapter(null)}
        >
          ← Back to Chapters
        </button>

        <ContentViewer data={selectedChapter} />
      </MainLayout>
    );
  }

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

        {/* PART SELECT */}
        {!selectedPart && (
          <div className="cards">
            <div className="card" onClick={() => setSelectedPart("A")}>
              <h3>Part A</h3>
              <p>80 Marks</p>
            </div>

            <div
              className="card highlight"
              onClick={() => setSelectedPart("B")}
            >
              <h3>Part B 🚀</h3>
              <p>120 Marks</p>
            </div>
          </div>
        )}

        {/* CHAPTER LIST */}
        {selectedPart && (
          <div className="section">
            <button
              className="back-btn"
              onClick={() => setSelectedPart(null)}
            >
              ← Back
            </button>

            <h2 className="section-title">
              {selectedPart === "A" ? "Part A" : "Part B"} Chapters
            </h2>

            <div className="grid">
              {(selectedPart === "A" ? partA : partB).map((chapter, i) => (
                <div
                  key={i}
                  className="topic-card"
                  onClick={() => setSelectedChapter(chapter.data)}
                >
                  {chapter.title}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Home;


// import React, { useState } from "react";
// import MainLayout from "../MainLayout";
// import { partA, partB } from "../../data/index";
// import "./home.css";

// const Home = () => {
//   const [selectedPart, setSelectedPart] = useState(null);
//   const [SelectedComponent, setSelectedComponent] = useState(null);

//   // 🔥 If chapter selected → render that component
//   if (SelectedComponent) {
//     const Component = SelectedComponent;

//     return (
//       <MainLayout>
//         <div className="content-wrapper">
//           <button
//             className="back-btn"
//             onClick={() => setSelectedComponent(null)}
//           >
//             ← Back to Chapters
//           </button>

//           <Component />
//         </div>
//       </MainLayout>
//     );
//   }

//   return (
//     <MainLayout>
//       <div className="container">

//         {/* HERO */}
//         <div className="hero">
//           <h1 className="title">🚔 Police Wireless Exam Prep</h1>
//           <p className="subtitle">
//             Focus on Part B — Your 120 Marks Game Changer
//           </p>
//         </div>

//         {/* PART SELECTION */}
//         {!selectedPart && (
//           <div className="cards">
//             <div
//               className="card"
//               onClick={() => setSelectedPart("A")}
//             >
//               <h3>Part A</h3>
//               <p>80 Marks</p>
//               <small>Technical Subjects</small>
//             </div>

//             <div
//               className="card highlight"
//               onClick={() => setSelectedPart("B")}
//             >
//               <h3>Part B 🚀</h3>
//               <p>120 Marks</p>
//               <small>General + Core Topics</small>
//             </div>
//           </div>
//         )}

//         {/* CHAPTER LIST */}
//         {selectedPart && (
//           <div className="section">

//             {/* BACK */}
//             <button
//               className="back-btn"
//               onClick={() => setSelectedPart(null)}
//             >
//               ← Back
//             </button>

//             <h2 className="section-title">
//               {selectedPart === "A" ? "Part A" : "Part B"} Chapters
//             </h2>

//             <div className="grid">
//               {(selectedPart === "A" ? partA : partB).map((chapter, i) => (
//                 <div
//                   key={i}
//                   className="topic-card"
//                   onClick={() => setSelectedComponent(() => chapter.data)}
//                 >
//                   {chapter.title}
//                 </div>
//               ))}
//             </div>

//           </div>
//         )}
//       </div>
//     </MainLayout>
//   );
// };

// export default Home;




// // import React, { useState } from "react";
// // import MainLayout from "../MainLayout";
// // import ContentViewer from "../ContentViewer";
// // import { partA, partB, getChapterData } from "./chapters";
// // import "./home.css";

// // const Home = () => {
// //   const [selectedPart, setSelectedPart] = useState(null);
// //   const [selectedChapter, setSelectedChapter] = useState(null);

// //   // 👉 If chapter selected → show content
// //   if (selectedChapter) {
// //     return (
// //       <MainLayout>
// //         <button
// //           className="back-btn"
// //           onClick={() => setSelectedChapter(null)}
// //         >
// //           ← Back to Chapters
// //         </button>

// //         <ContentViewer data={getChapterData(selectedChapter)} />
// //       </MainLayout>
// //     );
// //   }

// //   return (
// //     <MainLayout>
// //       <div className="container">

// //         {/* HERO */}
// //         <div className="hero">
// //           <h1 className="title">🚔 Police Wireless Exam Prep</h1>
// //           <p className="subtitle">
// //             Focus on Part B — Your 120 Marks Game Changer
// //           </p>
// //         </div>

// //         {/* PART SELECT */}
// //         {!selectedPart && (
// //           <div className="cards">
// //             <div className="card" onClick={() => setSelectedPart("A")}>
// //               <h3>Part A</h3>
// //               <p>80 Marks</p>
// //             </div>

// //             <div
// //               className="card highlight"
// //               onClick={() => setSelectedPart("B")}
// //             >
// //               <h3>Part B 🚀</h3>
// //               <p>120 Marks</p>
// //             </div>
// //           </div>
// //         )}

// //         {/* CHAPTER LIST */}
// //         {selectedPart && (
// //           <div className="section">
// //             <button
// //               className="back-btn"
// //               onClick={() => setSelectedPart(null)}
// //             >
// //               ← Back
// //             </button>

// //             <h2 className="section-title">
// //               {selectedPart === "A" ? "Part A" : "Part B"} Chapters
// //             </h2>

// //             <div className="grid">
// //               {(selectedPart === "A" ? partA : partB).map((chapter, i) => (
// //                 <div
// //                   key={i}
// //                   className="topic-card"
// //                   onClick={() => setSelectedChapter(chapter.data)}
// //                 >
// //                   {chapter.title}
// //                 </div>
// //               ))}
// //             </div>
// //           </div>
// //         )}
// //       </div>
// //     </MainLayout>
// //   );
// // };

// // export default Home;





// // // import React from "react";
// // // import MainLayout from "../MainLayout";
// // // import "./home.css";

// // // const Home = () => {
// // //   return (
// // //     <MainLayout>
// // //       <div className="container">
        
// // //         {/* HERO */}
// // //         <div className="hero">
// // //           <h1 className="title">🚔 Police Wireless Exam Prep</h1>
// // //           <p className="subtitle">
// // //             Focus on Part B — Your 120 Marks Game Changer
// // //           </p>
// // //         </div>

// // //         {/* STRUCTURE */}
// // //         <div className="section">
// // //           <h2 className="section-title">📊 Exam Structure</h2>

// // //           <div className="cards">
// // //             <div className="card">
// // //               <h3>Part A</h3>
// // //               <p>80 Marks</p>
// // //               <small>Reasoning • GK • Maths</small>
// // //             </div>

// // //             <div className="card highlight">
// // //               <h3>Part B 🚀</h3>
// // //               <p>120 Marks</p>
// // //               <small>Core Technical Subjects</small>
// // //             </div>
// // //           </div>
// // //         </div>

// // //         {/* PART B TOPICS */}
// // //         <div className="section">
// // //           <h2 className="section-title">⚡ Part B Topics</h2>

// // //           <div className="grid">
// // //             {topics.map((t, i) => (
// // //               <div key={i} className="topic-card">
// // //                 {t}
// // //               </div>
// // //             ))}
// // //           </div>
// // //         </div>

// // //         {/* CTA */}
// // //         <div className="cta">
// // //           <button className="button">Start Studying</button>
// // //         </div>

// // //       </div>
// // //     </MainLayout>
// // //   );
// // // };

// // // const topics = [
// // //   "Electronics & Circuits",
// // //   "Digital Electronics & VLSI",
// // //   "Communication Engineering",
// // //   "Microprocessors",
// // //   "Computer Networks",
// // //   "Network Security",
// // //   "Web Technology",
// // //   "Android Development",
// // // ];

// // // export default Home;