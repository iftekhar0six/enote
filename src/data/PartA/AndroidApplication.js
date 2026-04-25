const chapter = {
  id: "chapter-1",
  // title: "Chapter 1: Computer Networks",
  title: "Computer Networks",
  topics: [
    {
      id: "topic-1",
      title: "Introduction",
      content: "Basic overview of computer networks...",
      subtopics: [
        {
          id: "subtopic-1",
          title: "Definition",
          content: "A computer network is...",
          subtopics: [
            {
              id: "sub-subtopic-1",
              title: "Example",
              content: "Internet is an example...",
              subtopics: [] // keep empty if none
            }
          ]
        },
        {
          id: "subtopic-2",
          title: "Types of Networks",
          content: "LAN, WAN, MAN...",
          subtopics: []
        }
      ]
    },
    {
      id: "topic-2",
      title: "OSI Model",
      content: "7 layers explanation...",
      subtopics: []
    }
  ]
};

export default chapter;