import { For, Show } from "solid-js";
import {
  READING_STATUSES,
  STATUS_LABELS,
  type Book,
  type BookDraft,
  type ReadingStatus,
} from "../lib/books";
import BookForm from "./BookForm";

interface BookCardProps {
  book: Book;
  editing: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onRemove: () => void;
  onSave: (draft: BookDraft) => void;
  onStatusChange: (status: ReadingStatus) => void;
}

export default function BookCard(props: BookCardProps) {
  return (
    <article
      class={props.editing ? "book-card book-card--editing" : "book-card"}
      aria-label={props.book.title}
    >
      <Show
        when={props.editing}
        fallback={
          <>
            <div class="book-details">
              <span class={`status-marker status-marker--${props.book.status}`} />
              <div>
                <h3>{props.book.title}</h3>
                <p>by {props.book.author}</p>
              </div>
            </div>

            <div class="book-controls">
              <label class="status-field">
                <span class="sr-only">Status for {props.book.title}</span>
                <select
                  class={`status-select status-select--${props.book.status}`}
                  aria-label={`Status for ${props.book.title}`}
                  value={props.book.status}
                  onChange={(event) =>
                    props.onStatusChange(
                      event.currentTarget.value as ReadingStatus,
                    )
                  }
                >
                  <For each={READING_STATUSES}>
                    {(status) => (
                      <option value={status}>{STATUS_LABELS[status]}</option>
                    )}
                  </For>
                </select>
              </label>
              <div class="book-actions">
                <button
                  class="icon-button"
                  type="button"
                  aria-label={`Edit ${props.book.title}`}
                  title="Edit book"
                  onClick={props.onEdit}
                >
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <path d="m12.8 3.8 3.4 3.4-8.5 8.5-4.1.7.7-4.1 8.5-8.5Z" />
                    <path d="m11.4 5.2 3.4 3.4" />
                  </svg>
                  <span>Edit</span>
                </button>
                <button
                  class="icon-button icon-button--remove"
                  type="button"
                  aria-label={`Remove ${props.book.title}`}
                  title="Remove book"
                  onClick={props.onRemove}
                >
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M3.5 5.5h13M8 2.8h4l.7 2.7H7.3L8 2.8ZM5.5 5.5l.7 11h7.6l.7-11M8.5 8.5v5M11.5 8.5v5" />
                  </svg>
                  <span>Remove</span>
                </button>
              </div>
            </div>
          </>
        }
      >
        <BookForm
          initial={props.book}
          onSubmit={props.onSave}
          onCancel={props.onCancel}
        />
      </Show>
    </article>
  );
}
