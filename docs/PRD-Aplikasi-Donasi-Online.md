# PRD

## Aplikasi Donasi Online

*MVP Simpel — Target Build Time ± 2 Jam*

Versi 1.0 | 6 Agustus 2026 | Status: Draft

---

## 1. Latar Belakang

Aplikasi donasi online terinspirasi dari Kitabisa.com dan Donasi Rumah Zakat, namun disederhanakan agar bisa dibangun dalam waktu ±2 jam (misal untuk hackathon, demo, atau POC). Fokus utama adalah alur inti: lihat campaign → pilih campaign → isi form donatur → checkout via payment gateway sandbox → dana terkumpul ter-update.

## 2. Tujuan Produk

- Menyediakan platform sederhana untuk galang dana berbasis campaign.
- Memungkinkan user berdonasi dengan atau tanpa identitas (anonim).
- Menampilkan progres dana terkumpul secara real-time (saat transaksi sukses).
- Menguji integrasi payment gateway sandbox end-to-end.

## 3. Target Pengguna

| Role | Deskripsi |
| --- | --- |
| Donatur (Public) | User umum yang browsing & donasi campaign, tidak perlu login |
| Admin (opsional, di luar scope 2 jam) | Pembuat campaign — untuk MVP, campaign di-seed langsung ke DB |

## 4. Scope MVP (2 Jam) — Batasan Ketat

**Karena waktu sangat terbatas, MVP TIDAK mencakup:**

- Autentikasi/login user
- Dashboard admin untuk CRUD campaign (campaign di-seed via script SQL/seed data)
- Upload gambar campaign (pakai URL gambar statis/dummy)
- Notifikasi email/WA
- Withdraw/pencairan dana ke rekening campaign owner
- Multi currency (hanya IDR)
- Payment gateway asli (pakai sandbox/mock, misal Midtrans Sandbox)

**MVP MENCAKUP 5 fitur inti sesuai requirement:**

- List & search campaign
- Form donasi (dengan opsi anonim)
- Checkout via payment gateway sandbox
- Update dana terkumpul otomatis
- Validasi minimal nominal donasi

## 5. Tech Stack

| Layer | Teknologi |
| --- | --- |
| Backend | FastAPI (Python) |
| Frontend | Next.js (disarankan) atau Vite + React |
| Database | PostgreSQL (Neon — serverless) |
| ORM | SQLModel / SQLAlchemy (bisa skip migration formal, langsung create_all) |
| Payment Gateway | Midtrans Snap Sandbox / Xendit Sandbox |
| Hosting (opsional) | Vercel (FE), Railway/Render (BE), Neon (DB) |

## 6. Functional Requirements (Detail per Fitur)

### 6.1 Fitur 1 — Campaign List & Search

*User Story: Sebagai donatur, saya ingin melihat daftar campaign dan mencarinya, agar bisa menemukan campaign yang ingin saya dukung.*

**Requirement:**

- Halaman utama (`/`) menampilkan grid/list card campaign: judul, gambar, kategori, progress bar (dana terkumpul / target), jumlah donatur.
- Search bar untuk cari campaign berdasarkan judul (query param `?q=`).
- Klik card → masuk ke halaman detail campaign (`/campaign/[id]`).
- Halaman detail menampilkan: deskripsi lengkap, target dana, dana terkumpul, sisa hari (opsional), tombol "Donasi Sekarang".

**API Endpoint:**

```
GET /api/campaigns?q={keyword}       -> list campaign (dengan search)
GET /api/campaigns/{id}              -> detail campaign
```

### 6.2 Fitur 2 — Form Donasi (dengan opsi Anonim)

*User Story: Sebagai donatur, saya ingin mengisi form donasi dan bisa memilih untuk anonim, agar privasi saya terjaga jika diinginkan.*

**Requirement:**

- Form berisi: Nama donatur (disabled/optional jika anonim dicentang), Email (opsional), Nominal donasi, Pesan/doa (opsional), Checkbox "Donasi sebagai anonim".
- Jika checkbox anonim dicentang → field nama di-hide/disable dan nilai yang disimpan "Hamba Allah" atau "Anonim".
- Validasi nominal minimal (lihat fitur 5) dilakukan sebelum lanjut ke checkout.

**API Endpoint:**

```
POST /api/donations
Body: {
  campaign_id: int,
  donor_name: string | null,
  is_anonymous: boolean,
  email: string | null,
  amount: number,
  message: string | null
}
Response: { donation_id, status: "pending", payment_url / snap_token }
```

### 6.3 Fitur 3 — Checkout via Payment Gateway Sandbox

*User Story: Sebagai donatur, saya ingin membayar donasi saya melalui payment gateway, agar transaksi tercatat resmi.*

**Requirement:**

- Setelah submit form donasi → backend membuat record donasi status pending, lalu request ke Payment Gateway Sandbox (Midtrans Snap) dengan nominal sesuai campaign yang dipilih.
- Frontend redirect/popup Snap payment page (sandbox).
- Setelah pembayaran sukses, gateway kirim webhook/notification ke backend (`/api/payment/webhook`) → backend update status donasi jadi success dan tambahkan nominal ke `collected_amount` campaign terkait.
- Jika gagal/pending, status donasi tetap pending/failed.

**API Endpoint:**

```
POST /api/payment/webhook   -> callback dari Midtrans Sandbox untuk update status
GET  /api/donations/{id}/status -> cek status donasi (untuk polling FE jika perlu)
```

### 6.4 Fitur 4 — Dana Terkumpul (Progress Tracking)

*User Story: Sebagai donatur, saya ingin melihat berapa dana yang sudah terkumpul, agar tahu progres campaign.*

**Requirement:**

- Field `collected_amount` di tabel campaign otomatis bertambah setiap ada donasi berstatus success (via webhook).
- Progress bar (%) = `collected_amount / target_amount * 100`, ditampilkan di list & detail campaign.
- Tampilkan juga jumlah total donatur (count donasi sukses) per campaign.

### 6.5 Fitur 5 — Minimal Nominal Donasi

*User Story: Sebagai sistem, saya perlu memastikan setiap donasi minimal sejumlah nilai tertentu, agar transaksi tidak sia-sia (biaya admin gateway).*

**Requirement:**

- Nilai minimal donasi bersifat global (misal Rp 10.000) atau per-campaign (field `min_donation` di tabel campaign, default Rp 10.000 jika kosong).
- Validasi dilakukan di frontend (disable tombol submit jika < minimal) DAN backend (reject request dengan HTTP 400 jika nominal < minimal) — jangan hanya andalkan validasi FE.

## 7. Data Model (Database — PostgreSQL/Neon)

### Tabel campaigns

```sql
CREATE TABLE campaigns (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE,
    description TEXT,
    image_url VARCHAR(500),
    category VARCHAR(100),
    target_amount NUMERIC(15,2) NOT NULL,
    collected_amount NUMERIC(15,2) DEFAULT 0,
    min_donation NUMERIC(15,2) DEFAULT 10000,
    created_at TIMESTAMP DEFAULT NOW()
);
```

### Tabel donations

```sql
CREATE TABLE donations (
    id SERIAL PRIMARY KEY,
    campaign_id INTEGER REFERENCES campaigns(id),
    donor_name VARCHAR(255),
    is_anonymous BOOLEAN DEFAULT FALSE,
    email VARCHAR(255),
    amount NUMERIC(15,2) NOT NULL,
    message TEXT,
    status VARCHAR(20) DEFAULT 'pending', -- pending | success | failed
    payment_ref VARCHAR(255),             -- order_id / transaction id dari gateway
    created_at TIMESTAMP DEFAULT NOW()
);
```

## 8. API Summary (FastAPI)

| Method | Endpoint | Fungsi |
| --- | --- | --- |
| GET | `/api/campaigns?q=` | List + search campaign |
| GET | `/api/campaigns/{id}` | Detail campaign |
| POST | `/api/donations` | Buat donasi baru + generate payment link/token |
| GET | `/api/donations/{id}/status` | Cek status donasi |
| POST | `/api/payment/webhook` | Callback dari payment gateway sandbox |

## 9. Non-Functional Requirements

- Response time API < 1 detik (data kecil, tidak perlu optimasi khusus).
- FE responsive (mobile-first, karena mayoritas donatur akses via HP).
- Tidak wajib HTTPS untuk sandbox lokal, tapi jika deploy gunakan Vercel/Railway (otomatis HTTPS).
- Tidak perlu skala besar / load testing untuk MVP 2 jam.

## 10. Timeline Pengerjaan (Estimasi 2 Jam)

| Waktu | Kegiatan |
| --- | --- |
| 0:00 – 0:15 | Setup project (FastAPI + Next.js/Vite), setup Neon DB, buat tabel |
| 0:15 – 0:30 | Seed data campaign dummy (5–10 campaign) |
| 0:30 – 0:55 | Backend: endpoint list/search & detail campaign |
| 0:55 – 1:25 | Backend: endpoint create donation + integrasi Midtrans Sandbox |
| 1:25 – 1:35 | Backend: endpoint webhook payment + update collected_amount |
| 1:35 – 2:00 | Frontend: halaman list, detail, form donasi, redirect payment, progress bar |
| Buffer | Testing end-to-end alur donasi (sisa waktu jika ada) |

*Catatan: Jika waktu tidak cukup untuk integrasi payment gateway asli (sandbox), gunakan mock payment endpoint internal yang langsung set status success setelah delay 2 detik (simulasi), agar demo tetap jalan end-to-end.*

## 11. Out of Scope (Next Iteration)

- Login/register donatur & riwayat donasi personal
- Admin panel CRUD campaign + upload gambar
- Sertifikat donasi (PDF) & notifikasi email
- Withdraw dana ke campaign owner
- Laporan/analytics donasi

## 12. Success Criteria (Demo)

- [ ] User bisa lihat & search campaign di halaman utama
- [ ] User bisa klik campaign → lihat detail
- [ ] User bisa isi form donasi (dengan/tanpa anonim)
- [ ] User diarahkan ke payment sandbox dan bisa "bayar"
- [ ] Setelah bayar sukses, collected_amount campaign bertambah dan progress bar ter-update
- [ ] Nominal di bawah minimal donasi ditolak sistem (FE & BE)

## 13. Risiko & Mitigasi

| Risiko | Mitigasi |
| --- | --- |
| Integrasi Midtrans Sandbox makan waktu lama (approval akun, dsb) | Siapkan fallback mock payment internal |
| Webhook tidak bisa diakses gateway (localhost) | Gunakan ngrok/localtunnel, atau langsung deploy ke Vercel/Railway |
| Waktu 2 jam mepet | Prioritaskan alur inti (campaign → form → payment → dana terkumpul), skip styling detail |
