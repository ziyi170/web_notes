import React, { useState, useEffect, useCallback } from 'react';

const API = process.env.REACT_APP_API_URL || '';

const s = {
  page: { minHeight: '100vh', background: '#f5f4f0', fontFamily: "'Inter', sans-serif", color: '#1a1a1a' },
  header: { background: '#1a1a1a', color: '#fff', padding: '0 24px', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  headerTitle: { fontSize: '16px', fontWeight: '600', letterSpacing: '-0.3px' },
  headerRight: { display: 'flex', alignItems: 'center', gap: '12px' },
  userName: { fontSize: '13px', color: '#888' },
  logoutBtn: { fontSize: '13px', background: 'transparent', border: '1px solid #333', color: '#ccc', borderRadius: '6px', padding: '5px 12px', cursor: 'pointer' },
  container: { maxWidth: '680px', margin: '0 auto', padding: '32px 16px' },
  authCard: { background: '#fff', border: '1px solid #e5e5e5', borderRadius: '12px', padding: '32px', maxWidth: '360px', margin: '80px auto' },
  authTitle: { fontSize: '20px', fontWeight: '600', marginBottom: '24px', textAlign: 'center' },
  input: { width: '100%', padding: '10px 12px', border: '1px solid #e5e5e5', borderRadius: '8px', fontSize: '14px', fontFamily: "'Inter', sans-serif", outline: 'none', boxSizing: 'border-box', marginBottom: '12px' },
  btn: { width: '100%', padding: '10px', background: '#1a1a1a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: '500', cursor: 'pointer', fontFamily: "'Inter', sans-serif' "},
  switchLink: { textAlign: 'center', marginTop: '16px', fontSize: '13px', color: '#888' },
  switchBtn: { background: 'none', border: 'none', color: '#1a1a1a', cursor: 'pointer', fontWeight: '500', fontSize: '13px', textDecoration: 'underline' },
  error: { background: '#fff0f0', border: '1px solid #fcc', borderRadius: '8px', padding: '10px 14px', fontSize: '13px', color: '#c00', marginBottom: '12px' },
  composeCard: { background: '#fff', border: '1px solid #e5e5e5', borderRadius: '12px', padding: '20px', marginBottom: '20px' },
  composeTitle: { fontSize: '14px', fontWeight: '500', marginBottom: '8px', color: '#555' },
  titleInput: { width: '100%', padding: '10px 12px', border: '1px solid #e5e5e5', borderRadius: '8px', fontSize: '15px', fontWeight: '500', fontFamily: "'Inter', sans-serif", outline: 'none', boxSizing: 'border-box', marginBottom: '8px' },
  contentInput: { width: '100%', padding: '10px 12px', border: '1px solid #e5e5e5', borderRadius: '8px', fontSize: '14px', fontFamily: "'Inter', sans-serif", outline: 'none', boxSizing: 'border-box', resize: 'vertical', minHeight: '80px' },
  addBtn: { marginTop: '10px', padding: '8px 20px', background: '#1a1a1a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '13px', fontWeight: '500', cursor: 'pointer' },
  noteCard: { background: '#fff', border: '1px solid #e5e5e5', borderRadius: '12px', padding: '18px 20px', marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px' },
  noteTitle: { fontSize: '15px', fontWeight: '500', marginBottom: '4px' },
  noteContent: { fontSize: '13px', color: '#666', lineHeight: '1.5' },
  noteDate: { fontSize: '11px', color: '#bbb', marginTop: '8px' },
  deleteBtn: { background: 'transparent', border: '1px solid #e5e5e5', color: '#bbb', borderRadius: '6px', padding: '4px 10px', fontSize: '12px', cursor: 'pointer', flexShrink: 0, transition: 'all 0.15s' },
  empty: { textAlign: 'center', color: '#bbb', fontSize: '14px', padding: '48px 0' },
  sectionLabel: { fontSize: '12px', color: '#bbb', fontWeight: '500', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '12px' },
};

function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = async () => {
    setError('');
    try {
      const res = await fetch(`${API}/api/auth/${mode === 'login' ? 'login' : 'register'}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Error');
      onLogin(data.token, data.user);
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div style={s.page}>
      <div style={s.authCard}>
        <div style={s.authTitle}>{mode === 'login' ? 'Sign in' : 'Create account'}</div>
        {error && <div style={s.error}>{error}</div>}
        <input style={s.input} placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} />
        <input style={s.input} placeholder="Password" type="password" value={password} onChange={e => setPassword(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && submit()} />
        <button style={s.btn} onClick={submit}>{mode === 'login' ? 'Sign in' : 'Register'}</button>
        <div style={s.switchLink}>
          {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button style={s.switchBtn} onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}>
            {mode === 'login' ? 'Register' : 'Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('user')); } catch { return null; } });
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  const fetchNotes = useCallback(async () => {
    if (!token) return;
    const res = await fetch(`${API}/api/notes`, { headers });
    if (res.ok) setNotes(await res.json());
  }, [token]);

  useEffect(() => { fetchNotes(); }, [fetchNotes]);

  const handleLogin = (tok, usr) => {
    localStorage.setItem('token', tok);
    localStorage.setItem('user', JSON.stringify(usr));
    setToken(tok);
    setUser(usr);
  };

  const logout = () => {
    localStorage.clear();
    setToken(null);
    setUser(null);
    setNotes([]);
  };

  const addNote = async () => {
    if (!title.trim()) return;
    const res = await fetch(`${API}/api/notes`, {
      method: 'POST', headers,
      body: JSON.stringify({ title, content }),
    });
    if (res.ok) { setTitle(''); setContent(''); fetchNotes(); }
  };

  const deleteNote = async (id) => {
    await fetch(`${API}/api/notes/${id}`, { method: 'DELETE', headers });
    setNotes(n => n.filter(x => x.id !== id));
  };

  if (!token) return <AuthScreen onLogin={handleLogin} />;

  return (
    <div style={s.page}>
      <header style={s.header}>
        <div style={s.headerTitle}>Notes</div>
        <div style={s.headerRight}>
          <span style={s.userName}>{user?.username}</span>
          <button style={s.logoutBtn} onClick={logout}>Sign out</button>
        </div>
      </header>

      <div style={s.container}>
        <div style={s.composeCard}>
          <div style={s.composeTitle}>New note</div>
          <input style={s.titleInput} placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} />
          <textarea style={s.contentInput} placeholder="Write something..." value={content} onChange={e => setContent(e.target.value)} />
          <button style={s.addBtn} onClick={addNote}>Add note</button>
        </div>

        <div style={s.sectionLabel}>{notes.length} {notes.length === 1 ? 'note' : 'notes'}</div>

        {notes.length === 0
          ? <div style={s.empty}>No notes yet. Add one above.</div>
          : [...notes].reverse().map(note => (
            <div key={note.id} style={s.noteCard}>
              <div style={{ flex: 1 }}>
                <div style={s.noteTitle}>{note.title}</div>
                {note.content && <div style={s.noteContent}>{note.content}</div>}
                <div style={s.noteDate}>{new Date(note.created_at).toLocaleString()}</div>
              </div>
              <button style={s.deleteBtn} onClick={() => deleteNote(note.id)}>Delete</button>
            </div>
          ))
        }
      </div>
    </div>
  );
}
