"use client";
import { useEffect, useState } from "react";

export default function Page() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");

  const [showConfirm, setShowConfirm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const API = process.env.NEXT_PUBLIC_API_HOST || "http://localhost:3001";

  async function load() {
    try {
      const res = await fetch(API + "/notes");
      const data = await res.json();
      setNotes(data);
    } catch (e) {
      console.error(e);
      alert("Failed to fetch notes. Is the API running?");
    }
  }

  useEffect(() => { load(); }, []);

  async function addNote() {
    if (!title.trim()) return alert("Title required");
    await fetch(API + "/notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content }),
    });
    setTitle(""); setContent("");
    load();
  }

  function startEdit(note) {
    setEditingId(note.id);
    setEditTitle(note.title);
    setEditContent(note.content);
  }

  function cancelEdit() {
    setEditingId(null);
  }

  async function saveEdit(id) {
    if (!editTitle.trim()) return alert("Title required");
    await fetch(API + "/notes/" + id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: editTitle, content: editContent }),
    });
    setEditingId(null);
    load();
  }

  function confirmDelete(id) {
    setDeleteId(id);
    setShowConfirm(true);
  }

  async function performDelete() {
    await fetch(API + "/notes/" + deleteId, { method: "DELETE" });
    setShowConfirm(false);
    setDeleteId(null);
    load();
  }

  return (
    <div className="container">
      <div className="header">
        <h1>Notes</h1>
        <div>
          <button className="button" onClick={load}>Refresh</button>
        </div>
      </div>

      <div className="add-card">
        <input
          className="input"
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          className="input"
          rows={3}
          placeholder="Content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          style={{ marginTop: 8 }}
        />
        <div style={{ marginTop: 8 }}>
          <button className="button" onClick={addNote}>Add Note</button>
        </div>
      </div>

      <div className="notes-grid">
        {notes.map((n) => (
          <div key={n.id} className="note">
            {editingId === n.id ? (
              <>
                <div>
                  <input className="input" value={editTitle} onChange={(e)=>setEditTitle(e.target.value)} />
                  <textarea className="input" rows={4} value={editContent} onChange={(e)=>setEditContent(e.target.value)} style={{marginTop:8}} />
                </div>
                <div className="note-footer" style={{ display:'flex', justifyContent:'flex-end', gap:8, marginTop:8 }}>
                  <button className="button" onClick={()=>saveEdit(n.id)}>Save</button>
                  <button className="button" style={{ background:'#aaa' }} onClick={cancelEdit}>Cancel</button>
                </div>
              </>
            ) : (
              <>
                <div>
                  <h3>{n.title}</h3>
                  <p>{n.content}</p>
                </div>
                <div className="actions">
                  <button className="button" onClick={()=>startEdit(n)}>Edit</button>
                  <button className="button" style={{ background:'#d9534f' }} onClick={()=>confirmDelete(n.id)}>Delete</button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      {/* Delete modal */}
      {showConfirm && (
        <div style={{
          position:'fixed', inset:0, background:'rgba(0,0,0,0.4)',
          display:'flex', justifyContent:'center', alignItems:'center', zIndex:9999
        }}>
          <div style={{ background:'white', padding:20, borderRadius:10, width:320, textAlign:'center' }}>
            <h3 style={{ marginBottom:8 }}>Delete Note?</h3>
            <p style={{ marginBottom:16 }}>This action cannot be undone.</p>
            <div style={{ display:'flex', justifyContent:'center', gap:10 }}>
              <button className="button" onClick={()=>setShowConfirm(false)}>Cancel</button>
              <button className="button" style={{ background:'#d9534f' }} onClick={performDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}