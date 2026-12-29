import { useState } from "react";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

const notesQueryKey = ["notes"];

async function fetchNotes(signal) {
  const response = await fetch("/api/notes", { signal });
  if (!response.ok) {
    throw new Error(`Unable to load notes (HTTP ${response.status}).`);
  }

  const notes = await response.json();
  if (!Array.isArray(notes)) {
    throw new Error("The notes response was not a list.");
  }
  return notes;
}

async function saveNote(note) {
  const response = await fetch("/api/notes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(note),
  });

  if (!response.ok) {
    const result = await response.json();
    throw new Error(
      result.error || `Unable to save note (HTTP ${response.status}).`
    );
  }

  return response.json();
}

async function deleteNote(noteId) {
  const response = await fetch(`/api/notes/${noteId}`, {
    method: "DELETE",
  });
  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.error || `Unable to delete note (HTTP ${response.status}).`
    );
  }

  return result;
}

function NotesApp() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [formError, setFormError] = useState("");

  const notesQuery = useQuery({
    queryKey: notesQueryKey,
    queryFn: ({ signal }) => fetchNotes(signal),
  });

  const saveNoteMutation = useMutation({
    mutationFn: saveNote,
    onSuccess: async () => {
      setTitle("");
      setDescription("");
      await queryClient.invalidateQueries({ queryKey: notesQueryKey });
    },
  });

  const deleteNoteMutation = useMutation({
    mutationFn: deleteNote,
    onMutate: async (noteId) => {
      await queryClient.cancelQueries({ queryKey: notesQueryKey });
      const previousNotes = queryClient.getQueryData(notesQueryKey);

      if (previousNotes) {
        queryClient.setQueryData(
          notesQueryKey,
          previousNotes.filter((note) => note.id !== noteId)
        );
      }

      return { previousNotes };
    },
    onError: (_error, _noteId, context) => {
      if (context?.previousNotes) {
        queryClient.setQueryData(notesQueryKey, context.previousNotes);
      }
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: notesQueryKey }),
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (!trimmedTitle || !trimmedDescription) {
      setFormError("Please enter both a title and a description.");
      return;
    }

    setFormError("");
    saveNoteMutation.mutate({
      title: trimmedTitle,
      description: trimmedDescription,
    });
  };

  return (
    <section className="container py-4">
      <div className="card">
        <div className="card-body">
          <h2 className="card-title">Notes App</h2>

          <form onSubmit={handleSubmit} className="mb-4">
            <div className="mb-3">
              <label className="form-label" htmlFor="note-title">
                Title
              </label>
              <input
                id="note-title"
                className="form-control"
                type="text"
                value={title}
                maxLength={120}
                required
                onChange={(event) => {
                  setTitle(event.target.value);
                  setFormError("");
                  if (saveNoteMutation.isSuccess) {
                    saveNoteMutation.reset();
                  }
                }}
              />
            </div>

            <div className="mb-3">
              <label className="form-label" htmlFor="note-description">
                Description
              </label>
              <textarea
                id="note-description"
                className="form-control"
                rows="3"
                value={description}
                maxLength={2000}
                required
                onChange={(event) => {
                  setDescription(event.target.value);
                  setFormError("");
                  if (saveNoteMutation.isSuccess) {
                    saveNoteMutation.reset();
                  }
                }}
              />
            </div>

            {formError && (
              <div className="alert alert-warning" role="alert">
                {formError}
              </div>
            )}

            {saveNoteMutation.isError && (
              <div className="alert alert-danger" role="alert">
                {saveNoteMutation.error.message}
              </div>
            )}

            {saveNoteMutation.isSuccess && (
              <div className="alert alert-success" role="status">
                Note saved successfully.
              </div>
            )}

            <button
              className="btn btn-primary"
              type="submit"
              disabled={saveNoteMutation.isPending}
            >
              {saveNoteMutation.isPending ? "Saving..." : "Save Note"}
            </button>
          </form>

          <h3 className="h4">Saved Notes</h3>

          {deleteNoteMutation.isPending && (
            <p className="alert alert-info py-2" role="status">
              Deleting note...
            </p>
          )}

          {deleteNoteMutation.isError && (
            <div className="alert alert-danger" role="alert">
              Unable to delete note: {deleteNoteMutation.error.message}
            </div>
          )}

          {notesQuery.isPending && (
            <div className="d-flex align-items-center gap-2" role="status">
              <span className="spinner-border spinner-border-sm" aria-hidden="true" />
              <span>Loading notes...</span>
            </div>
          )}

          {notesQuery.isError && (
            <div className="alert alert-danger" role="alert">
              {notesQuery.error.message}
            </div>
          )}

          {notesQuery.data?.length === 0 && (
            <p className="text-body-secondary">No notes yet. Add one above.</p>
          )}

          {notesQuery.data?.length > 0 && (
            <div className="list-group">
              {notesQuery.data.map((note) => (
                <article
                  className="list-group-item d-flex justify-content-between align-items-start gap-3"
                  key={note.id}
                >
                  <div>
                    <h4 className="h5 mb-1">{note.title}</h4>
                    <p className="mb-0">{note.description}</p>
                  </div>
                  <button
                    className="btn btn-outline-danger btn-sm"
                    type="button"
                    disabled={deleteNoteMutation.isPending}
                    onClick={() => deleteNoteMutation.mutate(note.id)}
                  >
                    Delete
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default NotesApp;