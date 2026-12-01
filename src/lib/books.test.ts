import { describe, expect, it } from "vitest";
import {
  BOOKS_STORAGE_KEY,
  createSeedBooks,
  loadBooks,
  saveBooks,
  type Book,
} from "./books";

class MemoryStorage implements Storage {
  private values = new Map<string, string>();

  get length() {
    return this.values.size;
  }

  clear() {
    this.values.clear();
  }

  getItem(key: string) {
    return this.values.get(key) ?? null;
  }

  key(index: number) {
    return Array.from(this.values.keys())[index] ?? null;
  }

  removeItem(key: string) {
    this.values.delete(key);
  }

  setItem(key: string, value: string) {
    this.values.set(key, String(value));
  }
}

describe("book storage", () => {
  it("seeds three books only when no saved record exists", () => {
    const storage = new MemoryStorage();

    const books = loadBooks(storage);

    expect(books).toHaveLength(3);
    expect(books.map((book) => book.title)).toEqual([
      "The Night Post",
      "A Field Guide to Small Gardens",
      "Salt & Starlight",
    ]);
    expect(JSON.parse(storage.getItem(BOOKS_STORAGE_KEY)!)).toEqual(books);
    expect(loadBooks(storage)).toEqual(books);
  });

  it("preserves an empty list instead of seeding it again", () => {
    const storage = new MemoryStorage();
    loadBooks(storage);

    saveBooks(storage, []);

    expect(storage.getItem(BOOKS_STORAGE_KEY)).toBe("[]");
    expect(loadBooks(storage)).toEqual([]);
    expect(loadBooks(storage)).toEqual([]);
  });

  it("round-trips titles, authors, and every reading status", () => {
    const storage = new MemoryStorage();
    const books: Book[] = createSeedBooks().map((book, index) => ({
      ...book,
      title: `Edited title ${index + 1}`,
      author: `Edited author ${index + 1}`,
    }));

    saveBooks(storage, books);

    expect(loadBooks(storage)).toEqual(books);
    expect(new Set(loadBooks(storage).map((book) => book.status))).toEqual(
      new Set(["to-read", "reading", "finished"]),
    );
  });

  it("keeps valid books and ignores malformed saved entries", () => {
    const storage = new MemoryStorage();
    const [validBook] = createSeedBooks();
    storage.setItem(
      BOOKS_STORAGE_KEY,
      JSON.stringify([validBook, null, { ...validBook, status: "paused" }]),
    );

    expect(loadBooks(storage)).toEqual([validBook]);

    storage.setItem(BOOKS_STORAGE_KEY, "not valid JSON");
    expect(loadBooks(storage)).toEqual([]);
  });
});
