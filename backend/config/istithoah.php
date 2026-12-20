<?php

return [
    // Empat pilar kelas paket.
    'pillars' => [
        'wal_aafiyah' => "WAL 'AAFIYAH — Kesehatan Fisik & Mental",
        'bilbarokah' => 'BILBAROKAH — Finansial',
        'fii_amanillah' => 'FII AMANILLAH — Keamanan & Perjalanan',
        'al_mabrur' => 'AL MABRUR — Ibadah & Manasik',
    ],
    // Tarif keputusan tim (rupiah). Harga paket kelas belum ditetapkan.
    'tariffs' => [
        'ic_card_new' => 25000,
        'ic_card_renewal' => 15000,
        'registration_fee' => 10000,   // dibayar RS PMC ke Cahaya Cita Foundation
        'referral_fee_percent' => 1.5, // dibayar RS PMC ke Cahaya Cita Foundation
        'class_package_price' => null, // belum ditetapkan tim
    ],
    'starsender' => [
        'api_key' => env('STARSENDER_API_KEY'),
        'base_url' => env('STARSENDER_BASE_URL', 'https://api.starsender.online'),
    ],
    'sumopod_payment' => [
        'mode' => env('SUMOPOD_PAYMENT_MODE', 'sandbox'), // sandbox|live
        'api_key' => env('SUMOPOD_PAYMENT_API_KEY'),
    ],
    'google' => [
        'client_id' => env('GOOGLE_CLIENT_ID'),
    ],
    'prayer' => [
        // Jadwal sholat Kemenag (Bimas Islam) via MyQuran.
        'base_url' => env('PRAYER_API_BASE_URL', 'https://api.myquran.com/v2'),
        'default_city' => env('PRAYER_DEFAULT_CITY', 'Cilacap'),
    ],
];
