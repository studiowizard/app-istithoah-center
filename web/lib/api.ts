export const API = process.env.NEXT_PUBLIC_API_URL || 'https://app.istithoahcenter.my.id/api/v1';
export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';
export type Row = Record<string, any>;
export const rp = (n: any) => 'Rp' + Number(n || 0).toLocaleString('id-ID');
export const tgl = (v: any) => v ? new Date(v).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
export const umur = (birthDate: any): number | null => {
  if (!birthDate) return null;
  const b = new Date(String(birthDate).slice(0, 10) + 'T00:00:00');
  if (isNaN(b.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  if (now.getMonth() < b.getMonth() || (now.getMonth() === b.getMonth() && now.getDate() < b.getDate())) age--;
  return age >= 0 ? age : null;
};
export const tglLahir = (birthDate: any) => {
  const age = umur(birthDate);
  return birthDate ? tgl(birthDate) + (age !== null ? ` (${age} tahun)` : '') : '—';
};
export const tglJam = (v: any) => v ? new Date(v).toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—';
export const rows = (d: any): Row[] => Array.isArray(d?.data) ? d.data : (d?.data?.data || []);
export async function api(path: string, opts: { method?: string; body?: any } = {}): Promise<any> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('ic_token') || '' : '';
  const r = await fetch(API + path, {
    method: opts.method || 'GET',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  let data: any = null; try { data = await r.json(); } catch { /* kosong */ }
  if (!r.ok) {
    const errs = data?.errors ? Object.values(data.errors).flat().join(' ') : '';
    throw new Error(errs || data?.message || `Gagal (${r.status})`);
  }
  return data;
}
export const PILLARS: Record<string, string> = {
  wal_aafiyah: "WAL 'AAFIYAH — Kesehatan Fisik & Mental", bilbarokah: 'BILBAROKAH — Finansial',
  fii_amanillah: 'FII AMANILLAH — Keamanan & Perjalanan', al_mabrur: 'AL MABRUR — Ibadah & Manasik',
};
export const PILLAR_COLORS: Record<string, string> = { wal_aafiyah: '#047857', bilbarokah: '#92600a', fii_amanillah: '#155e75', al_mabrur: '#5b21b6' };
export const RISK: Record<string, string> = { rendah: 'Rendah', sedang: 'Sedang', tinggi: 'Tinggi', belum_dinilai: 'Belum Dinilai' };
export const CARD: Record<string, string> = { belum: 'Belum Dicetak', sudah: 'Sudah Dicetak', perlu_cetak_ulang: 'Perlu Cetak Ulang' };
export const TIER: Record<string, string> = { rs: 'RS (Pusat Rujukan)', klinik: 'Klinik (Fasyankes Tingkat Pertama)', praktek_dokter: 'Praktek Dokter Mandiri (Konsulen Dasar)' };
export const ROLES: Record<string, string> = {
  super_admin: 'Super Admin', wali_kelas: 'Wali Kelas/Pendamping', tenaga_kesehatan: 'Tenaga Kesehatan',
  pimpinan: 'Pimpinan', member: 'Member', mitra_fasyankes: 'Mitra Fasyankes', mitra_lintas_sektor: 'Mitra Lintas Sektor',
};
export const selOpts = (obj: Record<string, string>) => Object.entries(obj).map(([value, label]) => ({ value, label }));
// Kurikulum resmi: assessment + 7 pertemuan kelas + simulasi + evaluasi (10 agenda, 4–8 minggu).
export const CURRICULUM_AGENDA = [
  {
    "sequence": 1,
    "type": "assessment",
    "pillar": null,
    "title": "Assessment Awal",
    "instructor": "Tim Istithoah Center"
  },
  {
    "sequence": 2,
    "type": "kelas",
    "pillar": "wal_aafiyah",
    "title": "WAL 'AAFIYAH 1 — Kesehatan Fisik & Mental",
    "instructor": "Dokter, perawat, psikolog, ahli gizi, instruktur kebugaran"
  },
  {
    "sequence": 3,
    "type": "kelas",
    "pillar": "wal_aafiyah",
    "title": "WAL 'AAFIYAH 2 — Kesehatan Fisik & Mental",
    "instructor": "Dokter, perawat, psikolog, ahli gizi, instruktur kebugaran"
  },
  {
    "sequence": 4,
    "type": "kelas",
    "pillar": "bilbarokah",
    "title": "BILBAROKAH — Finansial",
    "instructor": "Konsultan keuangan syariah / perencana keuangan"
  },
  {
    "sequence": 5,
    "type": "kelas",
    "pillar": "fii_amanillah",
    "title": "FII AMANILLAH — Keamanan & Perjalanan",
    "instructor": "BPBD / praktisi keselamatan / petugas perjalanan"
  },
  {
    "sequence": 6,
    "type": "kelas",
    "pillar": "al_mabrur",
    "title": "AL MABRUR 1 — Ibadah & Manasik",
    "instructor": "Penyuluh haji / pembimbing ibadah"
  },
  {
    "sequence": 7,
    "type": "kelas",
    "pillar": "al_mabrur",
    "title": "AL MABRUR 2 — Ibadah & Manasik",
    "instructor": "Penyuluh haji / pembimbing ibadah"
  },
  {
    "sequence": 8,
    "type": "kelas",
    "pillar": "al_mabrur",
    "title": "AL MABRUR 3 — Ibadah & Manasik",
    "instructor": "Penyuluh haji / pembimbing ibadah"
  },
  {
    "sequence": 9,
    "type": "simulasi",
    "pillar": null,
    "title": "Simulasi Terpadu",
    "instructor": "Tim Istithoah Center"
  },
  {
    "sequence": 10,
    "type": "evaluasi",
    "pillar": null,
    "title": "Evaluasi Akhir",
    "instructor": "Tim Istithoah Center"
  }
];
export const CURRICULUM_MODULES: Record<string, string[]> = {
  "wal_aafiyah": [
    "Pemeriksaan kesehatan dan skrining awal",
    "Pengendalian penyakit dan konsultasi medis",
    "Latihan kebugaran fisik calon jamaah",
    "Edukasi gizi dan pola makan sehat",
    "Manajemen stres dan kesiapan psikologis",
    "Kesehatan lansia dan kelompok rentan",
    "Pencegahan penyakit selama perjalanan",
    "Pertolongan pertama dan kesehatan mandiri"
  ],
  "bilbarokah": [
    "Konsep istitha'ah finansial",
    "Perencanaan biaya haji dan umroh",
    "Manajemen keuangan keluarga",
    "Tabungan dan persiapan dana ibadah",
    "Literasi keuangan syariah",
    "Zakat, infak, sedekah, dan keberkahan harta",
    "Antisipasi biaya tambahan perjalanan",
    "Perlindungan dari penipuan investasi dan perjalanan"
  ],
  "fii_amanillah": [
    "Pengenalan risiko perjalanan haji dan umroh",
    "Keamanan diri dan barang bawaan",
    "Keselamatan transportasi dan akomodasi",
    "Manajemen kerumunan dan kepadatan",
    "Navigasi, komunikasi, dan identitas jamaah",
    "Prosedur menghadapi jamaah terpisah",
    "Kesiapsiagaan kondisi darurat",
    "Perlindungan jamaah lansia dan disabilitas"
  ],
  "al_mabrur": [
    "Fikih haji dan umroh",
    "Rukun, wajib, dan sunnah haji",
    "Praktik ihram dan miqat",
    "Praktik tawaf dan sa'i",
    "Wukuf, mabit, dan melontar jumrah",
    "Tahallul dan tertib pelaksanaan ibadah",
    "Doa dan zikir perjalanan ibadah",
    "Akhlak, kesabaran, dan makna haji mabrur"
  ]
};
export const SERVICE_PACKAGES = [
  {
    "code": "basic",
    "name": "ISTITHOAH BASIC",
    "description": "Pengenalan dan edukasi empat pilar bagi calon jamaah pemula.",
    "price": null
  },
  {
    "code": "plus",
    "name": "ISTITHOAH PLUS",
    "description": "Pembinaan dan pendampingan terpadu empat pilar.",
    "price": null
  },
  {
    "code": "premium",
    "name": "ISTITHOAH PREMIUM / INTEGRATED",
    "description": "Program personal dan intensif, terutama lansia dan jamaah berkebutuhan khusus.",
    "price": null
  }
];

export const PACKAGE_LABEL: Record<string, string> = Object.fromEntries(SERVICE_PACKAGES.map(p => [p.code, p.name]));
