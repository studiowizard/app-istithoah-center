'use client';
import { useEffect, useState } from 'react';
import { api, rows, rp, tgl, Row } from '../lib/api';
import { Badge, Head, Stats } from './ui';

/* Infaq, Sedekah, Zakat — selaras pilar BILBAROKAH (finansial) dashboard Muse.
   Zakat maal & penghasilan: nisab 85 gram emas, kadar 2,5%.
   Zakat fitrah: per jiwa (kg beras / uang). Infaq & sedekah: nominal bebas, tanpa nisab.
   Harga emas & beras diatur Super Admin di Pengaturan — Zakat & Infaq. */

export const ZAKAT_TYPES: Record<string, string> = {
  zakat_maal: 'Zakat Maal',
  zakat_penghasilan: 'Zakat Penghasilan/Profesi',
  zakat_fitrah: 'Zakat Fitrah',
  infaq: 'Infaq',
  sedekah: 'Sedekah',
};
export const isZakatType = (t: string) => t in ZAKAT_TYPES;

type Harga = { gold_price_per_gram: number | null; rice_price_per_kg: number | null; fitrah_kg_per_jiwa: number };
const num = (v: string) => { const n = Number(String(v).replace(/[^\d.]/g, '')); return isNaN(n) ? 0 : n; };

export function useHargaZakat() {
  const [harga, setHarga] = useState<Harga>({ gold_price_per_gram: null, rice_price_per_kg: null, fitrah_kg_per_jiwa: 2.5 });
  useEffect(() => {
    api('/zakat/settings').then(d => setHarga({
      gold_price_per_gram: d.data.gold_price_per_gram ?? null,
      rice_price_per_kg: d.data.rice_price_per_kg ?? null,
      fitrah_kg_per_jiwa: Number(d.data.fitrah_kg_per_jiwa) || 2.5,
    })).catch(() => { /* harga bisa diisi manual di kalkulator */ });
  }, []);
  return harga;
}

/** Kalkulator zakat/infaq/sedekah. onCatat(jenis, nominal) opsional untuk pencatatan di Keuangan. */
export function KalkulatorZakat({ onCatat }: { onCatat?: (jenis: string, nominal: number) => void }) {
  const harga = useHargaZakat();
  const [tab, setTab] = useState<keyof typeof ZAKAT_TYPES>('zakat_maal');
  const [emas, setEmas] = useState(''); const [beras, setBeras] = useState('');
  const [harta, setHarta] = useState(''); const [hutang, setHutang] = useState('');
  const [penghasilan, setPenghasilan] = useState(''); const [periode, setPeriode] = useState<'bulan' | 'tahun'>('bulan');
  const [jiwa, setJiwa] = useState('1'); const [fitrahKg, setFitrahKg] = useState('');
  const [nominalBebas, setNominalBebas] = useState('');
  useEffect(() => { if (harga.gold_price_per_gram) setEmas(String(harga.gold_price_per_gram)); }, [harga.gold_price_per_gram]);
  useEffect(() => { if (harga.rice_price_per_kg) setBeras(String(harga.rice_price_per_kg)); }, [harga.rice_price_per_kg]);
  useEffect(() => { setFitrahKg(String(harga.fitrah_kg_per_jiwa)); }, [harga.fitrah_kg_per_jiwa]);

  const hargaEmas = num(emas), hargaBeras = num(beras);
  const nisab = 85 * hargaEmas;
  let hasil = 0, wajib = false, rincian = '';
  if (tab === 'zakat_maal') {
    const bersih = Math.max(0, num(harta) - num(hutang));
    wajib = hargaEmas > 0 && bersih >= nisab;
    hasil = wajib ? Math.round(bersih * 0.025) : 0;
    rincian = `Harta bersih ${rp(bersih)} · Nisab 85 gram emas = ${hargaEmas ? rp(nisab) : 'isi harga emas dulu'} · Kadar 2,5%`;
  } else if (tab === 'zakat_penghasilan') {
    const setahun = periode === 'bulan' ? num(penghasilan) * 12 : num(penghasilan);
    wajib = hargaEmas > 0 && setahun >= nisab;
    hasil = wajib ? Math.round(num(penghasilan) * 0.025) : 0;
    rincian = `Penghasilan setahun ${rp(setahun)} · Nisab 85 gram emas/tahun = ${hargaEmas ? rp(nisab) : 'isi harga emas dulu'}`
      + (hargaEmas ? ` (setara ${rp(Math.round(nisab / 12))}/bulan)` : '') + ' · Kadar 2,5%';
  } else if (tab === 'zakat_fitrah') {
    const kg = num(jiwa) * (num(fitrahKg) || 2.5);
    wajib = num(jiwa) > 0;
    hasil = Math.round(kg * hargaBeras);
    rincian = `${num(jiwa)} jiwa × ${num(fitrahKg) || 2.5} kg beras = ${kg} kg`
      + (hargaBeras ? ` · setara uang ${rp(hasil)}` : ' · isi harga beras untuk nilai uangnya');
  } else {
    hasil = num(nominalBebas); wajib = hasil > 0;
    rincian = `${ZAKAT_TYPES[tab]} bersifat sukarela, nominal bebas, tanpa nisab dan tanpa kadar wajib.`;
  }
  const field = (label: string, value: string, set: (v: string) => void, ph = '0') => (
    <div><label>{label}</label><input inputMode="numeric" placeholder={ph} value={value}
      onChange={e => set(e.target.value)} /></div>
  );
  return (<div className="card"><h3>Kalkulator Zakat, Infaq &amp; Sedekah</h3>
    <div className="tabs">{Object.entries(ZAKAT_TYPES).map(([k, l]) =>
      <button key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k as any)}>{l}</button>)}</div>
    <div className="form-grid">
      {(tab === 'zakat_maal' || tab === 'zakat_penghasilan') &&
        field('Harga emas per gram (Rp)', emas, setEmas, 'Diatur di Pengaturan')}
      {tab === 'zakat_maal' && <>{field('Total harta (Rp)', harta, setHarta)}{field('Hutang jatuh tempo (Rp)', hutang, setHutang)}</>}
      {tab === 'zakat_penghasilan' && <>
        <div><label>Periode penghasilan</label><select value={periode} onChange={e => setPeriode(e.target.value as any)}>
          <option value="bulan">Per bulan</option><option value="tahun">Per tahun</option></select></div>
        {field(`Penghasilan per ${periode} (Rp)`, penghasilan, setPenghasilan)}</>}
      {tab === 'zakat_fitrah' && <>{field('Jumlah jiwa', jiwa, setJiwa, '1')}
        {field('Beras per jiwa (kg)', fitrahKg, setFitrahKg, '2.5')}
        {field('Harga beras per kg (Rp)', beras, setBeras, 'Diatur di Pengaturan')}</>}
      {(tab === 'infaq' || tab === 'sedekah') && field(`Nominal ${ZAKAT_TYPES[tab]} (Rp)`, nominalBebas, setNominalBebas)}
    </div>
    <p style={{ color: 'var(--muted)' }}>{rincian}</p>
    <Stats items={[[rp(hasil), tab === 'infaq' || tab === 'sedekah' ? ZAKAT_TYPES[tab] : 'Zakat yang dikeluarkan'],
      [wajib ? 'Wajib / siap disalurkan' : 'Belum mencapai nisab', 'Status']]} />
    {onCatat && hasil > 0 && <p style={{ marginTop: '1rem' }}>
      <button className="btn primary" onClick={() => onCatat(tab, hasil)}>Catat {ZAKAT_TYPES[tab]} {rp(hasil)}</button></p>}
    <p style={{ color: 'var(--muted)' }}>Perhitungan ini alat bantu edukasi pembinaan BILBAROKAH; penyaluran zakat mengikuti ketentuan lembaga amil yang berwenang.</p>
  </div>);
}

/** Halaman portal Member: kalkulator saja, pencatatan lewat sekretariat. */
export function ZakatMember() {
  return (<div><Head title="Zakat, Infaq & Sedekah"
    sub="Kalkulator zakat maal, penghasilan, fitrah, infaq, dan sedekah" />
    <KalkulatorZakat />
    <div className="card"><p className="empty">Untuk menyalurkan dan mencatatnya, hubungi sekretariat Istithoah Center.</p></div>
  </div>);
}

/** Tab Keuangan (Super Admin): kalkulator + pencatatan + rekap per jenis. */
export function ZakatKeuangan() {
  const [trx, setTrx] = useState<Row[]>([]); const [members, setMembers] = useState<Row[]>([]);
  const [form, setForm] = useState<{ type: string; amount: number } | null>(null);
  const [err, setErr] = useState('');
  const load = () => Promise.all([api('/transactions'), api('/members')])
    .then(([t, m]) => { setTrx(rows(t).filter((x: Row) => isZakatType(x.type))); setMembers(rows(m)); })
    .catch(e => setErr(e.message));
  useEffect(() => { load(); }, []);
  const rekap = (type: string) => trx.filter(t => t.type === type && t.direction !== 'keluar')
    .reduce((a, t) => a + +t.amount, 0);
  return (<div>{err && <div className="error-box">{err}</div>}
    <Stats items={Object.entries(ZAKAT_TYPES).map(([k, l]) => [rp(rekap(k)), `Total ${l}`] as [any, string])} />
    <div style={{ marginTop: '1rem' }}>
      <KalkulatorZakat onCatat={(type, amount) => setForm({ type, amount })} /></div>
    <p><button className="btn primary" onClick={() => setForm({ type: 'infaq', amount: 0 })}>
      + Catat Infaq/Sedekah/Zakat</button></p>
    <div className="card"><h3>Pencatatan Infaq, Sedekah &amp; Zakat</h3><div className="table-wrap">
      {trx.length ? <table><thead><tr><th>Tanggal</th><th>Jenis</th><th>Member</th><th>Keterangan</th><th>Jumlah</th></tr></thead>
        <tbody>{trx.map(t => <tr key={t.id}><td>{tgl(t.occurred_at || t.created_at)}</td>
          <td><Badge cls="gold">{ZAKAT_TYPES[t.type] || t.type}</Badge></td>
          <td>{t.member?.name || '—'}</td><td>{t.description || ''}</td>
          <td>{t.direction === 'keluar' ? '−' : '+'} {rp(t.amount)}</td></tr>)}</tbody></table>
        : <p className="empty">Belum ada pencatatan infaq, sedekah, atau zakat.</p>}</div></div>
    {form && <div className="modal-back" onClick={e => e.target === e.currentTarget && setForm(null)}>
      <div className="modal"><h3>Catat Infaq/Sedekah/Zakat</h3>
        <form onSubmit={async e => {
          e.preventDefault(); const f = new FormData(e.currentTarget);
          try {
            await api('/transactions', { method: 'POST', body: {
              type: f.get('type'), amount: Number(f.get('amount')), direction: 'masuk',
              member_id: f.get('member_id') ? Number(f.get('member_id')) : null,
              occurred_at: f.get('occurred_at') || null, description: f.get('description') || null } });
            setForm(null); load();
          } catch (er: any) { alert(er.message); }
        }}><div className="form-grid">
          <div><label>Jenis</label><select name="type" defaultValue={form.type}>
            {Object.entries(ZAKAT_TYPES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
          <div><label>Jumlah (Rp)</label><input name="amount" type="number" min="0" required defaultValue={form.amount || ''} /></div>
          <div><label>Member (opsional)</label><select name="member_id"><option value="">— bukan member / hamba Allah —</option>
            {members.map(m => <option key={m.id} value={m.id}>{m.member_number} · {m.name}</option>)}</select></div>
          <div><label>Tanggal</label><input name="occurred_at" type="date" /></div>
          <div><label>Keterangan</label><input name="description" placeholder="mis. zakat maal haul 1448 H" /></div></div>
          <div className="modal-actions"><button type="button" className="btn" onClick={() => setForm(null)}>Batal</button>
            <button className="btn primary">Simpan</button></div></form></div></div>}
  </div>);
}
