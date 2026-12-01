export const BOOKS_STORAGE_KEY = "shelf.books.v1";

export const READING_STATUSES = ["to-read", "reading", "finished"] as const;

export type ReadingStatus = (typeof READING_STATUSES)[number];

export interface Book {
  id: string;
  title: string;
  author: string;
  status: ReadingStatus;
}

export interface BookDraft {
  title: string;
  author: string;
  status: ReadingStatus;
}

export const STATUS_LABELS: Record<ReadingStatus, string> = {
  "to-read": "To read",
  reading: "Reading",
  finished: "Finished",
};

export function createSeedBooks(): Book[] {
  return [
    {
      id: "seed-night-post",
      title: "The Night Post",
      author: "Clara Wren",
      status: "reading",
    },
    {
      id: "seed-small-gardens",
      title: "A Field Guide to Small Gardens",
      author: "Theo Bell",
      status: "to-read",
    },
    {
      id: "seed-salt-and-starlight",
      title: "Salt & Starlight",
      author: "Mina Ellis",
      status: "finished",
    },
  ];
}

export function createBookId(): string {
  return globalThis.crypto?.randomUUID?.() ??
    `book-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function isBook(value: unknown): value is Book {
  if (!value || typeof value !== "object") return false;

  const book = value as Record<string, unknown>;
  return (
    typeof book.id === "string" &&
    typeof book.title === "string" &&
    typeof book.author === "string" &&
    typeof book.status === "string" &&
    READING_STATUSES.includes(book.status as ReadingStatus)
  );
}

export function loadBooks(storage: Storage): Book[] {
  const saved = storage.getItem(BOOKS_STORAGE_KEY);

  if (saved === null) {
    const seeds = createSeedBooks();
    saveBooks(storage, seeds);
    return seeds;
  }

  try {
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.filter(isBook) : [];
  } catch {
    return [];
  }
}

export function saveBooks(storage: Storage, books: Book[]): void {
  storage.setItem(BOOKS_STORAGE_KEY, JSON.stringify(books));
}
