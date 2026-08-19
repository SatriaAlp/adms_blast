# PANDUAN DEPLOYMENT ADMS BLAST KE CPANEL
**Domain:** `https://armadadigital.icu`
**Tanggal Update:** 18 Agustus 2026

---

## 📁 Struktur File di Zip Ini:
- `app.js` -> Entry point aplikasi Node.js Express & WhatsApp Engine.
- `package.json` -> Daftar dependencies backend.
- `public/` -> Berisi hasil build React SPA Vite yang sudah terkompilasi untuk domain `armadadigital.icu`.
- `schema.sql` -> Struktur 19 tabel database MySQL & data awal Super Admin (Satria Alparezi).
- `src/` -> Source code controllers, routes, middleware, whatsapp manager, dll.
- `.env.cpanel` -> Template konfigurasi database cPanel.

---

## 🚀 LANGKAH-LANGKAH DEPLOYMENT DI CPANEL:

### 1. Buat Database MySQL di cPanel
1. Buka cPanel -> Masuk ke menu **MySQL Database Wizard** (atau **MySQL Databases**).
2. Buat database baru, contoh: `cpaneluser_adms` (sesuaikan prefix username cPanel Anda).
3. Buat user database baru dan buat password yang kuat, contoh: `cpaneluser_dbuser`.
4. Hubungkan user ke database tersebut dan centang **ALL PRIVILEGES**.
5. Buka **phpMyAdmin** di cPanel -> Pilih database yang baru dibuat -> Klik tab **Import** -> Pilih file `schema.sql` dari zip ini -> Klik **Go / Kirim**.

---

### 2. Setup Node.js App di cPanel
1. Buka cPanel -> Cari menu **Setup Node.js App**.
2. Klik **Create Application**:
   - **Node.js version**: Pilih versi **18.x** atau **20.x** (disarankan 20.x LTS).
   - **Application mode**: `Production`
   - **Application root**: `adms_blast` (atau folder tempat file diekstrak, bisa juga `public_html` jika ingin di root domain).
   - **Application URL**: `armadadigital.icu`
   - **Application startup file**: `app.js`
3. Klik **Create**.

---

### 3. Upload File & Ekstrak
1. Buka **File Manager** cPanel.
2. Masuk ke folder Application root yang dibuat tadi (misal: `/home/cpaneluser/adms_blast` atau `public_html`).
3. Upload file `ADMS_BLAST_cPanel_armadadigital.icu.zip`.
4. Klik kanan file zip tersebut -> **Extract**.
5. Hapus file zip setelah selesai diekstrak.

---

### 4. Konfigurasi File .env
1. Di File Manager cPanel, aktifkan centang **"Show Hidden Files (dotfiles)"** di menu Settings (kanan atas).
2. Cari file `.env.cpanel` lalu **Rename** menjadi `.env`.
3. Klik kanan file `.env` -> **Edit**:
   - Ubah `DATABASE_URL`, `DB_USER`, `DB_PASSWORD`, dan `DB_NAME` sesuai akun database cPanel yang dibuat di Langkah 1.
   - Contoh:
     ```env
     PORT=5000
     NODE_ENV=production
     DATABASE_URL="mysql://cpaneluser_dbuser:PasswordDatabaseAnda@127.0.0.1:3306/cpaneluser_adms"
     DB_HOST=127.0.0.1
     DB_PORT=3306
     DB_USER=cpaneluser_dbuser
     DB_PASSWORD=PasswordDatabaseAnda
     DB_NAME=cpaneluser_adms
     JWT_SECRET=adms_blast_armadadigital_icu_jwt_secret_2026_super_secure
     JWT_EXPIRES_IN=7d
     CLIENT_ORIGIN=https://armadadigital.icu,http://armadadigital.icu,https://www.armadadigital.icu
     ```
4. Klik **Save Changes**.

---

### 5. Install NPM Packages & Jalankan Server
1. Buka kembali menu **Setup Node.js App** di cPanel.
2. Klik tombol **Run NPM Install** (atau masuk via Terminal cPanel dan jalankan `npm install`).
3. Setelah selesai, klik tombol **Restart Application**.
4. Aktifkan **SSL (HTTPS)** di menu cPanel **SSL/TLS Status** / **AutoSSL** untuk domain `armadadigital.icu`.

---

### 6. Login Pertama Kali
Buka browser dan akses **`https://armadadigital.icu/login`**:
- **Email**: `alparezisatria@gmail.com`
- **Password**: `bintang123`
*(Atau Master Super Admin: `superadmin@admsblast.com` / `passwordsuper123!`)*
