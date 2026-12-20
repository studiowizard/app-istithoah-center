# Mobile — Flutter Istithoah Center

Aplikasi mobile feature-first untuk Member (dan peran lain menyusul):
`lib/features/{auth,beranda,jadwal,rapor,kartu,tagihan,profil,sholat}`.

- API: Laravel Sanctum di `https://app.istithoahcenter.my.id/api/v1`
  (ganti via `--dart-define=API_BASE_URL=...`).
- Login email + password; SSO Google & OTP WhatsApp menyusul di modul Auth backend.
- Tema hijau emerald–emas. Footer: © Cahaya Cita Foundation.

## Menjalankan

```bash
flutter pub get
flutter run --dart-define=API_BASE_URL=https://app.istithoahcenter.my.id/api/v1
flutter analyze
flutter test
```

Folder `android/` dan `ios/` sudah digenerate (org id.my.istithoahcenter).
