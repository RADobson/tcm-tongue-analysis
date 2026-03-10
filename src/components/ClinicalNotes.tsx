"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { ClinicalNote } from "@/types";
import { format } from "date-fns";

interface ClinicalNotesProps {
  analysisId: string;
}

export default function ClinicalNotes({ analysisId }: ClinicalNotesProps) {
  const [notes, setNotes] = useState<ClinicalNote[]>([]);
  const [newNote, setNewNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const supabase = createClient();

  useEffect(() => {
    loadNotes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [analysisId]);

  async function loadNotes() {
    const { data } = await supabase
      .from("clinical_notes")
      .select("*")
      .eq("analysis_id", analysisId)
      .order("created_at", { ascending: true });

    if (data) setNotes(data);
  }

  async function addNote() {
    if (!newNote.trim()) return;
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { error } = await supabase.from("clinical_notes").insert({
      analysis_id: analysisId,
      practitioner_id: user.id,
      content: newNote.trim(),
    });

    if (!error) {
      setNewNote("");
      loadNotes();
    }
    setLoading(false);
  }

  async function updateNote(id: string) {
    if (!editContent.trim()) return;

    const { error } = await supabase
      .from("clinical_notes")
      .update({ content: editContent.trim() })
      .eq("id", id);

    if (!error) {
      setEditingId(null);
      setEditContent("");
      loadNotes();
    }
  }

  async function deleteNote(id: string) {
    const { error } = await supabase
      .from("clinical_notes")
      .delete()
      .eq("id", id);

    if (!error) loadNotes();
  }

  return (
    <div className="space-y-4">
      <h3 className="font-semibold">Clinical Notes</h3>

      {/* Existing notes */}
      {notes.length > 0 && (
        <div className="space-y-3">
          {notes.map((note) => (
            <div key={note.id} className="bg-tcm-bg rounded-xl p-4">
              {editingId === note.id ? (
                <div className="space-y-3">
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    className="input-field min-h-[80px]"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => updateNote(note.id)}
                      className="btn-primary text-sm py-1.5 px-3"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="btn-secondary text-sm py-1.5 px-3"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-sm whitespace-pre-wrap">{note.content}</p>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs text-tcm-muted">
                      {format(
                        new Date(note.created_at),
                        "MMM d, yyyy 'at' h:mm a"
                      )}
                      {note.updated_at !== note.created_at && " (edited)"}
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setEditingId(note.id);
                          setEditContent(note.content);
                        }}
                        className="text-xs text-tcm-text-dim hover:text-tcm-text"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteNote(note.id)}
                        className="text-xs text-red-400 hover:text-red-300"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      {/* New note form */}
      <div className="space-y-3">
        <textarea
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          className="input-field min-h-[100px]"
          placeholder="Add clinical observations, treatment plan, herbal formulas, acupuncture points, or follow-up notes..."
        />
        <button
          onClick={addNote}
          disabled={loading || !newNote.trim()}
          className="btn-primary text-sm py-2 px-4"
        >
          {loading ? "Adding..." : "Add Note"}
        </button>
      </div>
    </div>
  );
}
