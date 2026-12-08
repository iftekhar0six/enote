export const DEFAULT_COLOR = "#6d63d9";

export function createId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `enote-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function createEmptyWorkspace() {
  return { subjects: [], theme: "light" };
}

const safeColor = (value) =>
  typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value)
    ? value
    : DEFAULT_COLOR;

const cleanNote = (entry = {}) => {
  const note = entry && typeof entry === "object" ? entry : {};
  return {
    id: typeof note.id === "string" ? note.id : createId(),
    title: String(note.title || "Untitled note"),
    content: String(note.content || ""),
    createdAt: Number(note.createdAt) || Date.now(),
    updatedAt: Number(note.updatedAt) || Date.now(),
  };
};

const cleanLinkUrl = (value) => {
  try {
    const parsed = new URL(String(value || ""));
    return ["http:", "https:"].includes(parsed.protocol) ? parsed.toString() : "";
  } catch {
    return "";
  }
};

const cleanLink = (entry = {}) => {
  const link = entry && typeof entry === "object" ? entry : {};
  return {
    id: typeof link.id === "string" ? link.id : createId(),
    title: String(link.title || "Untitled link"),
    url: cleanLinkUrl(link.url),
    description: String(link.description || ""),
    createdAt: Number(link.createdAt) || Date.now(),
    updatedAt: Number(link.updatedAt) || Date.now(),
  };
};

const cleanSubtopic = (entry = {}) => {
  const node = entry && typeof entry === "object" ? entry : {};
  return {
    id: typeof node.id === "string" ? node.id : createId(),
    title: String(node.title || "Untitled subtopic"),
    description: String(node.description || ""),
    notes: Array.isArray(node.notes) ? node.notes.map(cleanNote) : [],
    links: Array.isArray(node.links) ? node.links.map(cleanLink) : [],
    createdAt: Number(node.createdAt) || Date.now(),
    updatedAt: Number(node.updatedAt) || Date.now(),
  };
};

const cleanTopic = (entry = {}) => {
  const node = entry && typeof entry === "object" ? entry : {};
  return {
    id: typeof node.id === "string" ? node.id : createId(),
    title: String(node.title || "Untitled topic"),
    description: String(node.description || ""),
    notes: Array.isArray(node.notes) ? node.notes.map(cleanNote) : [],
    links: Array.isArray(node.links) ? node.links.map(cleanLink) : [],
    subtopics: Array.isArray(node.subtopics)
      ? node.subtopics.map(cleanSubtopic)
      : [],
    createdAt: Number(node.createdAt) || Date.now(),
    updatedAt: Number(node.updatedAt) || Date.now(),
  };
};

export function normalizeWorkspace(value) {
  if (!value || typeof value !== "object") return createEmptyWorkspace();

  return {
    theme: value.theme === "dark" ? "dark" : "light",
    subjects: Array.isArray(value.subjects)
      ? value.subjects.map((entry) => {
          const subject = entry && typeof entry === "object" ? entry : {};
          return {
          id: typeof subject.id === "string" ? subject.id : createId(),
          title: String(subject.title || "Untitled subject"),
          description: String(subject.description || ""),
          color: safeColor(subject.color),
          topics: Array.isArray(subject.topics)
            ? subject.topics.map(cleanTopic)
            : [],
          createdAt: Number(subject.createdAt) || Date.now(),
          updatedAt: Number(subject.updatedAt) || Date.now(),
          };
        })
      : [],
  };
}

export function countSubjectContent(subject) {
  return (subject?.topics || []).reduce(
    (total, topic) => {
      total.topics += 1;
      total.subtopics += topic.subtopics?.length || 0;
      total.notes += topic.notes?.length || 0;
      total.links += topic.links?.length || 0;
      (topic.subtopics || []).forEach((subtopic) => {
        total.notes += subtopic.notes?.length || 0;
        total.links += subtopic.links?.length || 0;
      });
      return total;
    },
    { topics: 0, subtopics: 0, notes: 0, links: 0 },
  );
}

export function findNode(subject, type, id) {
  if (!subject || !id) return null;
  if (type === "topic") {
    return subject.topics.find((topic) => topic.id === id) || null;
  }
  if (type === "subtopic") {
    for (const topic of subject.topics) {
      const found = topic.subtopics.find((subtopic) => subtopic.id === id);
      if (found) return found;
    }
  }
  return null;
}

export function findParentTopic(subject, subtopicId) {
  return subject?.topics.find((topic) =>
    topic.subtopics.some((subtopic) => subtopic.id === subtopicId),
  ) || null;
}
