# Arsitektur Istithoah Center

Modular monolith Laravel (`backend/`) + Flutter feature-first (`mobile/`).
Salespage statis berada di repo terpisah `studiowizard/istithoah-center`.

## Modul backend (`backend/app/Modules/`)

| Modul | Tanggung jawab |
|---|---|
| Auth | Login email+password (Sanctum), SSO Google modular, OTP WhatsApp Starsender |
| Member | Data member, nomor peserta IC-YYYY-NNNN, foto, status kartu |
| Kelas | Rombongan, kelas paket 4 pilar, kelas intensif, jadwal kurikulum 10 agenda (assessment + 7 pertemuan + simulasi + evaluasi), absensi QR |
| Rapor | Rapor kesiapan 4 pilar (Tenaga Kesehatan hanya WAL 'AAFIYAH) |
| Layanan | Antrean layanan, rujukan berjenjang |
| Mitra | Mitra fasyankes 3 tingkat (RS pusat rujukan, klinik, praktek dokter mandiri) |
| Keuangan | Tagihan, transaksi, QRIS Sumopod Managed Payment (modular), tarif IC Card/fee |
| Notifikasi | WhatsApp Starsender, email SMTP Sumopod |
| Pengaturan | Pengaturan, hak akses 7 peran, jejak audit |
| Pimpinan | Ringkasan agregat Pimpinan & Mitra Lintas Sektor (tanpa detail member) |
| Portal | API khusus Member (data dirinya saja) |
| Sholat | Proxy jadwal sholat Kemenag (MyQuran/Bimas Islam) |

Provider eksternal di balik interface di modulnya masing-masing agar
payment gateway / SSO / notifikasi lain dapat ditambah tanpa mengubah inti.

## Tarif (keputusan tim)

- IC Card baru Rp25.000, perpanjangan Rp15.000 — dibayar member melalui RS PMC,
  dapat dipaketkan dengan paket kelas.
- Registration fee Rp10.000 per pendaftaran pemeriksaan — dibayar RS PMC
  kepada Cahaya Cita Foundation.
- Referral fee 1,5% dari total biaya pemeriksaan/pengobatan — dibayar RS PMC
  kepada Cahaya Cita Foundation.
- Harga paket kelas: belum ditetapkan tim (konfigurasi kosong, tidak dikarang).

## Kontrak API v1 (`/api/v1`, Sanctum Bearer)

```
POST   /auth/login            {email,password,device_name} -> {token,user}
POST   /auth/logout
GET    /auth/me
POST   /auth/otp/request      {whatsapp}          (Starsender)
POST   /auth/otp/verify       {whatsapp,code}
POST   /auth/google           {id_token}          (bila GOOGLE_CLIENT_ID diisi)

GET    /members               (Super Admin, Wali Kelas, Tenaga Kesehatan lihat; termasuk old_group, blood_type, emergency_contact, notes)
POST   /members               (Super Admin, Wali Kelas)
GET|PUT|DELETE /members/{id}  (hapus: Super Admin)
GET|POST /rombongan, GET|PUT|DELETE /rombongan/{id}
GET|POST /classes,   GET|PUT|DELETE /classes/{id}
GET|POST /sessions,  PUT|DELETE /sessions/{id}
POST   /attendance/qr         {session_id, member_number}
GET|POST /report-cards, PUT /report-cards/{id}
GET|POST /partners,  PUT|DELETE /partners/{id}
GET|POST /queue,     PUT /queue/{id}       (Mitra Fasyankes: hanya partner_id akunnya, ubah status)
GET|POST /referrals, PUT /referrals/{id}   (Mitra Fasyankes: hanya partner_id akunnya, ubah status/hasil/PIC)
GET|POST /invoices,  POST /invoices/{id}/pay-qris, GET /invoices/{id}/status
GET    /dashboard/summary     (Pimpinan, Mitra Lintas Sektor, Super Admin)
GET    /prayer-times?city=Cilacap | ?lat=&lng=
GET    /portal/beranda|jadwal|rapor|kartu|tagihan   (Member, data sendiri)
PUT    /profile, PUT /profile/password               (akun sendiri)
GET|POST|PUT|DELETE /admin/users                     (Super Admin: Hak Akses)
GET|PUT /admin/settings                              (Super Admin: Umum/SSO/Starsender/SMTP/Sumopod/tarif)
GET    /admin/audit-logs?limit=&offset=              (Super Admin: Jejak Audit)
GET|POST /transactions                               (Super Admin: keuangan)
```

## Dashboard web

Frontend `web/`: React + TypeScript + Tailwind CSS + Lucide icons +
Plus Jakarta Sans (Next.js), sama seperti dashboard Muse. Widget Jadwal
Sholat tidak tampil khusus peran Super Admin; peran lain tetap.

UI Blade satu halaman di `/` (`resources/views/dashboard.blade.php` +
`public/css/dashboard.css` + `public/js/dashboard.js`, tanpa build step),
memakai API v1 dengan token Sanctum. Menu dan tombol tampil sesuai peran:
Super Admin (semua + Hak Akses + Pengaturan), Wali Kelas, Tenaga Kesehatan
(member lihat saja, rapor hanya WAL 'AAFIYAH), Pimpinan (ringkasan agregat +
Profil), Member (portal), Mitra Fasyankes (antrean/rujukan), Mitra Lintas
Sektor (laporan agregat). Widget Jadwal Sholat Kemenag di sidebar/beranda.
Footer: © Cahaya Cita Foundation.

Respons JSON: `{ "data": ... }` atau `{ "message": ..., "data": ... }`.
Error validasi 422, belum login 401, tanpa hak akses 403.

## Mobile

Flutter feature-first di `mobile/lib/features/*`, API client Sanctum ke
`https://app.istithoahcenter.my.id/api/v1` (configurable via dart-define).

© Cahaya Cita Foundation.
