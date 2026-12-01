import { createSignal, For, onMount, Show } from "solid-js";
import BookCard from "../components/BookCard";
import BookForm from "../components/BookForm";
import {
  createBookId,
  createSeedBooks,
  loadBooks,
  saveBooks,
  type Book,
  type BookDraft,
  type ReadingStatus,
} from "../lib/books";

export default function Home() {
  const [books, setBooks] = createSignal<Book[]>([]);
  const [ready, setReady] = createSignal(false);
  const [editingId, setEditingId] = createSignal<string | null>(null);
  const [storageNotice, setStorageNotice] = createSignal("");

  const readingCount = () =>
    books().filter((book) => book.status === "reading").length;
  const finishedCount = () =>
    books().filter((book) => book.status === "finished").length;

  onMount(() => {
    try {
      setBooks(loadBooks(window.localStorage));
    } catch {
      setBooks(createSeedBooks());
      setStorageNotice(
        "Browser storage is unavailable. Changes will be lost when you reload.",
      );
    } finally {
      setReady(true);
    }
  });

  function commit(nextBooks: Book[]) {
    setBooks(nextBooks);
    try {
      saveBooks(window.localStorage, nextBooks);
      setStorageNotice("");
    } catch {
      setStorageNotice(
        "Browser storage is unavailable. Changes will be lost when you reload.",
      );
    }
  }

  function addBook(draft: BookDraft) {
    commit([...books(), { ...draft, id: createBookId() }]);
  }

  function updateBook(id: string, draft: BookDraft) {
    commit(
      books().map((book) => (book.id === id ? { ...book, ...draft } : book)),
    );
    setEditingId(null);
  }

  function changeStatus(id: string, status: ReadingStatus) {
    commit(
      books().map((book) => (book.id === id ? { ...book, status } : book)),
    );
  }

  function removeBook(id: string) {
    commit(books().filter((book) => book.id !== id));
    if (editingId() === id) setEditingId(null);
  }

  return (
    <div class="site-shell">
      <header class="site-header">
        <a class="wordmark" href="/" aria-label="Shelf home">
          <svg viewBox="0 0 28 30" aria-hidden="true">
            <path d="M3 3h8v23H3zM13 3h5v23h-5zM20 5l4-1 4 21-4 1z" />
          </svg>
          <span>shelf<span class="wordmark-dot">.</span></span>
        </a>
        <p class="device-note"><span /> Saved on this device</p>
      </header>

      <main>
        <section class="intro" aria-labelledby="page-title">
          <div class="intro-copy">
            <p class="eyebrow">READ AT YOUR OWN PACE</p>
            <h1 id="page-title">Books worth<br /><em>making time for.</em></h1>
            <p class="intro-description">
              Keep your next read close, follow what you are reading, and enjoy
              looking back at the stories you have finished.
            </p>
          </div>

          <div class="reading-stats" aria-label="Reading summary">
            <div>
              <strong>{books().length}</strong>
              <span>On your shelf</span>
            </div>
            <div>
              <strong>{readingCount()}</strong>
              <span>Reading now</span>
            </div>
            <div>
              <strong>{finishedCount()}</strong>
              <span>Finished</span>
            </div>
          </div>
        </section>

        <div class="workspace">
          <aside class="add-panel" aria-labelledby="add-book-title">
            <div class="panel-heading">
              <span class="panel-number">01</span>
              <h2 id="add-book-title">Add a book</h2>
            </div>
            <p class="panel-intro">What would you like to read next?</p>
            <BookForm onSubmit={addBook} />
            <p class="privacy-note">
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <rect x="4" y="8" width="12" height="9" rx="2" />
                <path d="M7 8V6a3 3 0 0 1 6 0v2" />
              </svg>
              Your list stays in this browser.
            </p>
          </aside>

          <section class="list-panel" aria-labelledby="reading-list-title">
            <div class="list-header">
              <div>
                <p class="section-kicker">YOUR COLLECTION</p>
                <h2 id="reading-list-title">My reading list</h2>
              </div>
              <span class="book-count">
                {books().length} {books().length === 1 ? "book" : "books"}
              </span>
            </div>

            {storageNotice() && (
              <p class="storage-notice" role="status">{storageNotice()}</p>
            )}

            <Show
              when={ready()}
              fallback={<p class="loading-state">Opening your shelf…</p>}
            >
              <Show
                when={books().length > 0}
                fallback={
                  <div class="empty-state">
                    <svg viewBox="0 0 80 80" aria-hidden="true">
                      <path d="M14 18h20v48H14zM38 18h13v48H38zM56 23l10-3 12 43-10 3z" />
                      <path class="empty-state-detail" d="M20 27h8M20 33h8M43 27h3M43 33h3" />
                    </svg>
                    <h3>Your shelf is empty</h3>
                    <p>Add a book and start a new reading journey.</p>
                  </div>
                }
              >
                <div class="book-list">
                  <For each={books()}>
                    {(book) => (
                      <BookCard
                        book={book}
                        editing={editingId() === book.id}
                        onEdit={() => setEditingId(book.id)}
                        onCancel={() => setEditingId(null)}
                        onRemove={() => removeBook(book.id)}
                        onSave={(draft) => updateBook(book.id, draft)}
                        onStatusChange={(status) => changeStatus(book.id, status)}
                      />
                    )}
                  </For>
                </div>
              </Show>
            </Show>
          </section>
        </div>
      </main>

      <footer class="site-footer">
        <p>Make room for a good story.</p>
        <p>No account. Just your books.</p>
      </footer>
    </div>
  );
}
