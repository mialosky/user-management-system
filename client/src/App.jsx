import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:8080';

function App() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: '', email: '', photo: null });
  const [editingId, setEditingId] = useState(null);
  const [preview, setPreview] = useState(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await axios.get(`${API_URL}/users`);
      setUsers(res.data.users);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', form.name);
    formData.append('email', form.email);
    if (form.photo) formData.append('photo', form.photo);

    try {
      if (editingId) {
        await axios.put(`${API_URL}/users/${editingId}`, formData);
        alert('✅ User updated!');
      } else {
        await axios.post(`${API_URL}/users`, formData);
        alert('✅ User created!');
      }
      setForm({ name: '', email: '', photo: null });
      setEditingId(null);
      setPreview(null);
      fetchUsers();
    } catch (err) {
      alert('❌ Error: ' + (err.response?.data?.error || err.message));
    }
  };

  const handleEdit = (user) => {
    setForm({ name: user.name, email: user.email, photo: null });
    setEditingId(user.id);
    setPreview(user.photo_url);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin hapus user ini?')) return;
    try {
      await axios.delete(`${API_URL}/users/${id}`);
      alert('✅ User deleted!');
      fetchUsers();
    } catch (err) {
      alert('❌ Delete failed!');
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('❌ File max 5MB!');
        return;
      }
      setForm({ ...form, photo: file });
      setPreview(URL.createObjectURL(file));
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial' }}>
      <h1>👥 User Management System</h1>

      {/* Form Input */}
      <form onSubmit={handleSubmit} style={{ 
        marginBottom: '20px', 
        padding: '15px', 
        border: '1px solid #ccc',
        borderRadius: '8px'
      }}>
        <h3>{editingId ? '✏️ Edit User' : '➕ Tambah User Baru'}</h3>
        
        <div style={{ marginBottom: '10px' }}>
          <input
            type="text"
            placeholder="Nama Lengkap"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
            style={{ padding: '8px', width: '200px', marginRight: '10px' }}
          />
          
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
            style={{ padding: '8px', width: '200px' }}
          />
        </div>

        <div style={{ marginBottom: '10px' }}>
          <input
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            style={{ marginRight: '10px' }}
          />
          {preview && (
            <img src={preview} alt="Preview" style={{ 
              width: '50px', 
              height: '50px', 
              objectFit: 'cover',
              borderRadius: '50%',
              marginLeft: '10px'
            }} />
          )}
        </div>

        <button type="submit" style={{ 
          padding: '8px 20px', 
          background: editingId ? '#ffc107' : '#28a745',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer'
        }}>
          {editingId ? 'Update' : 'Simpan'}
        </button>
        
        {editingId && (
          <button 
            type="button" 
            onClick={() => {
              setEditingId(null);
              setForm({ name: '', email: '', photo: null });
              setPreview(null);
            }}
            style={{ 
              marginLeft: '10px',
              padding: '8px 20px', 
              background: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
        )}
      </form>

      {/* Tabel User */}
      <table border="1" cellPadding="10" style={{ 
        width: '100%', 
        borderCollapse: 'collapse' 
      }}>
        <thead style={{ background: '#1651f2' }}>
          <tr>
            <th>ID</th>
            <th>Foto</th>
            <th>Nama</th>
            <th>Email</th>
            <th>Tanggal Daftar</th>
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          {users.length === 0 ? (
            <tr>
              <td colSpan="6" style={{ textAlign: 'center' }}>
                📭 Belum ada user
              </td>
            </tr>
          ) : (
            users.map((user) => (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>
                  {user.photo_url ? (
                    <img 
                      src={user.photo_url} 
                      alt={user.name} 
                      style={{ 
                        width: '50px', 
                        height: '50px', 
                        objectFit: 'cover',
                        borderRadius: '50%' 
                      }} 
                    />
                  ) : (
                    <div style={{ 
                      width: '50px', 
                      height: '50px', 
                      background: '#ddd',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      👤
                    </div>
                  )}
                </td>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{new Date(user.created_at).toLocaleDateString()}</td>
                <td>
                  <button 
                    onClick={() => handleEdit(user)}
                    style={{ 
                      marginRight: '5px',
                      padding: '5px 10px',
                      background: '#ffc107',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    ✏️ Edit
                  </button>
                  <button 
                    onClick={() => handleDelete(user.id)}
                    style={{ 
                      padding: '5px 10px',
                      background: '#dc3545',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer'
                    }}
                  >
                    🗑️ Hapus
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default App;