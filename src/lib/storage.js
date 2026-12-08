import { normalizeWorkspace, createEmptyWorkspace } from "./model";

const DATABASE_NAME = "e-note-local-workspace";
const DATABASE_VERSION = 1;
const STORE_NAME = "workspace";
const STORAGE_KEY = "e-note-workspace-fallback";

let databasePromise;
let pendingWrite = Promise.resolve();

function openDatabase() {
  if (databasePromise) return databasePromise;

  databasePromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not available in this browser."));
      return;
    }

    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: "key" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Could not open local database."));
    request.onblocked = () => reject(new Error("The local database is blocked by another tab."));
  }).catch((error) => {
    databasePromise = undefined;
    throw error;
  });

  return databasePromise;
}

function readFallback() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? normalizeWorkspace(JSON.parse(saved)) : createEmptyWorkspace();
  } catch {
    return createEmptyWorkspace();
  }
}

export async function readWorkspace() {
  try {
    const database = await openDatabase();
    const record = await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readonly");
      const request = transaction.objectStore(STORE_NAME).get("root");
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error || new Error("Could not read local data."));
    });

    if (record?.value) return normalizeWorkspace(record.value);

    // Migrate any earlier fallback copy into IndexedDB on the first successful open.
    const fallback = readFallback();
    if (fallback.subjects.length || fallback.theme !== "light") {
      await writeToIndexedDB(database, fallback);
    }
    return fallback;
  } catch {
    return readFallback();
  }
}

function writeToIndexedDB(database, value) {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).put({ key: "root", value });
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error("Could not save local data."));
    transaction.onabort = () => reject(transaction.error || new Error("Local save was interrupted."));
  });
}

export function writeWorkspace(value) {
  const workspace = normalizeWorkspace(value);
  const operation = pendingWrite.then(async () => {
    try {
      const database = await openDatabase();
      await writeToIndexedDB(database, workspace);
      return "indexeddb";
    } catch {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
        return "localstorage";
      } catch {
        throw new Error("This browser could not save the workspace. Check available site storage.");
      }
    }
  });
  pendingWrite = operation.catch(() => undefined);
  return operation;
}


/** Clear all E-Note workspace data from this browser profile. */
export async function clearWorkspaceStorage() {
  // Wait for any already-started save before clearing, preventing a late write from restoring data.
  await pendingWrite.catch(() => undefined);
  let indexedDbError = null;
  if (typeof indexedDB !== "undefined") {
    try {
      const database = await openDatabase();
      await new Promise((resolve, reject) => {
        const transaction = database.transaction(STORE_NAME, "readwrite");
        transaction.objectStore(STORE_NAME).clear();
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error || new Error("Could not erase IndexedDB data."));
        transaction.onabort = () => reject(transaction.error || new Error("Erasing local data was interrupted."));
      });
    } catch (error) {
      indexedDbError = error;
    }
  }

  let fallbackError = null;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    fallbackError = error;
  }

  if (indexedDbError || fallbackError) {
    const detail = indexedDbError?.message || fallbackError?.message || "Browser storage could not be cleared.";
    throw new Error(`E-Note could not confirm that all local data was erased. ${detail}`);
  }
}
