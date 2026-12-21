# Dashboard Web Istithoah Center (Next.js)

Frontend memakai bahasa dan stack yang sama dengan dashboard Muse: React +
TypeScript + Tailwind CSS + Lucide icons + Plus Jakarta Sans (Next.js),
meniru UI/UX dan menu per peran dashboard Muse, memakai backend Laravel API
(`NEXT_PUBLIC_API_URL`, default https://app.istithoahcenter.my.id/api/v1).

## Jalankan lokal
```bash
npm install
npm run build
npm start          # port 3000
```

## Deploy aaPanel (domain yang sama)
Next.js melayani domain utama `app.istithoahcenter.my.id`; Laravel tetap
berjalan sebagai API di belakangnya (database tidak dihapus).

1. aaPanel → Website → Add site → **Node Project**: folder `web/`,
   Node v26, port **3000**, start command `npm start`, package manager npm.
   Jalankan `npm install && npm run build` dulu di folder itu.
2. Nginx site domain utama reverse proxy ke Node:
   `location / { proxy_pass http://127.0.0.1:3000; }`
   dan API diteruskan ke Laravel (site PHP lama, mis. port/internal):
   `location /api/ { proxy_pass http://127.0.0.1:<port-laravel>; }`
   Alternatif: `NEXT_PUBLIC_API_URL` diarahkan ke subdomain API Laravel.
3. SSL Let's Encrypt tetap di domain utama; aktifkan Force HTTPS.
4. Tampilan Blade Laravel lama tidak dipakai lagi; backend API + database
   MariaDB tetap, termasuk akun dan data hasil restore.
