import { createSignal, For } from "solid-js";
import {
  READING_STATUSES,
  STATUS_LABELS,
  type Book,
  type BookDraft,
  type ReadingStatus,
} from "../lib/books";

interface BookFormProps {
  initial?: Book;
  onSubmit: (draft: BookDraft) => void;
  onCancel?: () => void;
}

export default function BookForm(props: BookFormProps) {
  const [error, setError] = createSignal("");

  function handleSubmit(
    event: SubmitEvent & { currentTarget: HTMLFormElement },
  ) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const title = String(data.get("title") ?? "").trim();
    const author = String(data.get("author") ?? "").trim();

    if (!title || !author) {
      setError("Enter both a title and an author.");
      return;
    }

    setError("");
    props.onSubmit({
      title,
      author,
      status: String(data.get("status")) as ReadingStatus,
    });

    if (!props.initial) form.reset();
  }

  return (
    <form
      class={props.initial ? "book-form book-form--edit" : "book-form"}
      onSubmit={handleSubmit}
    >
      <label class="field">
        <span>Title</span>
        <input
          type="text"
          name="title"
          value={props.initial?.title ?? ""}
          placeholder="e.g. The Night Post"
          autocomplete="off"
          maxlength="200"
          required
        />
      </label>

      <label class="field">
        <span>Author</span>
        <input
          type="text"
          name="author"
          value={props.initial?.author ?? ""}
          placeholder="e.g. Clara Wren"
          autocomplete="off"
          maxlength="120"
          required
        />
      </label>

      <label class="field">
        <span>Status</span>
        <select
          name="status"
          aria-label="Status"
          value={props.initial?.status ?? "to-read"}
        >
          <For each={READING_STATUSES}>
            {(status) => (
              <option value={status}>{STATUS_LABELS[status]}</option>
            )}
          </For>
        </select>
      </label>

      {error() && <p class="form-error" role="alert">{error()}</p>}

      <div class="form-actions">
        <button class="button button--primary" type="submit">
          {props.initial ? "Save changes" : "Add to my shelf"}
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M4 10h12M11 5l5 5-5 5" />
          </svg>
        </button>
        {props.onCancel && (
          <button class="button button--text" type="button" onClick={props.onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
