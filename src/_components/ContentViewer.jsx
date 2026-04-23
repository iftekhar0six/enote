import React, { useState } from "react";
import "./content.css";
import ImageGallery from "./ImageGallery";

const ContentViewer = ({ data }) => {
  return (
    <div className="content-container">
      <h1 className="content-title">{data.title}</h1>

      <div className="topics-wrapper">
        {data.topics?.map((topic) => (
          <Topic key={topic.id} node={topic} level={0} />
        ))}
      </div>

      {/* ✅ CORRECT PLACE (end of chapter) */}
      <ImageGallery
        chapterName={data.title.replace(/\s+/g, "").toLowerCase()}
      />
    </div>
  );
};

const Topic = ({ node, level }) => {
  const [open, setOpen] = useState(true);

  return (
    <div className="topic-card" style={{ marginLeft: level * 16 }}>
      {/* HEADER */}
      <div className="topic-header" onClick={() => setOpen(!open)}>
        <span className="topic-title">{node.title}</span>
        <span className="toggle">{open ? "−" : "+"}</span>
      </div>

      {/* CONTENT */}
      {open && (
        <div className="topic-body">
          {node.content && (
            <p className="topic-content">{node.content}</p>
          )}

          {node.subtopics?.map((child) => (
            <Topic key={child.id} node={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ContentViewer;