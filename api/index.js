require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const Minio = require('minio');
const multer = require('multer');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs');

const app = express();

// Middleware
app.use(helmet());
app.use(morgan('dev'));
app.use(cors());
app.use(express.json());

// KONEKSI POSTGRESQL
const pool = new Pool({
  user: process.env.DB_USER || 'admin',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'userdb',
  password: process.env.DB_PASSWORD || 'admin123',
  port: 5432,
});

// KONEKSI MINIO
const minioClient = new Minio.Client({
  endPoint: process.env.MINIO_HOST || 'localhost',
  port: 9000,
  useSSL: false,
  accessKey: process.env.MINIO_USER || 'minioadmin',
  secretKey: process.env.MINIO_PASSWORD || 'minioadmin'
});

const bucketName = 'profiles';

// Setup Multer untuk upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = './uploads';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Only images are allowed (jpeg, jpg, png, gif)'));
  }
});

// ============ ENDPOINTS CRUD ============

// 1. CREATE - Tambah User Baru
app.post('/users', upload.single('photo'), async (req, res) => {
  try {
    const { name, email } = req.body;
    
    // Validasi input
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }
    
    // Validasi email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    let photoUrl = null;
    
    // Upload ke MinIO jika ada file
    if (req.file) {
      const fileName = `profile_${Date.now()}${path.extname(req.file.originalname)}`;
      await minioClient.putObject(bucketName, fileName, fs.createReadStream(req.file.path));
      photoUrl = `http://localhost:9000/${bucketName}/${fileName}`;
      fs.unlinkSync(req.file.path); // Hapus file temporary
    }

    // Simpan ke PostgreSQL
    const result = await pool.query(
      'INSERT INTO users (name, email, photo_url, created_at) VALUES ($1, $2, $3, NOW()) RETURNING *',
      [name, email, photoUrl]
    );

    res.status(201).json({
      message: 'User created successfully',
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ error: 'Server error: ' + error.message });
  }
});

// 2. READ - Lihat Semua User
app.get('/users', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM users ORDER BY id DESC');
    res.json({ users: result.rows });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// 3. READ - Lihat 1 User
app.get('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({ user: result.rows[0] });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// 4. UPDATE - Edit User
app.put('/users/:id', upload.single('photo'), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email } = req.body;

    // Ambil data user lama
    const oldUser = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    if (oldUser.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    let photoUrl = oldUser.rows[0].photo_url;

    // Jika ada file baru, upload ke MinIO
    if (req.file) {
      // Hapus file lama dari MinIO jika ada
      if (oldUser.rows[0].photo_url) {
        const oldFileName = oldUser.rows[0].photo_url.split('/').pop();
        try {
          await minioClient.removeObject(bucketName, oldFileName);
        } catch (e) { /* Ignore if file not found */ }
      }

      // Upload file baru
      const fileName = `profile_${Date.now()}${path.extname(req.file.originalname)}`;
      await minioClient.putObject(bucketName, fileName, fs.createReadStream(req.file.path));
      photoUrl = `http://localhost:9000/${bucketName}/${fileName}`;
      fs.unlinkSync(req.file.path);
    }

    // Update di PostgreSQL
    const result = await pool.query(
      'UPDATE users SET name = $1, email = $2, photo_url = $3, updated_at = NOW() WHERE id = $4 RETURNING *',
      [name || oldUser.rows[0].name, email || oldUser.rows[0].email, photoUrl, id]
    );

    res.json({
      message: 'User updated successfully',
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// 5. DELETE - Hapus User
app.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Ambil data user dulu
    const user = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    
    if (user.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Hapus file dari MinIO jika ada
    if (user.rows[0].photo_url) {
      const fileName = user.rows[0].photo_url.split('/').pop();
      try {
        await minioClient.removeObject(bucketName, fileName);
      } catch (e) { /* Ignore if file not found */ }
    }

    // Hapus dari PostgreSQL
    await pool.query('DELETE FROM users WHERE id = $1', [id]);

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// INIT - Buat tabel otomatis
const initDB = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        photo_url TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP
      )
    `);
    console.log('✅ Database table ready');

    // Buat bucket MinIO jika belum ada
    const buckets = await minioClient.listBuckets();
    if (!buckets.find(b => b.name === bucketName)) {
      await minioClient.makeBucket(bucketName, 'us-east-1');
      console.log('✅ MinIO bucket ready');
    }
  } catch (err) {
    console.error('❌ Init error:', err);
  }
};

const PORT = process.env.API_PORT || 8080;
app.listen(PORT, () => {
  console.log(`✅ API running on port ${PORT}`);
  initDB();
});