import { useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";

const COLOR_OPTIONS = ["#6d63d9", "#3478c8", "#1c9a86", "#c27a37", "#ca6385", "#718096"];

const modalCopy = {
  subject: { create: "Create a subject", edit: "Edit subject", hint: "A subject is the top level of your workspace." },
  topic: { create: "Add a topic", edit: "Edit topic", hint: "Group related ideas inside this subject." },
  subtopic: { create: "Add a subtopic", edit: "Edit subtopic", hint: "Create a more specific section within this topic." },
  note: { create: "Write a note", edit: "Edit note", hint: "Keep useful details, explanations, and ideas here." },
  link: { create: "Add a link", edit: "Edit link", hint: "Save a reference so it stays with this section." },
};

export default function Modal({ modal, onClose, onSave }) {
  const isEditing = Boolean(modal.initial?.id);
  const [form, setForm] = useState(() => ({
    title: modal.initial?.title || "",
    description: modal.initial?.description || "",
    content: modal.initial?.content || "",
    url: modal.initial?.url || "",
    color: modal.initial?.color || COLOR_OPTIONS[0],
  }));
  const [error, setError] = useState("");
  const copy = modalCopy[modal.kind];

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (error) setError("");
  };

  const submit = (event) => {
    event.preventDefault();
    const title = form.title.trim();
    if (!title) {
      setError("Please enter a title.");
      return;
    }

    if (modal.kind === "link") {
      let parsedUrl;
      try {
        parsedUrl = new URL(form.url.trim());
      } catch {
        setError("Enter a valid link, including https://");
        return;
      }
      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        setError("Only http and https links are supported.");
        return;
      }
    }

    onSave({
      title,
      description: form.description.trim(),
      content: form.content.trim(),
      url: form.url.trim(),
      color: form.color,
    });
  };

  const showDescription = ["subject", "topic", "subtopic", "link"].includes(modal.kind);

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="sm" aria-labelledby="modal-title">
      <form onSubmit={submit}>
        <DialogTitle sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 2, pb: 1.5 }}>
          <Stack spacing={0.5}>
            <Typography variant="overline" sx={{ letterSpacing: 1.4, fontSize: 10, fontWeight: 800, color: "text.secondary" }}>
              E-NOTE WORKSPACE
            </Typography>
            <Typography id="modal-title" variant="h6" component="h2" sx={{ fontWeight: 800, letterSpacing: -0.4 }}>
              {copy[isEditing ? "edit" : "create"]}
            </Typography>
            <Typography variant="body2" color="text.secondary">{copy.hint}</Typography>
          </Stack>
          <IconButton aria-label="Close dialog" onClick={onClose} size="small">
            <CloseRoundedIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers sx={{ display: "grid", gap: 2.25, pt: "20px !important" }}>
          <TextField
            autoFocus
            fullWidth
            required
            label={modal.kind === "subject" ? "Subject name" : "Title"}
            value={form.title}
            onChange={(event) => update("title", event.target.value)}
            placeholder={modal.kind === "subject" ? "e.g. Product design" : "Give this a clear name"}
            inputProps={{ maxLength: 100 }}
          />

          {showDescription && (
            <TextField
              fullWidth
              multiline
              minRows={3}
              label="Description"
              value={form.description}
              onChange={(event) => update("description", event.target.value)}
              placeholder="Add a little context..."
              helperText="Optional"
              inputProps={{ maxLength: 500 }}
            />
          )}

          {modal.kind === "note" && (
            <TextField
              fullWidth
              multiline
              minRows={9}
              label="Note content"
              value={form.content}
              onChange={(event) => update("content", event.target.value)}
              placeholder="Start writing your note..."
            />
          )}

          {modal.kind === "link" && (
            <TextField
              fullWidth
              type="url"
              label="URL"
              value={form.url}
              onChange={(event) => update("url", event.target.value)}
              placeholder="https://example.com"
            />
          )}

          {modal.kind === "subject" && (
            <Stack spacing={1}>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>Subject color</Typography>
              <Stack direction="row" spacing={1.25} alignItems="center" role="group" aria-label="Choose subject color">
                {COLOR_OPTIONS.map((color) => (
                  <IconButton
                    key={color}
                    type="button"
                    aria-label={`Choose ${color}`}
                    aria-pressed={form.color === color}
                    onClick={() => update("color", color)}
                    sx={{
                      width: 34,
                      height: 34,
                      color: "white",
                      bgcolor: color,
                      border: form.color === color ? "3px solid" : "2px solid transparent",
                      borderColor: form.color === color ? "text.primary" : "transparent",
                      boxShadow: form.color === color ? `0 0 0 3px ${color}22` : "none",
                      transition: "transform 160ms ease, box-shadow 160ms ease",
                      "&:hover": { bgcolor: color, transform: "translateY(-2px) scale(1.06)" },
                    }}
                  >
                    {form.color === color && <CheckRoundedIcon fontSize="small" />}
                  </IconButton>
                ))}
              </Stack>
            </Stack>
          )}

          {error && <Typography role="alert" color="error" variant="body2">{error}</Typography>}
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2.25 }}>
          <Button color="inherit" onClick={onClose}>Cancel</Button>
          <Button variant="contained" type="submit">{isEditing ? "Save changes" : `Create ${modal.kind}`}</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
