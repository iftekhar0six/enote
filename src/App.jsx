import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Button,
  ButtonBase,
  CssBaseline,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton as MuiIconButton,
  Paper,
  Snackbar,
  TextField,
} from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import DeleteForeverOutlinedIcon from "@mui/icons-material/DeleteForeverOutlined";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import FileUploadOutlinedIcon from "@mui/icons-material/FileUploadOutlined";
import Icon from "./components/Icon";
import Modal from "./components/Modal";
import { countSubjectContent, createId, findNode, findParentTopic, normalizeWorkspace } from "./lib/model";
import { clearWorkspaceStorage, readWorkspace, writeWorkspace } from "./lib/storage";

const formatDate = (timestamp) => {
  if (!timestamp) return "Recently";
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date(timestamp));
};

const shortText = (value, limit = 150) => {
  const clean = String(value || "").trim();
  return clean.length > limit ? `${clean.slice(0, limit).trimEnd()}…` : clean;
};

const updateNodeInSubject = (subject, type, nodeId, updater) => ({
  ...subject,
  updatedAt: Date.now(),
  topics: subject.topics.map((topic) => {
    if (type === "topic" && topic.id === nodeId) return updater(topic);
    if (type === "subtopic") {
      return {
        ...topic,
        subtopics: topic.subtopics.map((subtopic) =>
          subtopic.id === nodeId ? updater(subtopic) : subtopic,
        ),
      };
    }
    return topic;
  }),
});

const SidebarSubject = ({ subject, active, onClick, count }) => (
  <ButtonBase component="button" type="button" className={`sidebar-subject ${active ? "active" : ""}`} onClick={onClick}>
    <span className="subject-dot" style={{ "--subject-color": subject.color }} />
    <span className="sidebar-subject-title">{subject.title}</span>
    <span className="sidebar-subject-count">{count}</span>
  </ButtonBase>
);

function EmptyState({ icon = "layers", title, description, action, onAction }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Icon name={icon} size={25} /></div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action && <Button variant="contained" className="button button-primary mui-action-button" onClick={onAction} startIcon={<Icon name="plus" size={16} />}>{action}</Button>}
    </div>
  );
}

function NoteCard({ note, onEdit, onDelete }) {
  return (
    <Paper component="article" variant="outlined" elevation={0} className="note-card" id={`note-${note.id}`}>
      <div className="note-card-top">
        <div className="note-card-icon"><Icon name="note" size={16} /></div>
        <div className="card-actions">
          <MuiIconButton size="small" className="tiny-icon-button" aria-label={`Edit ${note.title}`} onClick={onEdit}><Icon name="edit" size={15} /></MuiIconButton>
          <MuiIconButton size="small" className="tiny-icon-button danger-hover" aria-label={`Delete ${note.title}`} onClick={onDelete}><Icon name="trash" size={15} /></MuiIconButton>
        </div>
      </div>
      <h4>{note.title}</h4>
      <p className={`note-preview ${note.content ? "" : "muted-preview"}`}>
        {note.content ? shortText(note.content, 230) : "No note content yet."}
      </p>
      <div className="note-card-footer"><span><Icon name="clock" size={13} /> Edited {formatDate(note.updatedAt)}</span></div>
    </Paper>
  );
}

function LinkRow({ link, onEdit, onDelete }) {
  return (
    <Paper component="div" variant="outlined" elevation={0} className="link-row">
      <div className="link-row-icon"><Icon name="link" size={17} /></div>
      <div className="link-row-copy">
        {link.url ? (
          <a href={link.url} target="_blank" rel="noreferrer" className="link-title">
            {link.title}<Icon name="external" size={13} />
          </a>
        ) : <span className="link-title">{link.title} <span className="muted-preview">(invalid URL)</span></span>}
        <span className="link-url">{link.url}</span>
        {link.description && <p>{link.description}</p>}
      </div>
      <div className="card-actions link-actions">
        <MuiIconButton size="small" className="tiny-icon-button" aria-label={`Edit ${link.title}`} onClick={onEdit}><Icon name="edit" size={15} /></MuiIconButton>
        <MuiIconButton size="small" className="tiny-icon-button danger-hover" aria-label={`Delete ${link.title}`} onClick={onDelete}><Icon name="trash" size={15} /></MuiIconButton>
      </div>
    </Paper>
  );
}

function App() {
  const [workspace, setWorkspace] = useState({ subjects: [], theme: "light" });
  const [ready, setReady] = useState(false);
  const [currentSubjectId, setCurrentSubjectId] = useState(null);
  const [activeNode, setActiveNode] = useState(null);
  const [expandedTopics, setExpandedTopics] = useState(() => new Set());
  const [modal, setModal] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState("Loading local workspace");
  const [saveError, setSaveError] = useState("");
  const [eraseDialogOpen, setEraseDialogOpen] = useState(false);
  const [eraseConfirmation, setEraseConfirmation] = useState("");
  const [isErasing, setIsErasing] = useState(false);
  const [notice, setNotice] = useState(null);
  const importInputRef = useRef(null);
  const saveTimerRef = useRef(null);
  const suppressSaveRef = useRef(false);

  const muiTheme = useMemo(() => createTheme({
    palette: {
      mode: workspace.theme,
      primary: { main: workspace.theme === "dark" ? "#b7adff" : "#5146d8" },
      error: { main: workspace.theme === "dark" ? "#ff8792" : "#c83d54" },
      background: {
        default: workspace.theme === "dark" ? "#111722" : "#f3f5fa",
        paper: workspace.theme === "dark" ? "#1a2230" : "#ffffff",
      },
    },
    shape: { borderRadius: 12 },
    typography: { fontFamily: '"DM Sans", "Roboto", Arial, sans-serif' },
    components: {
      MuiButton: { styleOverrides: { root: { textTransform: "none", fontWeight: 700, transition: "transform 180ms ease, box-shadow 180ms ease, background-color 180ms ease", "&:hover": { transform: "translateY(-1px)" } } } },
      MuiIconButton: { styleOverrides: { root: { transition: "transform 160ms ease, background-color 160ms ease", "&:hover": { transform: "translateY(-1px)" } } } },
      MuiPaper: { styleOverrides: { rounded: { borderRadius: 16 } } },
      MuiDialog: { styleOverrides: { paper: { borderRadius: 18 } } },
    },
  }), [workspace.theme]);

  useEffect(() => {
    let mounted = true;
    readWorkspace().then((saved) => {
      if (!mounted) return;
      setWorkspace(normalizeWorkspace(saved));
      setReady(true);
      setSaveStatus("Saved on this device");
    });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = workspace.theme;
  }, [workspace.theme]);

  useEffect(() => {
    if (!ready || suppressSaveRef.current) return undefined;
    setSaveStatus("Saving changes…");
    setSaveError("");
    const timeout = window.setTimeout(() => {
      if (suppressSaveRef.current) return;
      writeWorkspace(workspace)
        .then((storageType) => {
          setSaveStatus(storageType === "indexeddb" ? "Saved on this device" : "Saved in browser storage");
        })
        .catch((error) => {
          setSaveError(error.message);
          setSaveStatus("Not saved");
        });
    }, 280);
    saveTimerRef.current = timeout;
    return () => {
      window.clearTimeout(timeout);
      if (saveTimerRef.current === timeout) saveTimerRef.current = null;
    };
  }, [workspace, ready]);

  const currentSubject = useMemo(
    () => workspace.subjects.find((subject) => subject.id === currentSubjectId) || null,
    [workspace.subjects, currentSubjectId],
  );
  const selectedNode = useMemo(
    () => findNode(currentSubject, activeNode?.type, activeNode?.id),
    [currentSubject, activeNode],
  );
  const parentTopic = useMemo(
    () => activeNode?.type === "subtopic" ? findParentTopic(currentSubject, activeNode.id) : null,
    [currentSubject, activeNode],
  );

  const totalCounts = useMemo(() => workspace.subjects.reduce((total, subject) => {
    const counts = countSubjectContent(subject);
    total.subjects += 1;
    total.topics += counts.topics;
    total.subtopics += counts.subtopics;
    total.notes += counts.notes;
    total.links += counts.links;
    return total;
  }, { subjects: 0, topics: 0, subtopics: 0, notes: 0, links: 0 }), [workspace.subjects]);

  const recentNotes = useMemo(() => {
    const allNotes = [];
    workspace.subjects.forEach((subject) => {
      subject.topics.forEach((topic) => {
        topic.notes.forEach((note) => allNotes.push({ ...note, subject, node: topic, nodeType: "topic" }));
        topic.subtopics.forEach((subtopic) => {
          subtopic.notes.forEach((note) => allNotes.push({ ...note, subject, node: subtopic, nodeType: "subtopic" }));
        });
      });
    });
    return allNotes.sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 4);
  }, [workspace.subjects]);

  const searchItems = useMemo(() => {
    const items = [];
    workspace.subjects.forEach((subject) => {
      items.push({ kind: "subject", title: subject.title, context: "Subject", subjectId: subject.id });
      subject.topics.forEach((topic) => {
        items.push({ kind: "node", nodeType: "topic", nodeId: topic.id, title: topic.title, context: subject.title, subjectId: subject.id });
        topic.notes.forEach((note) => items.push({ kind: "node", nodeType: "topic", nodeId: topic.id, title: note.title, context: `${subject.title} · ${topic.title} · Note`, subjectId: subject.id, searchable: `${note.title} ${note.content}` }));
        topic.links.forEach((link) => items.push({ kind: "node", nodeType: "topic", nodeId: topic.id, title: link.title, context: `${subject.title} · ${topic.title} · Link`, subjectId: subject.id, searchable: `${link.title} ${link.url} ${link.description}` }));
        topic.subtopics.forEach((subtopic) => {
          items.push({ kind: "node", nodeType: "subtopic", nodeId: subtopic.id, title: subtopic.title, context: `${subject.title} · ${topic.title}`, subjectId: subject.id });
          subtopic.notes.forEach((note) => items.push({ kind: "node", nodeType: "subtopic", nodeId: subtopic.id, title: note.title, context: `${subject.title} · ${subtopic.title} · Note`, subjectId: subject.id, searchable: `${note.title} ${note.content}` }));
          subtopic.links.forEach((link) => items.push({ kind: "node", nodeType: "subtopic", nodeId: subtopic.id, title: link.title, context: `${subject.title} · ${subtopic.title} · Link`, subjectId: subject.id, searchable: `${link.title} ${link.url} ${link.description}` }));
        });
      });
    });
    return items;
  }, [workspace.subjects]);

  const filteredSearch = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return [];
    return searchItems.filter((item) => `${item.title} ${item.context} ${item.searchable || ""}`.toLowerCase().includes(query)).slice(0, 8);
  }, [searchItems, searchQuery]);

  const selectSubject = (subject) => {
    setCurrentSubjectId(subject.id);
    const firstTopic = subject.topics[0];
    setActiveNode(firstTopic ? { type: "topic", id: firstTopic.id } : null);
    setExpandedTopics(new Set(firstTopic ? [firstTopic.id] : []));
    setMobileNavOpen(false);
    setSearchQuery("");
  };

  const updateSubject = useCallback((subjectId, updater) => {
    setWorkspace((current) => ({
      ...current,
      subjects: current.subjects.map((subject) => subject.id === subjectId ? updater(subject) : subject),
    }));
  }, []);

  const updateNode = useCallback((subjectId, nodeType, nodeId, updater) => {
    updateSubject(subjectId, (subject) => updateNodeInSubject(subject, nodeType, nodeId, updater));
  }, [updateSubject]);

  const openModal = (kind, options = {}) => setModal({ kind, ...options });

  const saveModal = (form) => {
    const now = Date.now();
    const initial = modal.initial;

    if (modal.kind === "subject") {
      if (initial?.id) {
        setWorkspace((current) => ({
          ...current,
          subjects: current.subjects.map((subject) => subject.id === initial.id
            ? { ...subject, title: form.title, description: form.description, color: form.color, updatedAt: now }
            : subject),
        }));
      } else {
        const id = createId();
        setWorkspace((current) => ({
          ...current,
          subjects: [...current.subjects, { id, title: form.title, description: form.description, color: form.color, topics: [], createdAt: now, updatedAt: now }],
        }));
        setCurrentSubjectId(id);
        setActiveNode(null);
        setMobileNavOpen(false);
      }
    }

    if (modal.kind === "topic") {
      let nodeId = initial?.id;
      if (!nodeId) nodeId = createId();
      updateSubject(modal.subjectId, (subject) => ({
        ...subject,
        updatedAt: now,
        topics: initial
          ? subject.topics.map((topic) => topic.id === nodeId ? { ...topic, title: form.title, description: form.description, updatedAt: now } : topic)
          : [...subject.topics, { id: nodeId, title: form.title, description: form.description, notes: [], links: [], subtopics: [], createdAt: now, updatedAt: now }],
      }));
      setActiveNode({ type: "topic", id: nodeId });
      setExpandedTopics((current) => new Set([...current, nodeId]));
    }

    if (modal.kind === "subtopic") {
      let nodeId = initial?.id;
      if (!nodeId) nodeId = createId();
      updateSubject(modal.subjectId, (subject) => ({
        ...subject,
        updatedAt: now,
        topics: subject.topics.map((topic) => topic.id === modal.topicId
          ? {
              ...topic,
              updatedAt: now,
              subtopics: initial
                ? topic.subtopics.map((subtopic) => subtopic.id === nodeId ? { ...subtopic, title: form.title, description: form.description, updatedAt: now } : subtopic)
                : [...topic.subtopics, { id: nodeId, title: form.title, description: form.description, notes: [], links: [], createdAt: now, updatedAt: now }],
            }
          : topic),
      }));
      setActiveNode({ type: "subtopic", id: nodeId });
      setExpandedTopics((current) => new Set([...current, modal.topicId]));
    }

    if (modal.kind === "note" || modal.kind === "link") {
      const collection = modal.kind === "note" ? "notes" : "links";
      let itemId = initial?.id;
      if (!itemId) itemId = createId();
      updateNode(modal.subjectId, modal.nodeType, modal.nodeId, (node) => ({
        ...node,
        updatedAt: now,
        [collection]: initial
          ? node[collection].map((item) => item.id === itemId ? { ...item, ...form, updatedAt: now } : item)
          : [...node[collection], { id: itemId, ...form, createdAt: now, updatedAt: now }],
      }));
    }

    setModal(null);
  };

  const deleteSubject = (subject) => {
    if (!window.confirm(`Delete “${subject.title}” and all of its topics, notes, and links? This cannot be undone.`)) return;
    setWorkspace((current) => ({ ...current, subjects: current.subjects.filter((item) => item.id !== subject.id) }));
    if (currentSubjectId === subject.id) {
      setCurrentSubjectId(null);
      setActiveNode(null);
    }
  };

  const deleteTopic = (topic) => {
    if (!window.confirm(`Delete “${topic.title}” and all of its subtopics, notes, and links?`)) return;
    updateSubject(currentSubject.id, (subject) => ({
      ...subject,
      topics: subject.topics.filter((item) => item.id !== topic.id),
      updatedAt: Date.now(),
    }));
    if (activeNode?.id === topic.id || topic.subtopics.some((item) => item.id === activeNode?.id)) {
      const fallback = currentSubject.topics.find((item) => item.id !== topic.id);
      setActiveNode(fallback ? { type: "topic", id: fallback.id } : null);
    }
  };

  const deleteSubtopic = (subtopic, topic) => {
    if (!window.confirm(`Delete “${subtopic.title}” and all of its notes and links?`)) return;
    updateSubject(currentSubject.id, (subject) => ({
      ...subject,
      topics: subject.topics.map((item) => item.id === topic.id
        ? { ...item, subtopics: item.subtopics.filter((child) => child.id !== subtopic.id), updatedAt: Date.now() }
        : item),
      updatedAt: Date.now(),
    }));
    if (activeNode?.id === subtopic.id) setActiveNode({ type: "topic", id: topic.id });
  };

  const deleteNodeItem = (collection, item, nodeType = activeNode?.type, nodeId = activeNode?.id) => {
    if (!window.confirm(`Delete “${item.title}”?`)) return;
    updateNode(currentSubject.id, nodeType, nodeId, (node) => ({
      ...node,
      [collection]: node[collection].filter((entry) => entry.id !== item.id),
      updatedAt: Date.now(),
    }));
  };

  const toggleTopicExpanded = (topicId) => {
    setExpandedTopics((current) => {
      const next = new Set(current);
      if (next.has(topicId)) next.delete(topicId);
      else next.add(topicId);
      return next;
    });
  };

  const openSearchResult = (item) => {
    const subject = workspace.subjects.find((entry) => entry.id === item.subjectId);
    if (!subject) return;
    if (item.kind === "subject") {
      selectSubject(subject);
    } else {
      setCurrentSubjectId(subject.id);
      setActiveNode({ type: item.nodeType, id: item.nodeId });
      if (item.nodeType === "subtopic") {
        const parent = findParentTopic(subject, item.nodeId);
        if (parent) setExpandedTopics((current) => new Set([...current, parent.id]));
      }
      setMobileNavOpen(false);
      setSearchQuery("");
    }
  };

  const exportBackup = () => {
    const payload = { ...workspace, product: "E-Note", version: 1, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `e-note-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const importBackup = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || !Array.isArray(parsed.subjects)) throw new Error("This file is not a valid E-Note backup.");
      if (!window.confirm("Importing a backup replaces the workspace currently stored on this device. Continue?")) return;
      setWorkspace(normalizeWorkspace(parsed));
      setCurrentSubjectId(null);
      setActiveNode(null);
      setExpandedTopics(new Set());
      setMobileNavOpen(false);
    } catch (error) {
      window.alert(error.message || "Could not read this backup file.");
    } finally {
      event.target.value = "";
    }
  };

  const toggleTheme = () => setWorkspace((current) => ({ ...current, theme: current.theme === "dark" ? "light" : "dark" }));

  const eraseAllData = async () => {
    setIsErasing(true);
    suppressSaveRef.current = true;
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    try {
      await clearWorkspaceStorage();
      setWorkspace({ subjects: [], theme: "light" });
      setCurrentSubjectId(null);
      setActiveNode(null);
      setExpandedTopics(new Set());
      setSearchQuery("");
      setMobileNavOpen(false);
      setModal(null);
      setSaveError("");
      setSaveStatus("Fresh local workspace");
      setEraseDialogOpen(false);
      setEraseConfirmation("");
      setNotice({ severity: "success", message: "All E-Note subjects, topics, notes, links, and saved preferences have been erased from this device." });
    } catch (error) {
      setNotice({ severity: "error", message: error.message || "E-Note could not erase all local data." });
    } finally {
      suppressSaveRef.current = false;
      setIsErasing(false);
    }
  };

  if (!ready) {
    return (
      <ThemeProvider theme={muiTheme}>
        <CssBaseline />
        <div className="loading-screen">
          <div className="brand-mark"><Icon name="book" size={23} /></div>
          <span className="loading-wordmark">E-Note</span>
          <span className="loading-caption">Opening your local workspace…</span>
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider theme={muiTheme}>
      <CssBaseline />
      <div className="app-shell">
      {mobileNavOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)} />}
      <aside className={`sidebar ${mobileNavOpen ? "sidebar-open" : ""}`}>
        <div className="brand-lockup">
          <div className="brand-mark"><Icon name="book" size={22} /></div>
          <div className="brand-name">E-Note<span>.</span><small>PERSONAL KNOWLEDGE SPACE</small></div>
          <button className="icon-button sidebar-close" aria-label="Close navigation" onClick={() => setMobileNavOpen(false)}><Icon name="close" /></button>
        </div>

        <div className="sidebar-workspace-label">WORKSPACE</div>
        <button className={`workspace-nav ${!currentSubject ? "active" : ""}`} onClick={() => { setCurrentSubjectId(null); setActiveNode(null); setMobileNavOpen(false); }}>
          <Icon name="grid" size={17} /><span>Overview</span><span className="nav-count">{totalCounts.subjects}</span>
        </button>

        <div className="sidebar-section-heading">
          <span>YOUR SUBJECTS</span>
          <button className="tiny-icon-button" aria-label="Add subject" title="Add subject" onClick={() => openModal("subject")}><Icon name="plus" size={16} /></button>
        </div>
        <div className="sidebar-subject-list">
          {workspace.subjects.length ? workspace.subjects.map((subject) => (
            <SidebarSubject
              key={subject.id}
              subject={subject}
              active={currentSubjectId === subject.id}
              count={countSubjectContent(subject).topics}
              onClick={() => selectSubject(subject)}
            />
          )) : (
            <div className="sidebar-empty">Your subjects will appear here.</div>
          )}
        </div>

        <div className="sidebar-bottom">
          <div className="storage-indicator"><span className="storage-dot" /><div><strong>Device storage</strong><small>{saveStatus}</small></div></div>
          {saveError && <p className="storage-error" title={saveError}>Storage issue: {saveError}</p>}
          <div className="sidebar-utilities">
            <Button size="small" variant="outlined" color="inherit" startIcon={<FileDownloadOutlinedIcon fontSize="small" />} onClick={exportBackup}>Export</Button>
            <Button size="small" variant="outlined" color="inherit" startIcon={<FileUploadOutlinedIcon fontSize="small" />} onClick={() => importInputRef.current?.click()}>Import</Button>
          </div>
          <Button
            className="erase-data-button"
            color="error"
            variant="text"
            fullWidth
            startIcon={<DeleteForeverOutlinedIcon fontSize="small" />}
            onClick={() => setEraseDialogOpen(true)}
          >
            Erase all data
          </Button>
          <div className="sidebar-footnote">Your workspace stays in this browser on this device.</div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu-button" aria-label="Open navigation" onClick={() => setMobileNavOpen(true)}><Icon name="menu" /></button>
            <div className="breadcrumbs"><span>E-Note</span><Icon name="chevron" size={13} /><strong>{currentSubject ? currentSubject.title : "Overview"}</strong></div>
          </div>
          <div className="topbar-actions">
            <div className="search-wrap">
              <Icon name="search" size={17} />
              <input
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                onKeyDown={(event) => event.key === "Escape" && setSearchQuery("")}
                placeholder="Search your workspace"
                aria-label="Search your workspace"
              />
              {searchQuery && <button className="search-clear" aria-label="Clear search" onClick={() => setSearchQuery("")}><Icon name="close" size={14} /></button>}
              {searchQuery.trim() && (
                <div className="search-results">
                  <div className="search-results-label">SEARCH RESULTS</div>
                  {filteredSearch.length ? filteredSearch.map((item, index) => (
                    <button key={`${item.subjectId}-${item.nodeId || item.title}-${index}`} className="search-result" onClick={() => openSearchResult(item)}>
                      <span className="search-result-icon"><Icon name={item.kind === "subject" ? "folder" : "note"} size={15} /></span>
                      <span><strong>{item.title}</strong><small>{item.context}</small></span>
                      <Icon name="chevron" size={14} />
                    </button>
                  )) : <div className="search-no-results">No matches found.</div>}
                </div>
              )}
            </div>
            <MuiIconButton className="icon-button theme-toggle" aria-label={`Switch to ${workspace.theme === "dark" ? "light" : "dark"} mode`} title={`Switch to ${workspace.theme === "dark" ? "light" : "dark"} mode`} onClick={toggleTheme} size="small">
              <Icon name={workspace.theme === "dark" ? "sun" : "moon"} size={18} />
            </MuiIconButton>
            <Button className="button button-primary top-add-button mui-action-button" variant="contained" onClick={() => openModal("subject")} startIcon={<Icon name="plus" size={16} />}>New subject</Button>
          </div>
        </header>

        <div className="page-content">
          {!currentSubject ? (
            <>
              <section className="dashboard-intro">
                <div>
                  <span className="eyebrow"><span className="eyebrow-dot" /> YOUR PERSONAL KNOWLEDGE SPACE</span>
                  <h1>Good ideas,<br className="mobile-break" /> kept together<span className="heading-period">.</span></h1>
                  <p>Bring your subjects, notes, and useful links into one clear workspace.</p>
                </div>
                <Button className="button button-primary intro-cta mui-action-button" variant="contained" onClick={() => openModal("subject")} startIcon={<Icon name="plus" size={17} />}>Create a subject</Button>
              </section>

              <section className="stats-grid" aria-label="Workspace totals">
                <div className="stat-card"><div className="stat-icon violet"><Icon name="folder" /></div><div><span>Subjects</span><strong>{totalCounts.subjects}</strong></div></div>
                <div className="stat-card"><div className="stat-icon blue"><Icon name="layers" /></div><div><span>Topics</span><strong>{totalCounts.topics + totalCounts.subtopics}</strong></div></div>
                <div className="stat-card"><div className="stat-icon amber"><Icon name="note" /></div><div><span>Notes</span><strong>{totalCounts.notes}</strong></div></div>
                <div className="stat-card"><div className="stat-icon green"><Icon name="link" /></div><div><span>Saved links</span><strong>{totalCounts.links}</strong></div></div>
              </section>

              <section className="dashboard-section">
                <div className="section-heading"><div><span className="eyebrow">ORGANIZE YOUR KNOWLEDGE</span><h2>Your subjects</h2></div><button className="text-button" onClick={() => openModal("subject")}><Icon name="plus" size={16} />Add subject</button></div>
                {workspace.subjects.length ? (
                  <div className="subject-grid">
                    {workspace.subjects.map((subject) => {
                      const counts = countSubjectContent(subject);
                      return (
                        <button key={subject.id} className="subject-card" onClick={() => selectSubject(subject)} style={{ "--subject-color": subject.color }}>
                          <div className="subject-card-top"><span className="subject-card-icon"><Icon name="folder" size={19} /></span><Icon name="arrow" className="subject-arrow" size={17} /></div>
                          <h3>{subject.title}</h3>
                          <p>{subject.description || "A space for your ideas and references."}</p>
                          <div className="subject-card-meta"><span>{counts.topics} {counts.topics === 1 ? "topic" : "topics"}</span><span className="meta-separator" /><span>{counts.notes} {counts.notes === 1 ? "note" : "notes"}</span></div>
                        </button>
                      );
                    })}
                    <button className="subject-card add-subject-card" onClick={() => openModal("subject")}><span className="add-card-icon"><Icon name="plus" size={19} /></span><strong>Add another subject</strong><small>Make room for something new</small></button>
                  </div>
                ) : (
                  <EmptyState
                    icon="folder"
                    title="Start with your first subject"
                    description="Create a subject for anything you want to learn, plan, research, or keep track of. Your workspace starts completely empty."
                    action="Create your first subject"
                    onAction={() => openModal("subject")}
                  />
                )}
              </section>

              {recentNotes.length > 0 && (
                <section className="dashboard-section recent-section">
                  <div className="section-heading"><div><span className="eyebrow">PICK UP WHERE YOU LEFT OFF</span><h2>Recently edited notes</h2></div></div>
                  <div className="recent-grid">
                    {recentNotes.map((note) => (
                      <button key={note.id} className="recent-note" onClick={() => { setCurrentSubjectId(note.subject.id); setActiveNode({ type: note.nodeType, id: note.node.id }); if (note.nodeType === "subtopic") { const parent = findParentTopic(note.subject, note.node.id); if (parent) setExpandedTopics((current) => new Set([...current, parent.id])); } }}>
                        <span className="recent-note-icon"><Icon name="note" size={16} /></span><span className="recent-note-copy"><strong>{note.title}</strong><small>{note.subject.title} · {note.node.title}</small></span><span className="recent-date">{formatDate(note.updatedAt)}</span>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              <div className="local-note"><Icon name="check" size={15} /><span>Private by default. Your notes are saved locally and are not uploaded to an account.</span></div>
            </>
          ) : (
            <>
              <section className="subject-page-heading" style={{ "--subject-color": currentSubject.color }}>
                <div className="subject-heading-main">
                  <div className="subject-heading-icon"><Icon name="folder" size={21} /></div>
                  <div><span className="eyebrow">SUBJECT</span><h1>{currentSubject.title}</h1><p>{currentSubject.description || "Organize topics, notes, and reference links in this subject."}</p></div>
                </div>
                <div className="subject-heading-actions">
                  <button className="button button-quiet" onClick={() => openModal("subject", { initial: currentSubject })}><Icon name="edit" size={16} />Edit</button>
                  <button className="button button-primary" onClick={() => openModal("topic", { subjectId: currentSubject.id })}><Icon name="plus" size={16} />Add topic</button>
                  <button className="icon-button danger-hover" aria-label="Delete subject" title="Delete subject" onClick={() => deleteSubject(currentSubject)}><Icon name="trash" size={17} /></button>
                </div>
              </section>

              <section className="workspace-layout">
                <aside className="topic-tree-panel">
                  <div className="tree-panel-heading"><div><span className="eyebrow">STRUCTURE</span><h2>Topics <span>{currentSubject.topics.length}</span></h2></div><button className="tiny-icon-button" aria-label="Add topic" title="Add topic" onClick={() => openModal("topic", { subjectId: currentSubject.id })}><Icon name="plus" size={17} /></button></div>
                  {currentSubject.topics.length ? (
                    <div className="topic-tree-list">
                      {currentSubject.topics.map((topic) => {
                        const expanded = expandedTopics.has(topic.id);
                        const topicActive = activeNode?.type === "topic" && activeNode.id === topic.id;
                        const counts = { notes: topic.notes.length, subtopics: topic.subtopics.length };
                        return (
                          <div className="tree-branch" key={topic.id}>
                            <div className={`tree-topic-row ${topicActive ? "selected" : ""}`}>
                              <button className="tree-topic-select" aria-expanded={expanded} onClick={() => { setActiveNode({ type: "topic", id: topic.id }); toggleTopicExpanded(topic.id); }}>
                                <span className={`tree-chevron ${expanded ? "expanded" : ""}`}><Icon name="chevron" size={13} /></span>
                                <Icon name="layers" size={16} />
                                <span className="tree-item-title">{topic.title}</span>
                              </button>
                              <div className="tree-row-actions">
                                <button className="tiny-icon-button" aria-label={`Add subtopic to ${topic.title}`} title="Add subtopic" onClick={() => openModal("subtopic", { subjectId: currentSubject.id, topicId: topic.id })}><Icon name="plus" size={14} /></button>
                                <button className="tiny-icon-button" aria-label={`Edit ${topic.title}`} title="Edit topic" onClick={() => openModal("topic", { subjectId: currentSubject.id, initial: topic })}><Icon name="edit" size={13} /></button>
                                <button className="tiny-icon-button danger-hover" aria-label={`Delete ${topic.title}`} title="Delete topic" onClick={() => deleteTopic(topic)}><Icon name="trash" size={13} /></button>
                              </div>
                            </div>
                            {expanded && topic.subtopics.length > 0 && (
                              <div className="subtopic-tree-list">
                                {topic.subtopics.map((subtopic) => {
                                  const active = activeNode?.type === "subtopic" && activeNode.id === subtopic.id;
                                  return (
                                    <div className={`tree-subtopic-row ${active ? "selected" : ""}`} key={subtopic.id}>
                                      <button className="tree-subtopic-select" onClick={() => setActiveNode({ type: "subtopic", id: subtopic.id })}>
                                        <span className="subtopic-branch-line" /><Icon name="folder" size={14} /><span className="tree-item-title">{subtopic.title}</span>
                                      </button>
                                      <div className="tree-row-actions">
                                        <button className="tiny-icon-button" aria-label={`Edit ${subtopic.title}`} title="Edit subtopic" onClick={() => openModal("subtopic", { subjectId: currentSubject.id, topicId: topic.id, initial: subtopic })}><Icon name="edit" size={13} /></button>
                                        <button className="tiny-icon-button danger-hover" aria-label={`Delete ${subtopic.title}`} title="Delete subtopic" onClick={() => deleteSubtopic(subtopic, topic)}><Icon name="trash" size={13} /></button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                            {expanded && topic.subtopics.length === 0 && <button className="add-subtopic-inline" onClick={() => openModal("subtopic", { subjectId: currentSubject.id, topicId: topic.id })}>+ Add a subtopic</button>}
                            <div className="tree-topic-meta">{counts.subtopics} {counts.subtopics === 1 ? "subtopic" : "subtopics"} · {counts.notes} {counts.notes === 1 ? "note" : "notes"}</div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="tree-empty"><Icon name="layers" size={20} /><p>No topics yet.</p><button onClick={() => openModal("topic", { subjectId: currentSubject.id })}>Create a topic</button></div>
                  )}
                  <div className="tree-tip"><Icon name="spark" size={15} /><span>Keep it structured: topics contain subtopics, notes, and links.</span></div>
                </aside>

                <div className="node-content-panel">
                  {selectedNode ? (
                    <>
                      <div className="node-heading">
                        <div className="node-heading-copy">
                          <div className="node-breadcrumb"><span>{currentSubject.title}</span><Icon name="chevron" size={12} />{activeNode.type === "subtopic" && parentTopic && <><span>{parentTopic.title}</span><Icon name="chevron" size={12} /></>}<span>{activeNode.type === "topic" ? "TOPIC" : "SUBTOPIC"}</span></div>
                          <h2>{selectedNode.title}</h2>
                          <p>{selectedNode.description || (activeNode.type === "topic" ? "Add notes, links, or subtopics to build out this topic." : "Add notes and useful links to this subtopic.")}</p>
                        </div>
                        <div className="node-heading-actions">
                          {activeNode.type === "topic" && <button className="button button-quiet" onClick={() => openModal("subtopic", { subjectId: currentSubject.id, topicId: selectedNode.id })}><Icon name="plus" size={15} />Subtopic</button>}
                          <button className="icon-button" aria-label={`Edit ${selectedNode.title}`} title="Edit" onClick={() => openModal(activeNode.type, { subjectId: currentSubject.id, topicId: parentTopic?.id, initial: selectedNode })}><Icon name="edit" size={16} /></button>
                          <button className="icon-button danger-hover" aria-label={`Delete ${selectedNode.title}`} title="Delete" onClick={() => activeNode.type === "topic" ? deleteTopic(selectedNode) : deleteSubtopic(selectedNode, parentTopic)}><Icon name="trash" size={16} /></button>
                        </div>
                      </div>

                      {activeNode.type === "topic" && selectedNode.subtopics.length > 0 && (
                        <div className="subtopic-chips">
                          {selectedNode.subtopics.map((subtopic) => <button key={subtopic.id} onClick={() => setActiveNode({ type: "subtopic", id: subtopic.id })}><Icon name="folder" size={14} />{subtopic.title}<Icon name="chevron" size={12} /></button>)}
                        </div>
                      )}

                      <div className="content-section-heading"><div><span className="eyebrow">YOUR CONTENT</span><h3>Notes <span>{selectedNode.notes.length}</span></h3></div><button className="button button-small button-quiet" onClick={() => openModal("note", { subjectId: currentSubject.id, nodeType: activeNode.type, nodeId: selectedNode.id })}><Icon name="plus" size={15} />Add note</button></div>
                      {selectedNode.notes.length ? (
                        <div className="notes-grid">
                          {selectedNode.notes.map((note) => <NoteCard key={note.id} note={note} onEdit={() => openModal("note", { subjectId: currentSubject.id, nodeType: activeNode.type, nodeId: selectedNode.id, initial: note })} onDelete={() => deleteNodeItem("notes", note)} />)}
                        </div>
                      ) : (
                        <div className="inline-empty"><div className="inline-empty-icon"><Icon name="note" size={18} /></div><div><strong>No notes in this section</strong><p>Capture an idea, an explanation, or something worth remembering.</p></div><button className="text-button" onClick={() => openModal("note", { subjectId: currentSubject.id, nodeType: activeNode.type, nodeId: selectedNode.id })}>Add note <Icon name="arrow" size={14} /></button></div>
                      )}

                      <div className="content-section-heading links-section-heading"><div><span className="eyebrow">REFERENCE MATERIAL</span><h3>Links <span>{selectedNode.links.length}</span></h3></div><button className="button button-small button-quiet" onClick={() => openModal("link", { subjectId: currentSubject.id, nodeType: activeNode.type, nodeId: selectedNode.id })}><Icon name="plus" size={15} />Add link</button></div>
                      {selectedNode.links.length ? (
                        <div className="links-list">
                          {selectedNode.links.map((link) => <LinkRow key={link.id} link={link} onEdit={() => openModal("link", { subjectId: currentSubject.id, nodeType: activeNode.type, nodeId: selectedNode.id, initial: link })} onDelete={() => deleteNodeItem("links", link)} />)}
                        </div>
                      ) : (
                        <div className="links-empty"><Icon name="link" size={16} /><span>No reference links saved here.</span><button onClick={() => openModal("link", { subjectId: currentSubject.id, nodeType: activeNode.type, nodeId: selectedNode.id })}>Add a link</button></div>
                      )}
                    </>
                  ) : (
                    <EmptyState
                      icon="layers"
                      title={currentSubject.topics.length ? "Choose a topic to get started" : "Your subject is ready"}
                      description={currentSubject.topics.length ? "Select a topic from the structure panel to view and manage its content." : "Add your first topic. You can then create subtopics, notes, and reference links."}
                      action={!currentSubject.topics.length ? "Add your first topic" : undefined}
                      onAction={() => openModal("topic", { subjectId: currentSubject.id })}
                    />
                  )}
                </div>
              </section>
            </>
          )}

          <footer className="page-footer"><span>© {new Date().getFullYear()} E-Note</span><span>Thoughtfully simple. Stored locally.</span></footer>
        </div>
      </main>

      <input ref={importInputRef} type="file" accept="application/json,.json" className="visually-hidden" onChange={importBackup} />
      {modal && <Modal key={`${modal.kind}-${modal.initial?.id || "new"}-${modal.topicId || ""}`} modal={modal} onClose={() => setModal(null)} onSave={saveModal} />}

      <Dialog
        open={eraseDialogOpen}
        onClose={() => { if (!isErasing) { setEraseDialogOpen(false); setEraseConfirmation(""); } }}
        maxWidth="xs"
        fullWidth
        aria-labelledby="erase-data-title"
      >
        <DialogTitle id="erase-data-title" sx={{ pb: 1, fontWeight: 800 }}>Erase all E-Note data?</DialogTitle>
        <DialogContent sx={{ pt: "8px !important" }}>
          <Alert severity="warning" variant="outlined" sx={{ mb: 2, borderRadius: 2 }}>
            This permanently removes every subject, topic, subtopic, note, link, and saved theme preference from this browser. This action cannot be undone.
          </Alert>
          <TextField
            autoFocus
            fullWidth
            size="small"
            label="Type ERASE to confirm"
            value={eraseConfirmation}
            onChange={(event) => setEraseConfirmation(event.target.value)}
            disabled={isErasing}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button color="inherit" onClick={() => { setEraseDialogOpen(false); setEraseConfirmation(""); }} disabled={isErasing}>Cancel</Button>
          <Button color="error" variant="contained" onClick={eraseAllData} disabled={eraseConfirmation.trim() !== "ERASE" || isErasing}>
            {isErasing ? "Erasing…" : "Erase permanently"}
          </Button>
        </DialogActions>
      </Dialog>
      <Snackbar open={Boolean(notice)} autoHideDuration={5000} onClose={() => setNotice(null)} anchorOrigin={{ vertical: "bottom", horizontal: "right" }}>
        {notice ? <Alert severity={notice.severity} variant="filled" onClose={() => setNotice(null)} sx={{ borderRadius: 2, boxShadow: 5 }}>{notice.message}</Alert> : <span />}
      </Snackbar>
      </div>
    </ThemeProvider>
  );
}

export default App;
