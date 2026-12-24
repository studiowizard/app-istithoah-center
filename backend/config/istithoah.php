<?php

return [
    // Empat pilar kelas paket.
    'pillars' => [
        'wal_aafiyah' => "WAL 'AAFIYAH — Kesehatan Fisik & Mental",
        'bilbarokah' => 'BILBAROKAH — Finansial',
        'fii_amanillah' => 'FII AMANILLAH — Keamanan & Perjalanan',
        'al_mabrur' => 'AL MABRUR — Ibadah & Manasik',
    ],
    // Kurikulum resmi: assessment + 7 pertemuan kelas + simulasi + evaluasi (10 agenda, 4–8 minggu).
    'curriculum' => [
        'duration_weeks' => '4–8 minggu',
        'agenda' => [
            ['sequence' => 1, 'type' => 'assessment', 'pillar' => null, 'title' => 'Assessment Awal', 'instructor' => 'Tim Istithoah Center'],
            ['sequence' => 2, 'type' => 'kelas', 'pillar' => 'wal_aafiyah', 'title' => 'WAL \'AAFIYAH 1 — Kesehatan Fisik & Mental', 'instructor' => 'Dokter, perawat, psikolog, ahli gizi, instruktur kebugaran'],
            ['sequence' => 3, 'type' => 'kelas', 'pillar' => 'wal_aafiyah', 'title' => 'WAL \'AAFIYAH 2 — Kesehatan Fisik & Mental', 'instructor' => 'Dokter, perawat, psikolog, ahli gizi, instruktur kebugaran'],
            ['sequence' => 4, 'type' => 'kelas', 'pillar' => 'bilbarokah', 'title' => 'BILBAROKAH — Finansial', 'instructor' => 'Konsultan keuangan syariah / perencana keuangan'],
            ['sequence' => 5, 'type' => 'kelas', 'pillar' => 'fii_amanillah', 'title' => 'FII AMANILLAH — Keamanan & Perjalanan', 'instructor' => 'BPBD / praktisi keselamatan / petugas perjalanan'],
            ['sequence' => 6, 'type' => 'kelas', 'pillar' => 'al_mabrur', 'title' => 'AL MABRUR 1 — Ibadah & Manasik', 'instructor' => 'Penyuluh haji / pembimbing ibadah'],
            ['sequence' => 7, 'type' => 'kelas', 'pillar' => 'al_mabrur', 'title' => 'AL MABRUR 2 — Ibadah & Manasik', 'instructor' => 'Penyuluh haji / pembimbing ibadah'],
            ['sequence' => 8, 'type' => 'kelas', 'pillar' => 'al_mabrur', 'title' => 'AL MABRUR 3 — Ibadah & Manasik', 'instructor' => 'Penyuluh haji / pembimbing ibadah'],
            ['sequence' => 9, 'type' => 'simulasi', 'pillar' => null, 'title' => 'Simulasi Terpadu', 'instructor' => 'Tim Istithoah Center'],
            ['sequence' => 10, 'type' => 'evaluasi', 'pillar' => null, 'title' => 'Evaluasi Akhir', 'instructor' => 'Tim Istithoah Center'],
        ],
        'modules' => [
            'wal_aafiyah' => [
                'Pemeriksaan kesehatan dan skrining awal',
                'Pengendalian penyakit dan konsultasi medis',
                'Latihan kebugaran fisik calon jamaah',
                'Edukasi gizi dan pola makan sehat',
                'Manajemen stres dan kesiapan psikologis',
                'Kesehatan lansia dan kelompok rentan',
                'Pencegahan penyakit selama perjalanan',
                'Pertolongan pertama dan kesehatan mandiri',
            ],
            'bilbarokah' => [
                'Konsep istitha\'ah finansial',
                'Perencanaan biaya haji dan umroh',
                'Manajemen keuangan keluarga',
                'Tabungan dan persiapan dana ibadah',
                'Literasi keuangan syariah',
                'Zakat, infak, sedekah, dan keberkahan harta',
                'Antisipasi biaya tambahan perjalanan',
                'Perlindungan dari penipuan investasi dan perjalanan',
            ],
            'fii_amanillah' => [
                'Pengenalan risiko perjalanan haji dan umroh',
                'Keamanan diri dan barang bawaan',
                'Keselamatan transportasi dan akomodasi',
                'Manajemen kerumunan dan kepadatan',
                'Navigasi, komunikasi, dan identitas jamaah',
                'Prosedur menghadapi jamaah terpisah',
                'Kesiapsiagaan kondisi darurat',
                'Perlindungan jamaah lansia dan disabilitas',
            ],
            'al_mabrur' => [
                'Fikih haji dan umroh',
                'Rukun, wajib, dan sunnah haji',
                'Praktik ihram dan miqat',
                'Praktik tawaf dan sa\'i',
                'Wukuf, mabit, dan melontar jumrah',
                'Tahallul dan tertib pelaksanaan ibadah',
                'Doa dan zikir perjalanan ibadah',
                'Akhlak, kesabaran, dan makna haji mabrur',
            ],
        ],
        // Paket layanan; harga belum ditetapkan tim.
        'packages' => [
            ['code' => 'basic', 'name' => 'ISTITHOAH BASIC', 'description' => 'Pengenalan dan edukasi empat pilar bagi calon jamaah pemula.', 'price' => null],
            ['code' => 'plus', 'name' => 'ISTITHOAH PLUS', 'description' => 'Pembinaan dan pendampingan terpadu empat pilar.', 'price' => null],
            ['code' => 'premium', 'name' => 'ISTITHOAH PREMIUM / INTEGRATED', 'description' => 'Program personal dan intensif, terutama lansia dan jamaah berkebutuhan khusus.', 'price' => null],
        ],
    ],
    // Tarif keputusan tim (rupiah). Harga paket kelas belum ditetapkan.
    'tariffs' => [
        'ic_card_new' => 25000,
        'ic_card_renewal' => 15000,
        'registration_fee' => 10000,   // dibayar RS PMC ke Cahaya Cita Foundation
        'referral_fee_percent' => 1.5, // dibayar RS PMC ke Cahaya Cita Foundation
        'class_package_price' => null, // belum ditetapkan tim
    ],
    // Infaq, sedekah, zakat: nisab 85 gram emas, kadar 2,5%; fitrah per jiwa.
    // Harga emas/beras diisi Super Admin di Pengaturan — Zakat & Infaq.
    'zakat' => [
        'nisab_gram_emas' => 85,
        'kadar_percent' => 2.5,
        'gold_price_per_gram' => null,
        'rice_price_per_kg' => null,
        'fitrah_kg_per_jiwa' => 2.5,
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
