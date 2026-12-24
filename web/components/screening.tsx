'use client';
import { useEffect, useState } from 'react';
import { api, rows, Row, tgl, PILLARS, PILLAR_COLORS } from '../lib/api';
import { Badge, Head, Stats } from './ui';

/* Kuesioner Screening Awal 4 Pilar — sama seperti dashboard Muse:
   40 pertanyaan (10 per pilar), jawaban skor 3–0, skor pilar 0–100.
   Hasil pemetaan pembinaan, bukan diagnosis/penetapan istitha'ah resmi. */
export const SCREENING_QUESTIONS: { pillar: string; questions: [string, string[]][] }[] = [
  { pillar: 'wal_aafiyah', questions: [
    ['Seberapa jauh Anda mampu berjalan kaki tanpa berhenti?', ['Lebih dari 2 km', '1–2 km', '500 m–1 km', 'Kurang dari 500 m']],
    ['Mampu naik tangga satu lantai?', ['Lancar tanpa pegangan', 'Lancar dengan pegangan', 'Sering berhenti', 'Tidak mampu']],
    ['Tekanan darah Anda akhir-akhir ini?', ['Normal, terkontrol', 'Kadang naik, minum obat teratur', 'Sering naik', 'Tidak pernah diperiksa / tidak terkontrol']],
    ['Gula darah / diabetes Anda?', ['Tidak diabetes', 'Terkontrol dengan obat/diet', 'Kadang tidak terkontrol', 'Tidak terkontrol / komplikasi']],
    ['Riwayat jantung, paru, atau ginjal?', ['Tidak ada', 'Ada, stabil dan terkontrol', 'Ada, sering kambuh', 'Berat / baru dirawat']],
    ['Nyeri sendi/lutut saat beraktivitas?', ['Tidak nyeri', 'Ringan', 'Sedang, mengganggu jalan', 'Berat, sulit berjalan']],
    ['Penglihatan dan pendengaran?', ['Baik (dengan kacamata bila perlu)', 'Sedikit berkurang', 'Cukup mengganggu', 'Sangat terbatas']],
    ['Olahraga / gerak bugar tiap pekan?', ['≥3 kali', '1–2 kali', 'Jarang', 'Tidak pernah']],
    ['Pola makan dan minum?', ['Teratur dan seimbang', 'Cukup teratur', 'Sering tidak teratur', 'Sangat tidak teratur']],
    ['Tidur, kecemasan, dan kemandirian harian?', ['Nyenyak, tenang, mandiri', 'Kadang cemas/sulit tidur', 'Sering cemas, butuh bantuan sebagian', 'Sangat cemas / bergantung penuh']],
  ]},
  { pillar: 'bilbarokah', questions: [
    ['Pelunasan biaya perjalanan ibadah haji (Bipih)?', ['Sudah lunas / dana siap', 'Sebagian besar siap', 'Sebagian kecil', 'Belum ada dana']],
    ['Sumber dana keberangkatan?', ['Tabungan sendiri', 'Tabungan + bantuan keluarga', 'Sebagian pinjaman', 'Utang / belum jelas']],
    ['Bekal selama di Tanah Suci?', ['Sudah disiapkan cukup', 'Sebagian disiapkan', 'Rencana belum ada dana', 'Belum dipikirkan']],
    ['Nafkah keluarga yang ditinggalkan?', ['Sudah disiapkan', 'Sebagian disiapkan', 'Belum cukup', 'Belum disiapkan']],
    ['Utang yang masih berjalan?', ['Tidak ada', 'Kecil, terkendali', 'Cukup besar', 'Besar / menunggak']],
    ['Kebiasaan menabung?', ['Rutin tiap bulan', 'Sering', 'Kadang-kadang', 'Tidak pernah']],
    ['Kepesertaan BPJS Kesehatan?', ['Aktif', 'Terdaftar, kadang menunggak', 'Tidak aktif', 'Belum terdaftar']],
    ['Zakat, infaq, dan sedekah?', ['Rutin dan terhitung', 'Sering', 'Kadang-kadang', 'Belum pernah']],
    ['Dana darurat keluarga?', ['Ada ≥3 bulan kebutuhan', 'Ada sebagian', 'Sangat kecil', 'Tidak ada']],
    ['Kesiapan biaya tambahan (oleh-oleh, dam, dll.)?', ['Sudah dianggarkan', 'Sebagian', 'Belum dianggarkan', 'Tidak tahu ada biaya tambahan']],
  ]},
  { pillar: 'fii_amanillah', questions: [
    ['Dokumen perjalanan (KTP, KK, paspor)?', ['Lengkap dan berlaku', 'Lengkap, paspor menyusul', 'Sebagian belum ada', 'Banyak yang belum ada']],
    ['Pengalaman perjalanan jauh / naik pesawat?', ['Sering', 'Pernah beberapa kali', 'Pernah sekali', 'Belum pernah']],
    ['Menggunakan HP dan WhatsApp?', ['Lancar mandiri', 'Bisa dengan sedikit bantuan', 'Sering dibantu', 'Tidak bisa']],
    ['Beradaptasi di keramaian dan antre panjang?', ['Tenang dan sabar', 'Cukup tenang', 'Mudah panik/lelah', 'Sangat kesulitan']],
    ['Kewaspadaan terhadap penipuan/pencopetan?', ['Sangat waspada', 'Cukup waspada', 'Kurang waspada', 'Mudah percaya orang asing']],
    ['Bahasa Arab/Inggris dasar?', ['Bisa percakapan dasar', 'Tahu kata-kata penting', 'Sangat sedikit', 'Tidak tahu sama sekali']],
    ['Memahami alur kloter, rombongan, dan regu?', ['Paham', 'Cukup paham', 'Sedikit tahu', 'Belum tahu']],
    ['Menjaga barang dan uang selama perjalanan?', ['Sudah terbiasa aman', 'Cukup aman', 'Sering lupa/teledor', 'Sangat teledor']],
    ['Kesiapan cuaca panas dan perbedaan waktu?', ['Siap, tahu cara menjaga diri', 'Cukup siap', 'Khawatir', 'Tidak siap']],
    ['Tahu yang dilakukan bila terpisah dari rombongan?', ['Tahu persis', 'Tahu garis besar', 'Ragu-ragu', 'Tidak tahu']],
  ]},
  { pillar: 'al_mabrur', questions: [
    ['Shalat lima waktu berjamaah?', ['Selalu berjamaah', 'Sering berjamaah', 'Kadang-kadang', 'Jarang']],
    ['Membaca Al-Qur\'an?', ['Lancar dan rutin', 'Lancar, tidak rutin', 'Terbata-bata', 'Belum bisa']],
    ['Doa dan dzikir harian?', ['Hafal dan diamalkan', 'Sebagian hafal', 'Sedikit hafal', 'Belum hafal']],
    ['Rukun dan wajib haji?', ['Paham dan bisa menyebutkan', 'Cukup paham', 'Sedikit tahu', 'Belum tahu']],
    ['Urutan manasik (ihram–tawaf–sa\'i–wukuf–jumrah)?', ['Paham urutannya', 'Cukup paham', 'Masih bingung', 'Belum tahu']],
    ['Larangan ihram dan dam?', ['Paham', 'Cukup paham', 'Sedikit tahu', 'Belum tahu']],
    ['Pengalaman umrah / manasik sebelumnya?', ['Pernah umrah', 'Pernah ikut manasik', 'Baru akan ikut', 'Belum pernah sama sekali']],
    ['Akhlak: sabar, mengalah, tidak bertengkar?', ['Terlatih baik', 'Cukup baik', 'Masih mudah emosi', 'Sulit mengendalikan diri']],
    ['Taubat dan menyelesaikan hak sesama manusia?', ['Sudah dilakukan', 'Sedang proses', 'Baru niat', 'Belum dipikirkan']],
    ['Niat dan keikhlasan berangkat haji?', ['Lurus karena Allah', 'Sebagian besar lurus', 'Masih bercampur gengsi', 'Belum jelas niatnya']],
  ]},
];

export const CATEGORY: Record<string, string> = {
  siap: 'Siap', perlu_pembinaan: 'Perlu Pembinaan', perlu_pendampingan_intensif: 'Perlu Pendampingan Intensif',
};
/* Skala prioritas pelayanan 4 pilar dari skor screening terakhir:
   P1 Segera (<55/tanda bahaya), P2 Tinggi (55–69), P3 Sedang (70–79), P4 Rutin (≥80). */
export const PRIORITY: Record<number, string> = {
  1: 'Prioritas 1 — Segera', 2: 'Prioritas 2 — Tinggi', 3: 'Prioritas 3 — Sedang', 4: 'Prioritas 4 — Rutin',
};
export const PRIORITY_GENTLE: Record<number, string> = {
  1: 'Kami akan mendampingi Bapak/Ibu lebih dekat dan lebih dulu',
  2: 'Kami akan memberi perhatian lebih pada pembinaan Bapak/Ibu',
  3: 'Pembinaan berjalan bertahap sesuai jadwal',
  4: 'Kesiapan Bapak/Ibu baik, pembinaan berjalan rutin',
};
export const priorityOf = (s: Row) => s?.priority || s?.service_priority || null;
export function PriorityBadge({ level, gentle = false }: { level?: number | null; gentle?: boolean }) {
  if (!level) return <Badge cls="gray">Belum Screening</Badge>;
  return <Badge cls={level === 1 ? 'red' : level === 2 ? 'gold' : level === 3 ? 'gray' : ''}>
    {gentle ? PRIORITY_GENTLE[level] : PRIORITY[level]}</Badge>;
}
/* Siklus skrining: pertama = asesmen awal, skrining ulang +6 bulan otomatis. */
export const CYCLE: Record<string, string> = {
  belum_asesmen_awal: 'Belum Asesmen Awal', terjadwal: 'Terjadwal',
  jatuh_tempo: 'Jatuh Tempo ≤30 Hari', terlambat: 'Terlambat Skrining Ulang',
};
export function CycleBadge({ cycle }: { cycle?: Row | null }) {
  if (!cycle) return <Badge cls="gray">Belum Asesmen Awal</Badge>;
  return <Badge cls={cycle.status === 'terlambat' ? 'red' : cycle.status === 'jatuh_tempo' ? 'gold'
    : cycle.status === 'terjadwal' ? '' : 'gray'}>{CYCLE[cycle.status] || cycle.label}</Badge>;
}
export function ScreeningCycleInfo({ cycle, gentle = false }: { cycle?: Row | null; gentle?: boolean }) {
  if (!cycle || cycle.status === 'belum_asesmen_awal')
    return <p>{gentle ? 'Asesmen awal kesiapan belum dilakukan — silakan isi kuesioner pertama Bapak/Ibu.'
      : 'Belum asesmen awal — skrining pertama menjadi asesmen awal, skrining ulang dijadwalkan 6 bulan kemudian.'}</p>;
  const sisa = cycle.days_remaining;
  return (<p>
    <CycleBadge cycle={cycle} />{' '}
    Asesmen awal {tgl(cycle.initial_at)} · skrining terakhir ({cycle.latest_kind}) {tgl(cycle.latest_at)} ·{' '}
    {gentle ? 'skrining ulang berikutnya' : 'skrining ulang dijadwalkan'} <b>{tgl(cycle.next_due_at)}</b>
    {sisa !== null && sisa !== undefined ? (sisa < 0 ? ` (terlambat ${Math.abs(sisa)} hari)`
      : sisa === 0 ? ' (hari ini)' : ` (${sisa} hari lagi)`) : ''}
    {' '}· sudah {cycle.count} kali skrining</p>);
}
/* Perbandingan asesmen awal vs skrining ulang terakhir. */
export function ScreeningComparison({ cycle, gentle = false }: { cycle?: Row | null; gentle?: boolean }) {
  const c = cycle?.comparison;
  if (!c) return null;
  const delta = (d: number | null) => d === null || d === undefined ? '—'
    : d > 0 ? <span style={{ color: '#075c3a' }}><b>+{d} ↑</b></span>
    : d < 0 ? <span style={{ color: '#b42318' }}><b>{d} ↓</b></span> : '0 →';
  return (<div style={{ marginTop: '0.75rem' }}>
    <h4>Perbandingan Asesmen Awal vs Skrining Ulang Terakhir</h4>
    <div className="table-wrap"><table>
      <thead><tr><th>Pilar</th><th>Asesmen Awal<br /><small>{tgl(c.initial_at)}</small></th>
        <th>Skrining Ulang<br /><small>{tgl(c.latest_at)}</small></th><th>Perubahan</th></tr></thead>
      <tbody>{Object.keys(PILLARS).map(k => <tr key={k}><td>{PILLARS[k]}</td>
        <td>{c.per_pillar?.[k]?.initial ?? '—'}</td><td>{c.per_pillar?.[k]?.latest ?? '—'}</td>
        <td>{delta(c.per_pillar?.[k]?.delta)}</td></tr>)}
        <tr><td><b>Keseluruhan</b></td><td><b>{c.overall_initial}</b></td>
          <td><b>{c.overall_latest}</b></td><td>{delta(c.overall_delta)}</td></tr>
      </tbody></table></div>
    <p>{gentle ? 'Pendampingan Bapak/Ibu' : 'Skala prioritas pelayanan'}:{' '}
      <PriorityBadge level={c.priority_initial} gentle={gentle} /> →{' '}
      <PriorityBadge level={c.priority_latest} gentle={gentle} />{' '}
      ({c.priority_change === 'membaik' ? 'membaik — kebutuhan pendampingan berkurang'
        : c.priority_change === 'menurun' ? 'menurun — pendampingan ditingkatkan' : 'tetap'})</p>
  </div>);
}
export const FOLLOW_UP: Record<string, string> = { belum: 'Belum Ditindaklanjuti', dalam_proses: 'Dalam Proses', selesai: 'Selesai' };

export function ScreeningForm({ onSubmit, big = false }: { onSubmit: (answers: number[]) => Promise<void>; big?: boolean }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(Array(40).fill(null));
  const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const group = SCREENING_QUESTIONS[step];
  const base = step * 10;
  const complete = answers.slice(base, base + 10).every(a => a !== null);
  const allComplete = answers.every(a => a !== null);
  return (<div>
    <div className="tabs">{SCREENING_QUESTIONS.map((g, i) => (
      <button key={g.pillar} className={step === i ? 'active' : ''} onClick={() => setStep(i)}>
        {PILLARS[g.pillar].split(' — ')[0]} ({answers.slice(i * 10, i * 10 + 10).filter(a => a !== null).length}/10)</button>))}</div>
    <div className="card"><h3 style={{ color: PILLAR_COLORS[group.pillar] }}>{PILLARS[group.pillar]}</h3>
      {group.questions.map(([q, opts], qi) => (
        <div key={qi} style={{ marginBottom: '1rem' }}>
          <p style={{ fontSize: big ? '1.05rem' : undefined }}><b>{base + qi + 1}. {q}</b></p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {opts.map((o, oi) => { const val = 3 - oi; const active = answers[base + qi] === val; return (
              <button key={oi} type="button" className={`btn small ${active ? 'primary' : ''}`}
                style={big ? { minHeight: 44, fontSize: '1rem' } : undefined}
                onClick={() => { const next = [...answers]; next[base + qi] = val; setAnswers(next); }}>{o}</button>); })}
          </div>
        </div>))}
      {err && <div className="error-box">{err}</div>}
      <p style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        {step > 0 && <button className="btn" onClick={() => setStep(step - 1)}>← Pilar Sebelumnya</button>}
        {step < 3 && <button className="btn primary" disabled={!complete} onClick={() => setStep(step + 1)}>Pilar Berikutnya →</button>}
        {step === 3 && <button className="btn primary" disabled={!allComplete || busy} onClick={async () => {
          setBusy(true); setErr('');
          try { await onSubmit(answers as number[]); } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
        }}>{busy ? 'Menyimpan…' : 'Simpan Hasil Screening'}</button>}
      </p>
      {!complete && <p className="empty">Jawab semua 10 pertanyaan pilar ini untuk melanjutkan.</p>}
    </div>
  </div>);
}

export function ScreeningResult({ s, gentle = false }: { s: Row; gentle?: boolean }) {
  const pr = priorityOf(s);
  return (<div>
    <div className="pillar-grid">{Object.keys(PILLARS).map(k => (
      <div key={k} className="pillar" style={{ background: PILLAR_COLORS[k] }}>
        <b>{PILLARS[k].split(' — ')[0]}: {s.scores?.[k] ?? '—'}</b><span>{PILLARS[k].split(' — ')[1]}</span></div>))}</div>
    {pr && <p>{gentle ? 'Pendampingan untuk Bapak/Ibu: ' : 'Skala prioritas pelayanan: '}
      <PriorityBadge level={pr.level} gentle={gentle} />
      {!gentle && pr.lowest_pillars?.length ? <> · pilar terendah {pr.lowest_pillars.map((k: string) => PILLARS[k].split(' — ')[0]).join(', ')} ({pr.lowest_score})</> : null}
      {pr.danger && !gentle ? ' · tanda bahaya kesehatan' : ''}</p>}
    {pr && !gentle && <div className="table-wrap"><table><thead><tr><th>Pilar</th><th>Skor</th><th>Prioritas Pilar</th></tr></thead>
      <tbody>{Object.keys(PILLARS).map(k => <tr key={k}><td>{PILLARS[k]}</td>
        <td>{pr.per_pillar?.[k]?.score ?? '—'}</td>
        <td><PriorityBadge level={pr.per_pillar?.[k]?.level} /></td></tr>)}</tbody></table></div>}
    <p>Skor keseluruhan <b>{s.overall_score}</b> · Kategori{' '}
      <Badge cls={s.category === 'siap' ? '' : s.category === 'perlu_pembinaan' ? 'gold' : 'red'}>{CATEGORY[s.category] || s.category}</Badge>
      {' '}· {s.kind_label || 'Skrining'} {tgl(s.assessed_at || s.created_at)} · {s.source === 'member' ? 'Diisi member' : 'Diisi petugas'}
      {s.next_due_at ? <> · skrining ulang berikutnya <b>{tgl(s.next_due_at)}</b></> : null}</p>
    {(s.flags || []).includes('segera_kesehatan') &&
      <div className="error-box">Perlu perhatian segera: pilar kesehatan rendah — konsultasi dokter/RS PMC sebelum kegiatan fisik berat.</div>}
    <p><b>Rekomendasi:</b> {s.recommendation || '—'}</p>
  </div>);
}

export function KuesionerScreening({ me }: { me: Row }) {
  const [list, setList] = useState<Row[]>([]); const [members, setMembers] = useState<Row[]>([]);
  const [memberId, setMemberId] = useState(''); const [filling, setFilling] = useState(false);
  const [detail, setDetail] = useState<Row | null>(null); const [err, setErr] = useState(''); const [fltP, setFltP] = useState('');
  const load = () => Promise.all([api('/screenings'), api('/members')])
    .then(([s, m]) => { setList(rows(s)); setMembers(rows(m)); }).catch(e => setErr(e.message));
  useEffect(() => { load(); }, []);
  const ekspor = () => {
    const head = ['Member', 'No. Peserta', 'Tanggal', 'Sumber', "WAL 'AAFIYAH", 'BILBAROKAH', 'FII AMANILLAH', 'AL MABRUR', 'Keseluruhan', 'Kategori', 'Prioritas Pelayanan', 'Prioritas WAL', 'Prioritas BIL', 'Prioritas FII', 'Prioritas ALM', 'Tindak Lanjut'];
    const lines = [head, ...shown.map(s => [s.member?.name || '', s.member?.member_number || '', String(s.assessed_at || '').slice(0, 10),
      s.source, s.scores?.wal_aafiyah ?? '', s.scores?.bilbarokah ?? '', s.scores?.fii_amanillah ?? '', s.scores?.al_mabrur ?? '',
      s.overall_score, CATEGORY[s.category] || s.category, PRIORITY[priorityOf(s)?.level] || '',
      ...Object.keys(PILLARS).map(k => PRIORITY[priorityOf(s)?.per_pillar?.[k]?.level] || ''),
      FOLLOW_UP[s.follow_up_status] || s.follow_up_status])];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + lines.map(l => l.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')], { type: 'text/csv' }));
    a.download = 'kuesioner-screening-4-pilar.csv'; a.click(); URL.revokeObjectURL(a.href);
  };
  const shown = list.filter(s => !fltP || String(priorityOf(s)?.level ?? '') === fltP)
    .sort((a, b) => (priorityOf(a)?.level ?? 5) - (priorityOf(b)?.level ?? 5)
      || (priorityOf(a)?.lowest_score ?? 999) - (priorityOf(b)?.lowest_score ?? 999));
  return (<div><Head title="Kuesioner Screening" sub="Screening awal calon jamaah haji 4 pilar — pemetaan pembinaan, bukan penetapan istitha'ah resmi">
    <button className="btn" onClick={ekspor}>Ekspor CSV</button></Head>
    {err && <div className="error-box">{err}</div>}
    <Stats items={[[list.length, 'Hasil Screening'],
      [list.filter(s => s.category === 'siap').length, 'Siap'],
      [list.filter(s => s.category === 'perlu_pembinaan').length, 'Perlu Pembinaan'],
      [list.filter(s => s.category === 'perlu_pendampingan_intensif').length, 'Pendampingan Intensif'],
      [list.filter(s => priorityOf(s)?.level === 1).length, 'Prioritas 1 — Segera'],
      [list.filter(s => priorityOf(s)?.level === 2).length, 'Prioritas 2 — Tinggi'],
      [list.filter(s => priorityOf(s)?.level === 3).length, 'Prioritas 3 — Sedang'],
      [list.filter(s => priorityOf(s)?.level === 4).length, 'Prioritas 4 — Rutin']]} />
    <p><label>Skala prioritas pelayanan </label>
      <select value={fltP} onChange={e => setFltP(e.target.value)} className="search-pill">
        <option value="">Semua prioritas (terurut Prioritas 1 dulu)</option>
        {Object.entries(PRIORITY).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select></p>
    <Stats items={['belum_asesmen_awal', 'terjadwal', 'jatuh_tempo', 'terlambat'].map(st =>
      [members.filter(m => (m.screening_cycle?.status || 'belum_asesmen_awal') === st).length, CYCLE[st]] as [number, string])} />
    <div className="card"><h3>Siklus Skrining Member</h3>
      <p className="empty">Skrining pertama adalah asesmen awal; skrining ulang dijadwalkan otomatis 6 bulan setelah skrining terakhir.</p>
      <div className="table-wrap">{members.length ? (
        <table><thead><tr><th>Member</th><th>Status Siklus</th><th>Asesmen Awal</th><th>Skrining Terakhir</th><th>Skrining Ulang Berikutnya</th><th>Prioritas</th></tr></thead>
          <tbody>{[...members].sort((a, b) =>
            ['terlambat', 'jatuh_tempo', 'belum_asesmen_awal', 'terjadwal'].indexOf(a.screening_cycle?.status || 'belum_asesmen_awal')
            - ['terlambat', 'jatuh_tempo', 'belum_asesmen_awal', 'terjadwal'].indexOf(b.screening_cycle?.status || 'belum_asesmen_awal')
            || String(a.screening_cycle?.next_due_at || '9999').localeCompare(String(b.screening_cycle?.next_due_at || '9999')))
            .map(m => <tr key={m.id}><td>{m.name}<br /><small>{m.member_number}</small></td>
              <td><CycleBadge cycle={m.screening_cycle} /></td>
              <td>{m.screening_cycle?.initial_at ? tgl(m.screening_cycle.initial_at) : '—'}</td>
              <td>{m.screening_cycle?.latest_at ? `${m.screening_cycle.latest_kind} · ${tgl(m.screening_cycle.latest_at)}` : '—'}</td>
              <td>{m.screening_cycle?.next_due_at ? <>{tgl(m.screening_cycle.next_due_at)}<br /><small>{m.screening_cycle.days_remaining < 0
                ? `terlambat ${Math.abs(m.screening_cycle.days_remaining)} hari` : `${m.screening_cycle.days_remaining} hari lagi`}</small></> : '—'}</td>
              <td><PriorityBadge level={m.priority_level || null} /></td></tr>)}</tbody></table>
      ) : <p className="empty">Belum ada member.</p>}</div></div>
    <div className="card" style={{ marginTop: '1rem' }}><h3>Isi Kuesioner untuk Member</h3>
      <p style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <select value={memberId} onChange={e => setMemberId(e.target.value)} style={{ minWidth: 260 }}>
          <option value="">— Pilih member —</option>
          {members.map(m => <option key={m.id} value={m.id}>{m.member_number} · {m.name}</option>)}
        </select>
        <button className="btn primary" disabled={!memberId} onClick={() => setFilling(!filling)}>
          {filling ? 'Tutup Form' : 'Mulai Isi Kuesioner'}</button></p>
      {filling && memberId && <ScreeningForm onSubmit={async answers => {
        const d = await api('/screenings', { method: 'POST', body: { member_id: Number(memberId), answers } });
        setFilling(false); setDetail(d.data); load();
      }} />}
    </div>
    <div className="card"><h3>Riwayat Hasil Screening</h3><div className="table-wrap">{shown.length ? (
      <table><thead><tr><th>Member</th><th>Tanggal</th><th>WAL</th><th>BIL</th><th>FII</th><th>ALM</th><th>Kategori</th><th>Prioritas</th><th>Tindak Lanjut</th><th /></tr></thead>
        <tbody>{shown.map(s => <tr key={s.id}><td>{s.member?.name || s.member_id}<br /><small>{s.member?.member_number}</small></td>
          <td>{tgl(s.assessed_at || s.created_at)}</td>
          <td>{s.scores?.wal_aafiyah}</td><td>{s.scores?.bilbarokah}</td><td>{s.scores?.fii_amanillah}</td><td>{s.scores?.al_mabrur}</td>
          <td><Badge cls={s.category === 'siap' ? '' : s.category === 'perlu_pembinaan' ? 'gold' : 'red'}>{CATEGORY[s.category] || s.category}</Badge></td>
          <td><PriorityBadge level={priorityOf(s)?.level} /></td>
          <td><select value={s.follow_up_status} onChange={async e => {
            try { await api(`/screenings/${s.id}`, { method: 'PUT', body: { follow_up_status: e.target.value } }); load(); }
            catch (er: any) { alert(er.message); } }}>
            {Object.entries(FOLLOW_UP).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></td>
          <td style={{ whiteSpace: 'nowrap' }}><button className="btn small" onClick={() => setDetail(s)}>Detail</button>
            {me.role === 'super_admin' && <> <button className="btn small danger" onClick={async () => {
              if (!confirm('Hapus hasil screening ini?')) return;
              try { await api(`/screenings/${s.id}`, { method: 'DELETE' }); load(); } catch (er: any) { alert(er.message); }
            }}>Hapus</button></>}</td></tr>)}</tbody></table>
    ) : <p className="empty">Belum ada hasil screening.</p>}</div></div>
    {detail && <div className="modal-back" onClick={e => e.target === e.currentTarget && setDetail(null)}>
      <div className="modal"><h3>Hasil Screening — {detail.member?.name || ''}</h3>
        <ScreeningResult s={detail} />
        <ScreeningCycleInfo cycle={members.find(m => m.id === detail.member_id)?.screening_cycle} />
        <ScreeningComparison cycle={members.find(m => m.id === detail.member_id)?.screening_cycle} />
        <p>Tindak lanjut: <b>{FOLLOW_UP[detail.follow_up_status] || detail.follow_up_status}</b>
          {detail.follow_up_notes ? ' · ' + detail.follow_up_notes : ''}</p>
        <div className="modal-actions"><button className="btn" onClick={() => window.print()}>Cetak</button>
          <button className="btn primary" onClick={() => setDetail(null)}>Tutup</button></div>
      </div></div>}
  </div>);
}

export function KesiapanMember() {
  const [list, setList] = useState<Row[] | null>(null); const [filling, setFilling] = useState(false);
  const [err, setErr] = useState(''); const [done, setDone] = useState<Row | null>(null);
  const [cycle, setCycle] = useState<Row | null>(null);
  const load = () => api('/portal/kesiapan').then(d => { setList(rows(d)); setCycle(d.cycle || null); }).catch(e => setErr(e.message));
  useEffect(() => { load(); }, []);
  return (<div><Head title="Kesiapan Saya" sub="Kuesioner screening awal 4 pilar — pemetaan pembinaan, bukan penetapan istitha'ah resmi" />
    {err && <div className="error-box">{err}</div>}
    <div className="card"><h3>Jadwal Skrining Saya</h3>
      <ScreeningCycleInfo cycle={cycle} gentle />
      <ScreeningComparison cycle={cycle} gentle /></div>
    {done && <div className="card"><h3>Hasil Screening Terakhir</h3><ScreeningResult s={done} gentle /></div>}
    {!filling && <p><button className="btn primary" style={{ minHeight: 48, fontSize: '1rem' }}
      onClick={() => setFilling(true)}>{list?.length ? 'Isi Skrining Ulang' : 'Mulai Asesmen Awal'}</button></p>}
    {filling && <ScreeningForm big onSubmit={async answers => {
      const d = await api('/portal/kesiapan', { method: 'POST', body: { answers } });
      setDone(d.data); setFilling(false); load();
    }} />}
    <div className="card"><h3>Riwayat Screening Saya</h3>
      {list === null ? <p className="empty">Memuat…</p> : list.length ? list.map(s => (
        <div key={s.id} style={{ marginBottom: '1rem' }}><ScreeningResult s={s} gentle /></div>))
        : <p className="empty">Belum pernah mengisi kuesioner.</p>}
    </div></div>);
}
