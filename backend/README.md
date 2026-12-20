# Backend — Laravel Istithoah Center

API + website Istithoah Center (modular monolith, Sanctum untuk Flutter).
Deploy aaPanel: lihat `../docs/DEPLOY-AAPANEL.md`; arsitektur dan kontrak
API: `../docs/ARCHITECTURE.md`.

```bash
composer install
cp .env.example .env   # isi DB MySQL, SMTP Sumopod, Starsender,
                       # Sumopod Payment, GOOGLE_CLIENT_ID
php artisan key:generate
php artisan migrate --seed   # peran + mitra RS PMC saja, tanpa akun demo
php artisan test
php artisan serve
```

© Cahaya Cita Foundation.
