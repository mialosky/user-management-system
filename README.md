# 👥 User Management System

## 📝 Deskripsi
Aplikasi manajemen user berbasis web dengan fitur CRUD. User dapat tambah, lihat, edit, dan hapus data pengguna termasuk foto profil. Foto disimpan di MinIO (Object Storage), data metadata disimpan di PostgreSQL (Database).

## 🛠️ Tech Stack
Komponen                    Teknologi

Frontend                    ReactJS + Vite

Backend                     Node.js + Express

Database                    PostgreSQL

Object Storage              MinIO

Container                   Docker + Docker Compose

📦 Fitur
✅ Tambah user baru (nama, email, foto profil)
✅ Lihat daftar semua user
✅ Lihat detail user
✅ Edit data user
✅ Hapus user (termasuk foto di MinIO)
✅ Validasi email format
✅ Batas ukuran file 5MB
✅ Upload foto ke MinIO

🚀 Cara Menjalankan
Prerequisites
Docker Desktop terinstall
Port 8080, 5173, 5432, 9000, 9001 tersedia

Langkah
# 1. Jalankan semua service
docker-compose up -d

# 2. Tunggu 30 detik, lalu akses:
# - Frontend: http://localhost:5173
# - API: http://localhost:8080
# - MinIO Console: http://localhost:9001
#   (login: minioadmin/minioadmin)

🔐 Environment Variables
# PostgreSQL
POSTGRES_USER=admin
POSTGRES_PASSWORD=admin123
POSTGRES_DB=userdb

# MinIO
MINIO_ROOT_USER=minioadmin
MINIO_ROOT_PASSWORD=minioadmin

# API
API_PORT=8080
DB_HOST=postgres
MINIO_HOST=minio


📡📝 Contoh Request (Cara Testing dengan Postman)

1. Install Postman
Download di: https://www.postman.com/downloads/

2. Setup Request
Method          Endpoint        Body Type

POST            /users          form-data

GET             /users          

GET             /users/:id      

PUT             /users/:id      form-data

DELETE          /users/:id     

3. Test Endpoint

A. Test POST /users (Tambah User) 
Pilih Method: POST 
URL: http://localhost:8080/users 
Tab Body → Form-data Isi: name, email, photo
Klik Send Screenshot response 

B. Test GET /users (Lihat Semua ) 
Pilih Method: GET 
URL: http://localhost:8080/users 
Klik Send Screenshot response 

C. GET /users/:id (Lihat 1 User)
Pilih Method: GET
URL: http://localhost:8080/users/1
Klik Send

D. Test PUT /users/:id (Edit User) 
Pilih Method: PUT URL: http://localhost:8080/users/1 
Tab Body → Form-data Isi: name, email, photo 
 Klik Send Screenshot response

E. Test DELETE /users/:id (Hapus User) 
Pilih Method: DELETE 
URL: http://localhost:8080/users/1 
Klik Send Screenshot response

✅Screenshot Demo :
![screenshot/POST users.png](<screenshot/POST users.png>)
![screenshot/GET users.png](<screenshot/GET users.png>)
![screenshot/GET user1.png](<screenshot/GET user1.png>)
![screenshot/PUT users id.png](<screenshot/PUT users id.png>)
![screenshot/DELETE users id.png](<screenshot/DELETE users id.png>)
![screenshot/Postman to MinIO.png](<screenshot/Postman to MinIO.png>)
![screenshot/Postman to MinIO2.png](<screenshot/Postman to MinIO2.png>)

🐳 Docker Services
Service        Port     Fungsi

Frontend       5173     Tampilan website

API            8080     Backend API

PostgreSQL     5432     Database

MinIO API      9000     Object Storage

MinIO Console  9001     Web UI MinIO


⚠️ Limitasi
Ukuran File: Maksimal 5MB per foto
Format File: Hanya gambar (jpeg, jpg, png, gif)
Email: Harus format valid (user@domain.com)
Storage: File disimpan di MinIO, bukan di database

💡 Ide Improvement
Authentication: Tambah login/register system
Pagination: Tambah pagination untuk daftar user
Search: Tambah fitur pencarian user
File Preview: Tambah preview foto sebelum upload
Export: Tambah fitur export data ke Excel
Image Optimization: Kompresi foto sebelum upload
Cloud Storage: Integrasi dengan AWS S3 atau Google Cloud Storage

👤 Author
Nama: Fahmi Amrullah
Kelas: XII TKJ 1
Tanggal: 5 Maret 2026

Screenshot :
![screenshot/Tabel.png!](screenshot/Tabel.png)
[screenshot/Test POST 1.png](<screenshot/Test POST 1.png>)
![screenshot/Test GET 1.png](<screenshot/Test GET 1.png>)
![screenshot/Test PUT 1.png](<screenshot/Test PUT 1.png>)
![screenshot/Test Delete 1.png](<screenshot/Test Delete 1.png>)
![screenshot/Test delete 2.png](<screenshot/Test delete 2.png>)
![screenshot/Test MinIO Sebelum Dihapus.png](<screenshot/Test MinIO Sebelum Dihapus.png>)
![screenshot/Test PUT 1.png screenshot/Test MinIO sesudah dihapus.png](<screenshot/Test PUT 1.png>)