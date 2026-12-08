# E-Note — Personal Knowledge Space

E-Note is a responsive, device-local knowledge workspace built with React, Vite, and Material UI. It starts empty and lets you organize information around any subject:

- **Subject → Topic → Subtopic** hierarchy.
- Notes and reference links can be attached to a topic or a subtopic.
- Add, rename, recolor, and delete subjects; edit or delete topics, subtopics, notes, and links.
- Search across subjects, topics, notes, and links.
- Light and dark themes, with the selected theme saved in the local workspace.
- Material UI dialogs, forms, buttons, alerts, and cards, with subtle hover and focus transitions.

## Local data and privacy

E-Note uses IndexedDB as its primary persistence layer, with `localStorage` as a fallback when IndexedDB is unavailable. Data remains in the current browser profile on the current device; there is no account, server, or automatic cross-device synchronization.

Use **Export** and **Import** in the sidebar to move a JSON backup manually between devices or browsers. Import replaces the current local workspace.

Use **Erase all data** in the sidebar to permanently clear E-Note's IndexedDB workspace and `localStorage` fallback. The app asks you to type `ERASE` before it performs the operation. This also resets the saved theme to light mode.

## Run locally

```bash
npm install
npm run dev
```

Create a production build with:

```bash
npm run build
```
