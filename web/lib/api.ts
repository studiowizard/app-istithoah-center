export const API = process.env.NEXT_PUBLIC_API_URL || 'https://app.istithoahcenter.my.id/api/v1';
export const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';
export type Row = Record<string, any>;
export const rp = (n: any) => 'Rp' + Number(n || 0).toLocaleString('id-ID');
export const tgl = (v: any) => v ? new Date(v).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';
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
