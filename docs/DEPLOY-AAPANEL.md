# Deploy ke VPS aaPanel

Target: `app.istithoahcenter.my.id` (Laravel), domain utama
`istithoahcenter.my.id` untuk salespage/website.

1. Di aaPanel pasang LNMP: Nginx, MySQL/MariaDB, PHP 8.3+
   (ekstensi: mbstring, xml, curl, zip, mysqlnd, bcmath, intl, gd, fileinfo).
2. Buat website `app.istithoahcenter.my.id`, document root diarahkan ke
   `backend/public` (bukan root repo).
3. Buat database + user MySQL khusus aplikasi.
4. Clone repo privat ini ke server, lalu:

   ```bash
   cd backend
   composer install --no-dev --optimize-autoloader
   cp .env.example .env   # isi DB, APP_URL, SMTP Sumopod, Starsender,
                          # Sumopod Payment, GOOGLE_CLIENT_ID
   php artisan key:generate
   php artisan migrate --force
   php artisan db:seed --force   # peran + mitra RS PMC saja
   php artisan storage:link
   php artisan config:cache && php artisan route:cache
   ```

5. Izin tulis: `storage/` dan `bootstrap/cache/` milik user web (www).
6. SSL Let's Encrypt dari aaPanel untuk `app.istithoahcenter.my.id`;
   daftarkan origin `https://app.istithoahcenter.my.id` sebagai
   Authorized JavaScript origin SSO Google (tanpa redirect URI).
7. Queue worker (Supervisor di aaPanel):
   `php artisan queue:work --tries=3` di folder `backend/`.
8. Scheduler cron tiap menit:
   `* * * * * cd /path/backend && php artisan schedule:run >> /dev/null 2>&1`
9. Backup database terjadwal di aaPanel + uji restore berkala.
10. Webhook Sumopod Payment diarahkan ke endpoint backend setelah Live Access;
    sampai saat itu konfirmasi pembayaran via cek status/manual.

Jangan pernah commit `.env`, API key, atau password ke repo.

© Cahaya Cita Foundation.
