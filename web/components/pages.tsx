'use client';
import { useEffect, useState } from 'react';
import { api, rows, rp, tgl, tglJam, tglLahir, umur, PILLARS, PILLAR_COLORS, CURRICULUM_AGENDA, CURRICULUM_MODULES, RISK, CARD, TIER, ROLES, selOpts, Row } from '../lib/api';
import { Badge, Head, Stats, Sholat, CrudPage, optMembers, optRombongan, optKelas, optPartners, mergeOpts } from './ui';
import { ZakatKeuangan, ZAKAT_TYPES } from './zakat';
import { ScreeningResult, PriorityBadge, PRIORITY, CycleBadge, ScreeningCycleInfo, ScreeningComparison } from './screening';
const prSort = (a: Row, b: Row) => ((a.priority_level || 5) - (b.priority_level || 5))
  || ((a.service_priority?.lowest_score ?? 999) - (b.service_priority?.lowest_score ?? 999));

const pillarCards = (prefix = '') => (
  <div className="pillar-grid">{Object.entries(PILLARS).map(([k, v]) => (
    <div key={k} className="pillar" style={{ background: PILLAR_COLORS[k] }}>
      <b>{prefix}{v.split(' — ')[0]}</b><span>{v.split(' — ')[1]}</span></div>))}</div>
);
const jadwalList = (sessions: Row[]) => (
  <div className="card"><h3>Jadwal Terdekat</h3>
    {sessions.filter(s => new Date(s.starts_at) >= new Date(Date.now() - 864e5)).slice(0, 8)
      .map(s => <p key={s.id}><b>{s.title}</b> · {tglJam(s.starts_at)} · {s.location || ''}</p>)}
    {!sessions.length && <p className="empty">Belum ada jadwal.</p>}</div>
);
export const photoUrl = (m: Row) => m.photo_path ? (String(m.photo_path).startsWith('http') ? m.photo_path : 'https://app.istithoahcenter.my.id/storage/' + m.photo_path) : '';
export const IcCard = ({ m }: { m: Row }) => (
  <div className="ic-card"><div className="flex items-start justify-between gap-3">
    <div><small>ISTITHOAH CENTER · SALAM TANGAN MELESAT</small>
      <div className="num">{m.member_number}</div></div>
    {photoUrl(m) ? <img src={photoUrl(m)} alt={m.name} className="h-20 w-16 rounded-xl object-cover ring-2 ring-ic-gold-light" />
      : <div className="grid h-20 w-16 place-items-center rounded-xl bg-white/15 text-xs">Foto</div>}</div>
    <div><div className="nm">{m.name}</div>
      <small>{m.rombongan?.name || m.rombongan || 'Belum berombongan'} · Berlaku s.d. {tgl(m.card_valid_until)}</small>
      <small>© Cahaya Cita Foundation.</small></div></div>
);
export const IcCardBack = ({ m, waSekretariat = '' }: { m: Row; waSekretariat?: string }) => (
  <div className="ic-card-back"><div><b className="tracking-wide">ISTITHOAH CENTER</b>
    <div className="text-xs font-semibold tracking-widest text-ic-gold">CILACAP · KARTU PESERTA</div>
    <p className="mt-3 text-sm">Empat Pilar Pembinaan: Kesehatan Fisik &amp; Mental · Finansial · Keamanan &amp; Perjalanan · Ruhani &amp; Manasik</p>
    {(m.whatsapp || m.kontak_pemilik) && <p className="text-sm">Kontak Pemilik: {m.whatsapp || m.kontak_pemilik}</p>}
    {waSekretariat && <p className="text-sm">WA Sekretariat: {waSekretariat}</p>}</div>
    <small className="text-ic-dim">Kartu pembinaan Istithoah Center. Penetapan istitha&apos;ah kesehatan haji merupakan kewenangan pemerintah.<br />© Cahaya Cita Foundation.</small></div>
);
export function PembuatIcCard() {
  const [members, setMembers] = useState<Row[]>([]);
  const [f, setF] = useState<Row>({});
  const [msg, setMsg] = useState('');
  useEffect(() => { api('/members').then(d => setMembers(rows(d))).catch((e: any) => setMsg(e.message)); }, []);
  const set = (k: string, v: any) => setF((p: Row) => ({ ...p, [k]: v }));
  const pilih = (id: string) => {
    const m = members.find(x => String(x.id) === id);
    if (!m) { setF({}); return; }
    setF({
      member_id: m.id, name: m.name || '', member_number: m.member_number || '',
      portion_number: m.portion_number || '', kelompok: m.rombongan?.name || m.old_group || '',
      card_valid_until: m.card_valid_until ? String(m.card_valid_until).slice(0, 4) : '',
      blood_type: m.blood_type || '',
      // Kontak Pemilik = nomor WhatsApp member terpilih, terisi otomatis.
      kontak_pemilik: m.whatsapp || '',
      // WA Sekretariat opsional, tampil di belakang kartu.
      wa_sekretariat: f.wa_sekretariat || '',
    });
  };
  const simpan = async () => {
    if (!f.member_id) return;
    setMsg('');
    try {
      await api(`/members/${f.member_id}`, { method: 'PUT', body: {
        name: f.name, portion_number: f.portion_number, whatsapp: f.kontak_pemilik,
        blood_type: f.blood_type || null,
      } });
      setMsg('Data member tersimpan.');
    } catch (e: any) { setMsg(e.message); }
  };
  const field = (label: string, k: string, ph = '') => (
    <div><label>{label}</label><input value={f[k] || ''} placeholder={ph} onChange={e => set(k, e.target.value)} /></div>
  );
  return (<div><Head title="Pembuat IC Card" sub="Kartu peserta Istithoah Center" />
    {msg && <div className="error-box">{msg}</div>}
    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))', gap: '1rem', alignItems: 'start' }}>
      <div className="card">
        <div><label>Pilih Member</label>
          <select value={f.member_id || ''} onChange={e => pilih(e.target.value)}>
            <option value="">— Pilih member —</option>
            {members.map(m => <option key={m.id} value={m.id}>{m.member_number} · {m.name}</option>)}
          </select></div>
        {field('Nama Peserta', 'name')}
        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          {field('Nomor Peserta', 'member_number')}{field('Nomor Porsi', 'portion_number')}
          {field('Kelompok/Kelas', 'kelompok')}{field('Berlaku Hingga', 'card_valid_until')}
        </div>
        <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <div><label>Golongan Darah</label>
            <select value={f.blood_type || ''} onChange={e => set('blood_type', e.target.value)}>
              <option value="">—</option>
              {['A', 'B', 'AB', 'O'].map(g => <option key={g} value={g}>{g}</option>)}
            </select></div>
          {field('Kontak Pemilik', 'kontak_pemilik', 'Nomor WhatsApp member')}
        </div>
        {field('WA Sekretariat', 'wa_sekretariat', 'Opsional, tampil di belakang kartu')}
        <p style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button className="btn" disabled={!f.member_id} onClick={simpan}>Simpan ke Data Member</button>
          <button className="btn" disabled={!f.member_id} onClick={() => window.print()}>Cetak Kartu</button>
        </p>
      </div>
      <div>
        <div className="ic-card"><div><small>NAMA PESERTA</small>
          <div className="nm">{f.name || 'Nama Peserta'}</div>
          <div className="num">{f.member_number || 'IC-2027-0000'}</div></div>
          <div><small>NO. PORSI {f.portion_number || '—'} · KELOMPOK / KELAS {f.kelompok || '—'} · BERLAKU HINGGA {f.card_valid_until || '—'}</small>
            <small>© Cahaya Cita Foundation.</small></div></div>
        <h3>Sisi Belakang</h3>
        <IcCardBack m={{ kontak_pemilik: f.kontak_pemilik }} waSekretariat={f.wa_sekretariat} />
      </div>
    </div></div>);
}

const kurikulumKelas = (
  <div>
    <div className="card" style={{ marginBottom: '1rem' }}>
      <h3>Kurikulum Istithoah Center — 10 Agenda (4–8 minggu)</h3>
      <p>Assessment awal, 7 pertemuan kelas (WAL &apos;AAFIYAH 2, BILBAROKAH 1, FII AMANILLAH 1, AL MABRUR 3), simulasi terpadu, dan evaluasi akhir.</p>
      <ol>{CURRICULUM_AGENDA.map(a => <li key={a.sequence}><b>{a.title}</b> · {a.instructor}</li>)}</ol>
    </div>
    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', marginBottom: '1rem' }}>
      {Object.entries(PILLARS).map(([k, v]) => (
        <div key={k} className="card"><h3>Kelas {v}</h3>
          <ol>{CURRICULUM_MODULES[k].map(m => <li key={m}>{m}</li>)}</ol></div>))}
    </div>
  </div>
);
export function Dashboard({ me }: { me: Row }) {
  const [s, setS] = useState<any>(null); const [err, setErr] = useState('');
  const can = (...r: string[]) => r.includes(me.role);
  useEffect(() => {
    (async () => {
      try {
        if (can('super_admin', 'pimpinan', 'mitra_lintas_sektor')) {
          const summary = (await api('/dashboard/summary')).data;
          let members: Row[] = [], romb: Row[] = [];
          if (can('super_admin')) { members = rows(await api('/members')); romb = rows(await api('/rombongan')); }
          setS({ summary, members, romb });
        }
        else if (can('wali_kelas')) {
          const [members, romb, sessions] = await Promise.all([api('/members'), api('/rombongan'), api('/sessions')]);
          setS({ members: rows(members), romb: rows(romb), sessions: rows(sessions) });
        } else {
          const [queue, refs] = await Promise.all([api('/queue'), api('/referrals')]);
          setS({ queue: rows(queue), refs: rows(refs) });
        }
      } catch (e: any) { setErr(e.message); }
    })(); /* eslint-disable-next-line */
  }, []);
  if (err) return <div className="error-box">{err}</div>;
  if (!s) return <p className="empty">Memuat…</p>;
  if (s.summary) {
    const x = s.summary;
    const members: Row[] = s.members || [];
    const kv = (obj: any) => Object.entries(obj || {}).length
      ? Object.entries(obj).map(([k, v]: any) => <tr key={k}><td>{RISK[k] || TIER[k] || k}</td><td><b>{v}</b></td></tr>)
      : <tr><td className="empty">Belum ada data</td></tr>;
    const aktif = members.filter(m => (m.status || 'aktif') === 'aktif').length;
    const kartuSudah = members.filter(m => m.card_status === 'sudah').length;
    const kartuBelum = members.filter(m => m.card_status !== 'sudah').length;
    const perRomb = (s.romb || []).map((r: Row) => [r.name, members.filter(m => String(m.rombongan_id) === String(r.id) || m.rombongan?.name === r.name).length]);
    const belumRomb = members.filter(m => !m.rombongan_id && !m.rombongan).length;
    return (<div>
      <Head title={me.role === 'mitra_lintas_sektor' ? 'Laporan Program Istithoah Center' : 'Dashboard'}
        sub={me.role === 'pimpinan' ? 'Ringkasan agregat Istithoah Center untuk Pimpinan, tanpa detail member.'
          : me.role === 'mitra_lintas_sektor' ? 'Ringkasan agregat Istithoah Center'
          : 'Ringkasan member Istithoah Center Cilacap'} />
      {me.role !== 'super_admin' && <Sholat strip />}
      {can('super_admin') ? <>
        <Stats items={[[members.length, 'Total Member'], [aktif, 'Member Aktif'], [kartuSudah, 'Kartu Sudah Dicetak'], [kartuBelum, 'Kartu Belum Dicetak']]} />
        <div className="card" style={{ marginTop: '1rem' }}><h3>Member Terbaru</h3>
          {members.length ? <div className="table-wrap"><table>
            <thead><tr><th>No. Peserta</th><th>Nama</th><th>Kecamatan</th><th>Rombongan</th><th>Kartu</th></tr></thead>
            <tbody>{[...members].slice(-5).reverse().map(m => <tr key={m.id}><td><b>{m.member_number}</b></td><td>{m.name}</td>
              <td>{m.kecamatan || '—'}</td><td>{m.rombongan?.name || 'Belum berombongan'}</td>
              <td><Badge cls={m.card_status === 'sudah' ? '' : 'gray'}>{CARD[m.card_status] || m.card_status}</Badge></td></tr>)}</tbody></table></div>
            : <p className="empty">Belum ada member.</p>}</div>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))' }}>
          <div className="card"><h3>Member per Rombongan</h3><table><tbody>
            {perRomb.map(([n, c]: any) => <tr key={n}><td>{n}</td><td><b>{c}</b></td></tr>)}
            <tr><td>Belum berombongan</td><td><b>{belumRomb}</b></td></tr></tbody></table></div>
          <div className="card"><h3>Pengelompokan</h3><table><tbody>{kv(x.risiko)}</tbody></table>
            <p className="empty">Tingkat risiko member</p></div>
          <div className="card"><h3>Pembinaan</h3><table><tbody>
            <tr><td>Rombongan</td><td><b>{x.rombongan}</b></td></tr>
            <tr><td>Rujukan belum selesai</td><td><b>{x.rujukan_belum_selesai}</b></td></tr>
            <tr><td>Mitra fasyankes</td><td><b>{Object.values(x.mitra_per_tingkat || {}).reduce((a: number, b: any) => a + Number(b), 0)}</b></td></tr>
            </tbody></table></div>
        </div>
        <div className="card"><h3>Skala Prioritas Pelayanan 4 Pilar</h3>
          <p className="empty">Dari kuesioner skrining terakhir tiap member; Prioritas 1 dilayani lebih dulu.</p>
          <table><tbody>
            {[1,2,3,4].map(l => <tr key={l}><td><PriorityBadge level={l} /></td><td><b>{x.prioritas?.[l] ?? 0}</b></td></tr>)}
            <tr><td>Belum screening</td><td><b>{x.prioritas?.belum_screening ?? 0}</b></td></tr>
          </tbody></table>
          <table><thead><tr><th>Pilar</th><th>P1</th><th>P2</th><th>P3</th><th>P4</th></tr></thead><tbody>
            {Object.keys(PILLARS).map(k => <tr key={k}><td>{PILLARS[k].split(' — ')[0]}</td>
              {[1,2,3,4].map(l => <td key={l}>{x.prioritas_per_pilar?.[k]?.[l] ?? 0}</td>)}</tr>)}
          </tbody></table></div>
      </> : <>
        <Stats items={[[x.members, 'Member'], [x.rombongan, 'Rombongan'], [x.belum_berombongan, 'Belum Berombongan'], [x.rujukan_belum_selesai, 'Rujukan Belum Selesai'],
          ...(can('pimpinan') ? [[rp(x.tagihan?.lunas), 'Tagihan Lunas'], [rp(x.tagihan?.belum_dibayar), 'Tagihan Belum Dibayar']] as [any, string][] : [])]} />
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', marginTop: '1rem' }}>
          <div className="card"><h3>Tingkat Risiko</h3><table><tbody>{kv(x.risiko)}</tbody></table></div>
          <div className="card"><h3>Estimasi Tahun Berangkat</h3><table><tbody>{kv(x.estimasi_berangkat)}</tbody></table></div>
          <div className="card"><h3>Mitra per Tingkat</h3><table><tbody>{kv(x.mitra_per_tingkat)}</tbody></table></div>
        </div>
        <div className="card"><h3>Skala Prioritas Pelayanan 4 Pilar</h3>
          <p className="empty">Dari kuesioner skrining terakhir tiap member; Prioritas 1 dilayani lebih dulu.</p>
          <table><tbody>
            {[1,2,3,4].map(l => <tr key={l}><td><PriorityBadge level={l} /></td><td><b>{x.prioritas?.[l] ?? 0}</b></td></tr>)}
            <tr><td>Belum screening</td><td><b>{x.prioritas?.belum_screening ?? 0}</b></td></tr>
          </tbody></table>
          <table><thead><tr><th>Pilar</th><th>P1</th><th>P2</th><th>P3</th><th>P4</th></tr></thead><tbody>
            {Object.keys(PILLARS).map(k => <tr key={k}><td>{PILLARS[k].split(' — ')[0]}</td>
              {[1,2,3,4].map(l => <td key={l}>{x.prioritas_per_pilar?.[k]?.[l] ?? 0}</td>)}</tr>)}
          </tbody></table></div>

      </>}
      <div className="card"><h3>Dashboard Pimpinan</h3>
        <p>Ringkasan agregat untuk pimpinan dan mitra lintas sektor, tanpa detail member.</p>
        <Stats items={[[x.members, 'Total Member'], [x.rombongan, 'Rombongan'],
          [rp(x.tagihan?.lunas), 'Tagihan Lunas'], [rp(x.tagihan?.belum_dibayar), 'Tagihan Belum Dibayar']]} /></div>
      {pillarCards()}
    </div>);
  }
  if (s.members) return (<div><Head title="Dashboard" sub={`Selamat datang, ${me.name}`} />
    <Stats items={[[s.members.length, 'Member'], [s.romb.length, 'Rombongan'],
      [s.members.filter((m: Row) => m.risk_level === 'tinggi').length, 'Risiko Tinggi'],
      [s.sessions.filter((x: Row) => new Date(x.starts_at) >= new Date()).length, 'Pertemuan Mendatang']]} />
    {jadwalList(s.sessions)}</div>);
  return (<div><Head title="Dashboard" sub={`Selamat datang, ${me.name}`} /><Sholat strip />
    <Stats items={[[s.queue.filter((q: Row) => !['selesai', 'batal'].includes(q.status)).length, 'Antrean Aktif'],
      [s.refs.filter((r: Row) => !['selesai', 'batal'].includes(r.status)).length, 'Rujukan Belum Selesai']]} /></div>);
}


function MemberTools({ me }: { me: Row }) {
  const ekspor = async () => {
    const list = rows(await api('/members'));
    const head = ['Nomor Peserta','Nama','Tanggal Lahir','Umur','Nomor Porsi','WhatsApp','Kecamatan','KBIHU','Risiko','Estimasi Berangkat','Rombongan','Status Kartu','Prioritas Pelayanan','Skor Pilar Terendah','Prioritas WAL','Prioritas BIL','Prioritas FII','Prioritas ALM','Status Siklus Skrining','Asesmen Awal','Skrining Ulang Berikutnya','Kelompok Lama','Golongan Darah','Kontak Darurat','Catatan'];
    const esc = (v: any) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const csv = [head.join(','), ...list.map(m => [m.member_number,m.name,m.birth_date ? String(m.birth_date).slice(0,10) : '',umur(m.birth_date) ?? '',m.portion_number,m.whatsapp,m.kecamatan,m.kbihu,m.risk_level,m.estimated_departure_year,m.rombongan?.name || '',m.card_status,PRIORITY[m.priority_level] || 'Belum Screening',m.service_priority?.lowest_score ?? '',...Object.keys(PILLARS).map(k => PRIORITY[m.service_priority?.per_pillar?.[k]?.level] || ''),m.screening_cycle?.label || 'Belum Asesmen Awal',m.screening_cycle?.initial_at || '',m.screening_cycle?.next_due_at || '',m.old_group,m.blood_type,m.emergency_contact,m.notes].map(esc).join(','))].join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'data-member-istithoah-center.csv'; a.click(); URL.revokeObjectURL(a.href);
  };
  const impor = async (file: File) => {
    const parseCsv = (line: string) => {
      const out: string[] = []; let cur = '', quoted = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (quoted) { if (ch === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else quoted = false; } else cur += ch; }
        else if (ch === '"') quoted = true;
        else if (ch === ',') { out.push(cur.trim()); cur = ''; }
        else cur += ch;
      }
      out.push(cur.trim()); return out;
    };
    const normTgl = (v?: string) => {
      if (!v) return null;
      const iso = v.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
      if (iso) return `${iso[1]}-${iso[2].padStart(2, '0')}-${iso[3].padStart(2, '0')}`;
      const id = v.match(/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/);
      if (id) return `${id[3]}-${id[2].padStart(2, '0')}-${id[1].padStart(2, '0')}`;
      return null;
    };
    const lines = (await file.text()).split(/\r?\n/).filter(Boolean);
    const head = parseCsv(lines[0] || '').map(h => h.toLowerCase());
    const col = (names: string[], fallback: number) => { const i = head.findIndex(h => names.includes(h)); return i >= 0 ? i : fallback; };
    const iNama = col(['nama', 'name'], 1), iLahir = col(['tanggal lahir', 'birth_date'], -1),
      iPorsi = col(['nomor porsi', 'portion_number'], 2), iWa = col(['whatsapp'], 3),
      iKec = col(['kecamatan'], 4), iKbihu = col(['kbihu'], 5);
    let ok = 0, gagal = 0;
    for (const line of lines.slice(1)) {
      const c = parseCsv(line);
      if (!c[iNama]) continue;
      try { await api('/members', { method: 'POST', body: { name: c[iNama], birth_date: iLahir >= 0 ? normTgl(c[iLahir]) : null, portion_number: c[iPorsi] || null, whatsapp: c[iWa] || null, kecamatan: c[iKec] || null, kbihu: c[iKbihu] || null } }); ok++; }
      catch { gagal++; }
    }
    alert(`Impor selesai: ${ok} member masuk, ${gagal} gagal/duplikat. Muat ulang halaman.`);
  };
  return (<>
    {['super_admin','wali_kelas'].includes(me.role) && <button className="btn" onClick={ekspor}>Ekspor CSV</button>}
    {me.role === 'super_admin' && <label className="btn" style={{ margin: 0 }}>Impor CSV
      <input type="file" accept=".csv" hidden onChange={e => e.target.files?.[0] && impor(e.target.files[0])} /></label>}
  </>);
}

export const componentLabel = (i: Row) => (i.components || []).map((c: Row) => c.label ||
  ({ pendaftaran_cetak_kartu: 'Pendaftaran Member dan Cetak Kartu', ic_card_baru: 'IC Card baru',
     ic_card_perpanjangan: 'IC Card perpanjangan', paket_kelas: 'Paket kelas', lainnya: 'Lainnya' } as Record<string,string>)[c.type] || c.type).join(', ');
function MemberTagihan({ memberId }: { memberId: number }) {
  const [list, setList] = useState<Row[]>([]); const [fee, setFee] = useState(25000);
  useEffect(() => { api(`/members/${memberId}/invoices`).then(d => { setList(rows(d)); setFee(d.registration_card_fee ?? 25000); }).catch(() => {}); }, [memberId]);
  return (<div style={{ marginTop: '1rem' }}><h3>Tagihan Member</h3>
    <p>Pendaftaran member dan cetak kartu: <b>{rp(fee)}</b></p>
    {list.length ? <table><tbody>{list.map(i => <tr key={i.id}>
      <td><b>{i.invoice_number}</b><br /><small>{componentLabel(i)}</small></td><td>{rp(i.total)}</td>
      <td><Badge cls={i.status === 'lunas' ? '' : 'gold'}>{i.status}</Badge></td></tr>)}</tbody></table>
      : <p className="empty">Belum ada tagihan.</p>}</div>);
}
export function crudPages(me: Row): Record<string, React.ReactNode> {
  const can = (...r: string[]) => r.includes(me.role);
  return {
    member: <CrudPage title="Member" sub="Calon jemaah peserta pembinaan" endpoint="/members"
      canCreate={can('super_admin', 'wali_kelas')} canEdit={can('super_admin', 'wali_kelas')} canDelete={can('super_admin')}
      options={optRombongan} toolbar={<MemberTools me={me} />} sort={prSort}
      filters={[{ name: 'priority_level', label: 'Prioritas', options: [
        ...Object.entries(PRIORITY).map(([value, label]) => ({ value, label })),
        { value: '0', label: 'Belum Screening' }] }]}
      columns={[
        { label: 'No. Peserta', render: m => <b>{m.member_number}</b> }, { label: 'Nama', name: 'name' },
        { label: 'Tanggal Lahir', render: m => tglLahir(m.birth_date) },
        { label: 'Kecamatan', name: 'kecamatan' },
        { label: 'Rombongan', render: m => m.rombongan?.name || 'Belum berombongan' },
        { label: 'Prioritas Pelayanan', render: m => <PriorityBadge level={m.priority_level || null} /> },
        { label: 'Siklus Skrining', render: m => <><CycleBadge cycle={m.screening_cycle} />
          {m.screening_cycle?.next_due_at ? <><br /><small>ulang {tgl(m.screening_cycle.next_due_at)}</small></> : null}</> },
        { label: 'Risiko', render: m => <Badge cls={m.risk_level === 'tinggi' ? 'red' : m.risk_level === 'sedang' ? 'gold' : ''}>{RISK[m.risk_level] || m.risk_level}</Badge> },
        { label: 'Kartu', render: m => <Badge cls={m.card_status === 'sudah' ? '' : m.card_status === 'perlu_cetak_ulang' ? 'red' : 'gray'}>{CARD[m.card_status] || m.card_status}</Badge> },
      ]}
      fields={[
        { name: 'name', label: 'Nama lengkap', required: true },
        { name: 'birth_date', label: 'Tanggal lahir', type: 'date', max: new Date().toISOString().slice(0, 10) },
        { name: 'portion_number', label: 'Nomor porsi' },
        { name: 'whatsapp', label: 'WhatsApp' }, { name: 'email', label: 'Email', type: 'email' },
        { name: 'kecamatan', label: 'Kecamatan' }, { name: 'kbihu', label: 'KBIHU' },
        { name: 'risk_level', label: 'Tingkat risiko', type: 'select', options: selOpts(RISK) },
        { name: 'estimated_departure_year', label: 'Estimasi tahun berangkat', type: 'number' },
        { name: 'rombongan_id', label: 'Rombongan', type: 'select' },
        { name: 'card_status', label: 'Status kartu', type: 'select', options: selOpts(CARD) },
        { name: 'status', label: 'Status member', type: 'select', options: selOpts({ aktif: 'Aktif', nonaktif: 'Nonaktif' }) },
        { name: 'old_group', label: 'Kelompok Lama' }, { name: 'blood_type', label: 'Golongan Darah' },
        { name: 'emergency_contact', label: 'Kontak Darurat' },
        { name: 'notes', label: 'Catatan', type: 'textarea' },
      ]}
      detail={m => (<div><IcCard m={m} />
        <table style={{ marginTop: '1rem' }}><tbody>
          <tr><td>Tanggal lahir</td><td>{tglLahir(m.birth_date)}</td></tr>
          <tr><td>Nomor porsi</td><td>{m.portion_number || '—'}</td></tr>
          <tr><td>WhatsApp</td><td>{m.whatsapp || '—'}</td></tr>
          <tr><td>Kecamatan / KBIHU</td><td>{m.kecamatan || '—'} / {m.kbihu || '—'}</td></tr>
          <tr><td>Prioritas pelayanan</td><td><PriorityBadge level={m.priority_level || null} /></td></tr>
          <tr><td>Siklus skrining</td><td><CycleBadge cycle={m.screening_cycle} />
            {m.screening_cycle?.next_due_at ? <> · skrining ulang {tgl(m.screening_cycle.next_due_at)}</> : null}</td></tr>
          <tr><td>Risiko</td><td>{RISK[m.risk_level] || m.risk_level}</td></tr>
          <tr><td>Estimasi berangkat</td><td>{m.estimated_departure_year || '—'}</td></tr>
          <tr><td>Status kartu</td><td>{CARD[m.card_status] || m.card_status}</td></tr>
          <tr><td>Kelompok Lama</td><td>{m.old_group || '—'}</td></tr>
          <tr><td>Golongan Darah</td><td>{m.blood_type || '—'}</td></tr>
          <tr><td>Kontak Darurat</td><td>{m.emergency_contact || '—'}</td></tr>
          <tr><td>Catatan</td><td>{m.notes || '—'}</td></tr>
        </tbody></table>
        <p style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {can('super_admin','wali_kelas') && <label className="btn" style={{ margin: 0 }}>Unggah Foto
            <input type="file" accept="image/*" hidden onChange={async e => {
              const file = e.target.files?.[0]; if (!file) return;
              const fd = new FormData(); fd.append('photo', file);
              const token = localStorage.getItem('ic_token') || '';
              const r = await fetch('https://app.istithoahcenter.my.id/api/v1/members/' + m.id + '/photo',
                { method: 'POST', headers: { Accept: 'application/json', Authorization: 'Bearer ' + token }, body: fd });
              alert(r.ok ? 'Foto tersimpan. Kartu tercetak ditandai Perlu Cetak Ulang.' : 'Foto gagal diunggah.');
            }} /></label>}
          <button className="btn" onClick={() => window.print()}>Cetak Kartu</button></p>
        <IcCardBack m={m} />
        <div style={{ marginTop: '1rem' }}><h3>Rekam Pembinaan — Skala Prioritas 4 Pilar</h3>
          {m.service_priority ? <>
            <p>Prioritas pelayanan: <PriorityBadge level={m.priority_level} />
              {' '}· skrining {tgl(m.service_priority.assessed_at)} · skor keseluruhan {m.service_priority.overall_score}</p>
            <table><thead><tr><th>Pilar</th><th>Skor</th><th>Prioritas Pilar</th></tr></thead><tbody>
              {Object.keys(PILLARS).map(k => <tr key={k}><td>{PILLARS[k]}</td>
                <td>{m.service_priority.per_pillar?.[k]?.score ?? '—'}</td>
                <td><PriorityBadge level={m.service_priority.per_pillar?.[k]?.level} /></td></tr>)}
            </tbody></table>
            <p className="empty">Dasar urutan pelayanan dan pendampingan; bukan penetapan istitha'ah resmi.</p>
          </> : <p className="empty">Belum ada hasil kuesioner skrining — prioritas ditentukan setelah asesmen awal.</p>}
          <h4>Siklus Skrining</h4>
          <ScreeningCycleInfo cycle={m.screening_cycle} />
          <ScreeningComparison cycle={m.screening_cycle} />
        </div>
        {can('super_admin','wali_kelas') && <MemberTagihan memberId={m.id} />}</div>)} />,
    rombongan: <CrudPage title="Rombongan" sub="Kelompok belajar dengan wali kelas" endpoint="/rombongan"
      canCreate canEdit canDelete={can('super_admin')}
      columns={[{ label: 'Nama', name: 'name' }, { label: 'Kode', name: 'code' }, { label: 'Wali Kelas', name: 'wali_kelas' },
        { label: 'Kecamatan', name: 'kecamatan' }, { label: 'KBIHU', name: 'kbihu' },
        { label: 'Peserta', render: r => `${r.members?.length ?? 0}${r.capacity ? ' / ' + r.capacity : ''}` },
        { label: 'Status', render: r => <Badge>{r.status}</Badge> }]}
      fields={[{ name: 'name', label: 'Nama rombongan', required: true }, { name: 'code', label: 'Kode' },
        { name: 'wali_kelas', label: 'Wali kelas' }, { name: 'kecamatan', label: 'Kecamatan' }, { name: 'kbihu', label: 'KBIHU' },
        { name: 'estimated_departure_year', label: 'Estimasi tahun berangkat', type: 'number' },
        { name: 'capacity', label: 'Kapasitas', type: 'number', min: 1 }, { name: 'schedule', label: 'Hari & jam' },
        { name: 'location', label: 'Lokasi' },
        { name: 'status', label: 'Status', type: 'select', options: selOpts({ aktif: 'Aktif', nonaktif: 'Nonaktif' }) }]} />,
    kelas: <CrudPage title="Kelas" sub="Kelas paket empat pilar & kelas intensif — wali kelas/pendamping wajib ditentukan" endpoint="/classes"
      canCreate canEdit canDelete={can('super_admin')} options={optKelas}
      autofill={{ source: 'rombongan_id', target: 'mentor' }}
      extra={<div style={{ marginBottom: '1rem' }}>{pillarCards('Kelas ')}{kurikulumKelas}</div>}
      columns={[{ label: 'Nama', name: 'name' },
        { label: 'Jenis', render: c => <Badge cls={c.type === 'intensif' ? 'gold' : ''}>{c.type === 'intensif' ? 'Intensif' : 'Paket'}</Badge> },
        { label: 'Pilar', render: c => PILLARS[c.pillar] || c.focus || '—' },
        { label: 'Wali Kelas/Pendamping', render: c => c.mentor ? c.mentor : <Badge cls="gold">Belum ditentukan</Badge> },
        { label: 'Peserta', render: c => c.members?.length ?? 0 }, { label: 'Jadwal', name: 'schedule' }, { label: 'Lokasi', name: 'location' }]}
      fields={[{ name: 'mentor', label: 'Wali Kelas / Pendamping (wajib ditentukan)', type: 'datalist', required: true, prominent: true,
          placeholder: 'Pilih akun Wali Kelas / nama terpakai, atau ketik nama baru' },
        { name: 'name', label: 'Nama kelas', required: true },
        { name: 'type', label: 'Jenis', type: 'select', options: selOpts({ paket: 'Kelas Paket', intensif: 'Kelas Intensif' }) },
        { name: 'pillar', label: 'Paket pilar', type: 'select', options: selOpts(PILLARS) },
        { name: 'focus', label: 'Fokus intensif (mis. hipertensi)' },
        { name: 'rombongan_id', label: 'Rombongan (wali terisi otomatis dari rombongan)', type: 'select' },
        { name: 'capacity', label: 'Kapasitas', type: 'number', min: 1 }, { name: 'schedule', label: 'Hari & jam' },
        { name: 'location', label: 'Lokasi' },
        { name: 'status', label: 'Status', type: 'select', options: selOpts({ aktif: 'Aktif', nonaktif: 'Nonaktif' }) }]} />,
    jadwal: <CrudPage title="Jadwal Pertemuan" sub="Kurikulum 10 agenda: assessment, 7 pertemuan kelas, simulasi terpadu, evaluasi akhir (4–8 minggu)" endpoint="/sessions"
      canCreate canEdit canDelete={can('super_admin')}
      options={async () => ({ class_id: rows(await api('/classes')).map(c => ({ value: c.id, label: c.name })) })}
      columns={[{ label: 'Ke', name: 'sequence' }, { label: 'Pertemuan', name: 'title' },
        { label: 'Pilar', render: s => PILLARS[s.pillar] || s.pillar || '—' }, { label: 'Pengisi', name: 'instructor' },
        { label: 'Waktu', render: s => tglJam(s.starts_at) }, { label: 'Lokasi', name: 'location' },
        { label: 'Status', render: s => <Badge>{s.status}</Badge> }]}
      fields={[{ name: 'class_id', label: 'Kelas', type: 'select', required: true },
        { name: 'sequence', label: 'Pertemuan ke-', type: 'number', min: 1 },
        { name: 'pillar', label: 'Paket pilar', type: 'select', options: selOpts(PILLARS) },
        { name: 'title', label: 'Judul pertemuan', required: true }, { name: 'instructor', label: 'Pengisi' },
        { name: 'starts_at', label: 'Mulai', type: 'datetime-local' }, { name: 'location', label: 'Lokasi' },
        { name: 'status', label: 'Status', type: 'select', options: selOpts({ terjadwal: 'Terjadwal', selesai: 'Selesai', batal: 'Batal' }) }]} />,
    rapor: <CrudPage title="Rapor Kesiapan" sub="Nilai 0–100 per pilar; bersifat edukatif, penetapan istitha'ah resmi kewenangan pemerintah"
      endpoint="/report-cards" canCreate canEdit canDelete={can('super_admin')} options={optMembers}
      columns={[{ label: 'Member', render: r => r.member?.name || r.member_id }, { label: 'Periode', name: 'period' },
        { label: "WAL 'AAFIYAH", name: 'score_wal_aafiyah' }, { label: 'BILBAROKAH', name: 'score_bilbarokah' },
        { label: 'FII AMANILLAH', name: 'score_fii_amanillah' }, { label: 'AL MABRUR', name: 'score_al_mabrur' },
        { label: 'Rekomendasi', name: 'recommendation' }]}
      fields={[{ name: 'member_id', label: 'Member', type: 'select', required: true },
        { name: 'period', label: 'Periode (mis. 2027-S1)', required: true },
        { name: 'assessed_at', label: 'Tanggal penilaian', type: 'date' },
        { name: 'score_wal_aafiyah', label: "WAL 'AAFIYAH (0–100)", type: 'number', min: 0, max: 100 },
        ...(can('super_admin', 'wali_kelas') ? [
          { name: 'score_bilbarokah', label: 'BILBAROKAH (0–100)', type: 'number', min: 0, max: 100 },
          { name: 'score_fii_amanillah', label: 'FII AMANILLAH (0–100)', type: 'number', min: 0, max: 100 },
          { name: 'score_al_mabrur', label: 'AL MABRUR (0–100)', type: 'number', min: 0, max: 100 }] : []),
        { name: 'recommendation', label: 'Rekomendasi', type: 'select', options: selOpts({ reguler: 'Reguler', remedial: 'Remedial', intensif: 'Intensif', rujukan: 'Rujukan' }) },
        { name: 'assessor', label: 'Penilai' }, { name: 'notes', label: 'Catatan pendamping', type: 'textarea' }]} />,
    antrean: <CrudPage title="Antrean & Janji Layanan" sub="Terurut skala prioritas pelayanan dari kuesioner skrining (Prioritas 1 dulu)" endpoint="/queue"
      sort={(a, b) => prSort(a.member || {}, b.member || {})}
      canCreate={can('super_admin', 'tenaga_kesehatan')} canEdit canDelete={can('super_admin')}
      options={() => mergeOpts(optMembers, optPartners)}
      columns={[{ label: 'No.', name: 'queue_number' }, { label: 'Member', render: q => q.member?.name || q.member_id },
        { label: 'Prioritas', render: q => <PriorityBadge level={q.member?.priority_level || null} /> },
        { label: 'Layanan', name: 'service_type' }, { label: 'Tanggal', render: q => tgl(q.scheduled_date) },
        { label: 'Sesi', name: 'session_time' }, { label: 'Lokasi', render: q => q.partner?.name || q.location || '—' },
        { label: 'Status', render: q => <Badge cls={q.status === 'selesai' ? '' : q.status === 'batal' ? 'red' : 'gold'}>{q.status}</Badge> }]}
      fields={[{ name: 'member_id', label: 'Member', type: 'select', required: true },
        { name: 'service_type', label: 'Jenis layanan', type: 'select', required: true, options: selOpts({
          ckg: 'Cek Kesehatan Gratis (CKG)', konsultasi_kesehatan: 'Konsultasi Kesehatan', bpjs: 'Aktivasi/Verifikasi BPJS',
          gizi: 'Konsultasi Gizi', psikologi: 'Konsultasi Psikologi', lainnya: 'Lainnya' }) },
        { name: 'partner_id', label: 'Mitra fasyankes', type: 'select' },
        { name: 'scheduled_date', label: 'Tanggal', type: 'date', required: true },
        { name: 'session_time', label: 'Jam/sesi' }, { name: 'location', label: 'Lokasi' },
        { name: 'status', label: 'Status', type: 'select', options: selOpts({ terdaftar: 'Terdaftar', dipanggil: 'Dipanggil', dilayani: 'Dilayani', selesai: 'Selesai', batal: 'Batal', tidak_hadir: 'Tidak Hadir' }) }]} />,
    rujukan: <CrudPage title="Rujukan Berjenjang" sub="Praktek dokter → klinik → RS pusat rujukan" endpoint="/referrals"
      canCreate={can('super_admin', 'tenaga_kesehatan')} canEdit canDelete={can('super_admin')}
      options={() => mergeOpts(optMembers, optPartners)}
      columns={[{ label: 'Member', render: r => r.member?.name || r.member_id },
        { label: 'Tujuan', render: r => r.partner?.name || r.partner_id },
        { label: 'Kategori', name: 'reason_category' }, { label: 'Tgl Rujuk', render: r => tgl(r.referred_at) },
        { label: 'Jadwal', render: r => tglJam(r.scheduled_at) },
        { label: 'Status', render: r => <Badge cls={r.status === 'selesai' ? '' : r.status === 'batal' ? 'red' : 'gold'}>{r.status}</Badge> }]}
      fields={[{ name: 'member_id', label: 'Member', type: 'select', required: true },
        { name: 'partner_id', label: 'Mitra tujuan', type: 'select', required: true },
        { name: 'origin', label: 'Asal rujukan' }, { name: 'reason_category', label: 'Kategori alasan (tanpa diagnosis rinci)' },
        { name: 'referred_at', label: 'Tanggal rujuk', type: 'date' },
        { name: 'scheduled_at', label: 'Jadwal kunjungan', type: 'datetime-local' },
        { name: 'status', label: 'Status', type: 'select', options: selOpts({ dibuat: 'Dibuat', terjadwal: 'Terjadwal', selesai: 'Selesai', tindak_lanjut: 'Tindak Lanjut', batal: 'Batal' }) },
        { name: 'result', label: 'Hasil/tindak lanjut', type: 'textarea' }, { name: 'pic', label: 'PIC' }]} />,
    mitra: <CrudPage title="Mitra Fasyankes" sub="Tiga tingkat: RS pusat rujukan, klinik, praktek dokter mandiri" endpoint="/partners"
      canCreate={can('super_admin')} canEdit={can('super_admin')} canDelete={can('super_admin')}
      columns={[{ label: 'Nama', name: 'name' }, { label: 'Tingkat', render: p => <Badge>{TIER[p.tier] || p.tier}</Badge> },
        { label: 'Kecamatan', name: 'kecamatan' }, { label: 'PIC', name: 'pic' }, { label: 'Telepon/WA', name: 'phone' },
        { label: 'Kerja Sama', render: p => <Badge cls={p.cooperation_status === 'aktif' ? '' : 'gold'}>{p.cooperation_status}</Badge> }]}
      fields={[{ name: 'name', label: 'Nama mitra', required: true },
        { name: 'tier', label: 'Tingkat', type: 'select', required: true, options: selOpts(TIER) },
        { name: 'address', label: 'Alamat' }, { name: 'kecamatan', label: 'Kecamatan' },
        { name: 'pic', label: 'PIC' }, { name: 'phone', label: 'Telepon/WhatsApp' },
        { name: 'services', label: 'Layanan/poli', type: 'textarea' }, { name: 'service_hours', label: 'Jam layanan' },
        { name: 'cooperation_status', label: 'Status kerja sama', type: 'select', options: selOpts({ calon: 'Calon Mitra', pembahasan: 'Dalam Pembahasan', aktif: 'Aktif', nonaktif: 'Nonaktif' }) },
        { name: 'notes', label: 'Catatan', type: 'textarea' }]} />,
  };
}

export function Absensi() {
  const [sessions, setSessions] = useState<Row[]>([]); const [list, setList] = useState<Row[]>([]);
  const [msg, setMsg] = useState(''); const [err, setErr] = useState('');
  const draw = () => api('/attendance').then(d => setList(rows(d))).catch(e => setErr(e.message));
  useEffect(() => { api('/sessions').then(d => setSessions(rows(d))).catch(e => setErr(e.message)); draw(); }, []);
  return (<div><Head title="Absensi" sub="Scan QR IC Card atau input nomor peserta manual" />
    {err && <div className="error-box">{err}</div>}
    <div className="card"><form onSubmit={async e => {
      e.preventDefault(); const f = new FormData(e.currentTarget);
      try {
        const d = await api('/attendance/qr', { method: 'POST', body: { session_id: Number(f.get('session_id')), member_number: f.get('member_number'), status: f.get('status') } });
        setMsg(`Tercatat: ${d.data.member?.name} — ${d.data.status}.`); (e.target as HTMLFormElement).reset(); draw();
      } catch (er: any) { setMsg(er.message); }
    }}><div className="form-grid">
      <div><label>Pertemuan</label><select name="session_id" required>
        {sessions.map(s => <option key={s.id} value={s.id}>{s.title} · {tglJam(s.starts_at)}</option>)}</select></div>
      <div><label>Nomor peserta (isi QR)</label><input name="member_number" placeholder="IC-2027-0001" required /></div>
      <div><label>Status</label><select name="status">
        {Object.entries({ hadir: 'Hadir', izin: 'Izin', sakit: 'Sakit', tidak_hadir: 'Tidak Hadir' })
          .map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div></div>
      <p><button className="btn primary">Catat Kehadiran</button></p>
      {msg && <div className="ok-box">{msg}</div>}</form></div>
    <div className="card"><h3>Kehadiran Terakhir</h3><div className="table-wrap">
      {list.length ? <table><thead><tr><th>Member</th><th>Pertemuan</th><th>Status</th><th>Waktu</th></tr></thead>
        <tbody>{list.map(a => <tr key={a.id}><td>{a.member?.member_number} · {a.member?.name}</td>
          <td>{a.session?.title}</td><td><Badge>{a.status}</Badge></td><td>{tglJam(a.checked_in_at)}</td></tr>)}</tbody></table>
        : <p className="empty">Belum ada absensi.</p>}</div></div></div>);
}

export function Keuangan() {
  const [tab, setTab] = useState('tagihan');
  return (<div><Head title="Keuangan" sub="Tagihan member, QRIS Sumopod, dan transaksi" />
    <div className="tabs">{[['tagihan', 'Tagihan'], ['transaksi', 'Transaksi'], ['zakat', 'Infaq, Sedekah & Zakat']].map(([k, l]) =>
      <button key={k} className={tab === k ? 'active' : ''} onClick={() => setTab(k)}>{l}</button>)}</div>
    {tab === 'tagihan' ? <Tagihan /> : tab === 'zakat' ? <ZakatKeuangan /> : <Transaksi />}</div>);
}
function Tagihan() {
  const [invoices, setInvoices] = useState<Row[]>([]); const [members, setMembers] = useState<Row[]>([]);
  const [add, setAdd] = useState(false); const [err, setErr] = useState('');
  const load = () => Promise.all([api('/invoices'), api('/members')])
    .then(([i, m]) => { setInvoices(rows(i)); setMembers(rows(m)); }).catch(e => setErr(e.message));
  useEffect(() => { load(); }, []);
  const qris = async (id: number) => {
    try { const d = await api(`/invoices/${id}/pay-qris`, { method: 'POST' });
      if (d.data.payment_link_url) window.open(d.data.payment_link_url, '_blank');
      else alert('Tautan pembayaran belum tersedia. Periksa Pengaturan — Sumopod Payment.');
    } catch (e: any) { alert(e.message); }
  };
  return (<div>{err && <div className="error-box">{err}</div>}
    <Stats items={[[rp(invoices.reduce((a, i) => a + +i.total, 0)), 'Total Tagihan'],
      [rp(invoices.filter(i => i.status === 'lunas').reduce((a, i) => a + +i.total, 0)), 'Lunas'],
      [rp(invoices.filter(i => i.status !== 'lunas').reduce((a, i) => a + +i.total, 0)), 'Belum Dibayar']]} />
    <p style={{ marginTop: '1rem' }}><button className="btn primary" onClick={() => setAdd(true)}>+ Buat Tagihan</button></p>
    <div className="card"><div className="table-wrap">{invoices.length ? (
      <table><thead><tr><th>Invoice</th><th>Member</th><th>Komponen</th><th>Total</th><th>Jatuh Tempo</th><th>Status</th><th /></tr></thead>
        <tbody>{invoices.map(i => <tr key={i.id}><td><b>{i.invoice_number}</b></td><td>{i.member?.name || i.member_id}</td>
          <td>{componentLabel(i) || '—'}</td><td>{rp(i.total)}</td><td>{tgl(i.due_date)}</td>
          <td><Badge cls={i.status === 'lunas' ? '' : 'gold'}>{i.status}</Badge></td>
          <td style={{ whiteSpace: 'nowrap' }}>{i.status !== 'lunas' && <>
            <button className="btn small gold" onClick={() => qris(i.id)}>Bayar via QRIS</button>{' '}
            <button className="btn small" onClick={async () => {
              if (!confirm('Tandai tagihan ini lunas manual?')) return;
              try { await api(`/invoices/${i.id}`, { method: 'PUT', body: { status: 'lunas' } }); load(); }
              catch (e: any) { alert(e.message); }
            }}>Tandai Lunas</button></>}</td></tr>)}</tbody></table>
    ) : <p className="empty">Belum ada tagihan.</p>}</div></div>
    <p style={{ color: 'var(--muted)' }}>Tarif resmi: pendaftaran member dan cetak kartu {rp(25000)} (tagihan otomatis saat member baru / cetak kartu pertama,
      dapat diubah di Pengaturan — Tarif); IC Card perpanjangan {rp(15000)};
      registration fee {rp(10000)} dan referral fee 1,5% dibayar RS PMC kepada Cahaya Cita Foundation.</p>
    {add && <div className="modal-back" onClick={e => e.target === e.currentTarget && setAdd(false)}>
      <div className="modal"><h3>Buat Tagihan</h3>
        <form onSubmit={async e => {
          e.preventDefault(); const f = new FormData(e.currentTarget);
          try {
            await api('/invoices', { method: 'POST', body: { member_id: Number(f.get('member_id')), total: Number(f.get('total')),
              due_date: f.get('due_date') || null, notes: f.get('notes') || null,
              components: [{ type: f.get('komponen'), amount: Number(f.get('total')) }] } });
            setAdd(false); load();
          } catch (er: any) { alert(er.message); }
        }}><div className="form-grid">
          <div><label>Member</label><select name="member_id" required>
            {members.map(m => <option key={m.id} value={m.id}>{m.member_number} · {m.name}</option>)}</select></div>
          <div><label>Komponen</label><select name="komponen" defaultValue="pendaftaran_cetak_kartu"
            onChange={e => { const t = (e.target.form!.elements.namedItem('total') as HTMLInputElement);
              t.value = String({ pendaftaran_cetak_kartu: 25000, ic_card_perpanjangan: 15000 }[e.target.value] ?? ''); }}>
            <option value="pendaftaran_cetak_kartu">Pendaftaran Member dan Cetak Kartu — {rp(25000)}</option>
            <option value="ic_card_perpanjangan">IC Card perpanjangan — {rp(15000)}</option>
            <option value="lainnya">Lainnya</option></select></div>
          <div><label>Total (Rp)</label><input name="total" type="number" min="0" defaultValue="25000" required /></div>
          <div><label>Jatuh tempo</label><input name="due_date" type="date" /></div>
          <div><label>Catatan</label><input name="notes" /></div></div>
          <div className="modal-actions"><button type="button" className="btn" onClick={() => setAdd(false)}>Batal</button>
            <button className="btn primary">Simpan</button></div></form></div></div>}
  </div>);
}
function Transaksi() {
  const [trx, setTrx] = useState<Row[]>([]); const [add, setAdd] = useState(false);
  const load = () => api('/transactions').then(d => setTrx(rows(d))).catch(e => alert(e.message));
  useEffect(() => { load(); }, []);
  return (<div>
    <p><button className="btn primary" onClick={() => setAdd(true)}>+ Catat Transaksi</button></p>
    <div className="card"><div className="table-wrap">{trx.length ? (
      <table><thead><tr><th>Tanggal</th><th>Jenis</th><th>Member</th><th>Keterangan</th><th>Jumlah</th></tr></thead>
        <tbody>{trx.map(t => <tr key={t.id}><td>{tgl(t.occurred_at || t.created_at)}</td><td><Badge cls={ZAKAT_TYPES[t.type] ? 'gold' : ''}>{ZAKAT_TYPES[t.type] || t.type}</Badge></td>
          <td>{t.member?.name || '—'}</td><td>{t.description || ''}</td>
          <td>{t.direction === 'keluar' ? '−' : '+'} {rp(t.amount)}</td></tr>)}</tbody></table>
    ) : <p className="empty">Belum ada transaksi.</p>}</div></div>
    {add && <div className="modal-back" onClick={e => e.target === e.currentTarget && setAdd(false)}>
      <div className="modal"><h3>Catat Transaksi</h3>
        <form onSubmit={async e => {
          e.preventDefault(); const f = new FormData(e.currentTarget);
          try {
            await api('/transactions', { method: 'POST', body: { type: f.get('type'), amount: Number(f.get('amount')),
              direction: f.get('direction'), occurred_at: f.get('occurred_at') || null, description: f.get('description') || null } });
            setAdd(false); load();
          } catch (er: any) { alert(er.message); }
        }}><div className="form-grid">
          <div><label>Jenis</label><select name="type">
            {Object.entries({ paket_kelas: 'Paket Kelas', ic_card: 'IC Card', registration_fee: 'Registration Fee (dari RS PMC)',
              referral_fee: 'Referral Fee (dari RS PMC)', ...ZAKAT_TYPES, subsidi: 'Subsidi', lainnya: 'Lainnya' })
              .map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
          <div><label>Jumlah (Rp)</label><input name="amount" type="number" required /></div>
          <div><label>Arah</label><select name="direction"><option value="masuk">Masuk</option><option value="keluar">Keluar</option></select></div>
          <div><label>Tanggal</label><input name="occurred_at" type="date" /></div>
          <div><label>Keterangan</label><input name="description" /></div></div>
          <div className="modal-actions"><button type="button" className="btn" onClick={() => setAdd(false)}>Batal</button>
            <button className="btn primary">Simpan</button></div></form></div></div>}
  </div>);
}

export function Pengingat() {
  const [sessions, setSessions] = useState<Row[]>([]); const [members, setMembers] = useState<Row[]>([]);
  const [err, setErr] = useState('');
  useEffect(() => { Promise.all([api('/sessions'), api('/members')])
    .then(([s, m]) => { setSessions(rows(s)); setMembers(rows(m)); }).catch(e => setErr(e.message)); }, []);
  const upcoming = sessions.filter(s => new Date(s.starts_at) >= new Date()).slice(0, 5);
  const cycleOrder = ['terlambat', 'jatuh_tempo', 'belum_asesmen_awal'];
  const skriningDue = members.filter(m => cycleOrder.includes(m.screening_cycle?.status || 'belum_asesmen_awal'))
    .sort((a, b) => cycleOrder.indexOf(a.screening_cycle?.status || 'belum_asesmen_awal')
      - cycleOrder.indexOf(b.screening_cycle?.status || 'belum_asesmen_awal')
      || String(a.screening_cycle?.next_due_at || '').localeCompare(String(b.screening_cycle?.next_due_at || '')));
  const waSkrining = (m: Row) => {
    const c = m.screening_cycle || {};
    const isi = c.status === 'belum_asesmen_awal' || !c.status
      ? 'mohon berkenan mengisi kuesioner asesmen awal kesiapan 4 pilar Istithoah Center'
      : `skrining ulang kesiapan 4 pilar Bapak/Ibu ${c.status === 'terlambat' ? 'sudah melewati jadwal' : 'akan jatuh tempo'} pada ${tgl(c.next_due_at)} (6 bulan sejak skrining terakhir); mohon berkenan mengisi kuesioner skrining ulang`;
    return `Assalamu'alaikum ${m.name}, ${isi}. Hasilnya menjadi dasar pendampingan kami, bukan penetapan istitha'ah resmi. Terima kasih. Salam Tangan Melesat.`;
  };
  const wa = (num: string, text: string) => `https://wa.me/${String(num).replace(/\D/g, '').replace(/^0/, '62')}?text=${encodeURIComponent(text)}`;
  return (<div><Head title="Pengingat WhatsApp" sub="Kirim pengingat lewat wa.me; OTP & notifikasi otomatis memakai Starsender" />
    {err && <div className="error-box">{err}</div>}
    <div className="card"><h3>Pengingat Skrining — Asesmen Awal & Skrining Ulang 6 Bulan</h3>
      {skriningDue.length ? skriningDue.map(m => (
        <p key={m.id}>{m.name} <CycleBadge cycle={m.screening_cycle} />
          {m.screening_cycle?.next_due_at ? <> · jadwal ulang {tgl(m.screening_cycle.next_due_at)}
            {m.screening_cycle.days_remaining < 0 ? ` (terlambat ${Math.abs(m.screening_cycle.days_remaining)} hari)`
              : ` (${m.screening_cycle.days_remaining} hari lagi)`}</> : null}{' '}
          {m.whatsapp ? <a className="btn small" target="_blank" rel="noopener"
            href={wa(m.whatsapp, waSkrining(m))}>Kirim WA</a>
            : <small>belum ada nomor WhatsApp</small>}</p>))
        : <p className="empty">Tidak ada member yang belum asesmen awal, jatuh tempo ≤30 hari, atau terlambat skrining ulang.</p>}
    </div>
    <div className="card">{upcoming.length ? upcoming.map(s => (
      <div key={s.id}><h3>{s.title} · {tglJam(s.starts_at)}</h3>
        {members.filter(m => m.whatsapp).slice(0, 20).map(m => (
          <p key={m.id}>{m.name}{' '}
            <a className="btn small" target="_blank" rel="noopener"
              href={wa(m.whatsapp, `Assalamu'alaikum ${m.name}, pengingat pertemuan Istithoah Center: ${s.title}, ${tglJam(s.starts_at)} di ${s.location || 'RS PMC'}. Salam Tangan Melesat.`)}>Kirim WA</a></p>))}
        {!members.some(m => m.whatsapp) && <p className="empty">Belum ada member dengan nomor WhatsApp.</p>}
      </div>)) : <p className="empty">Belum ada pertemuan mendatang.</p>}</div></div>);
}

export function HakAkses() {
  const [users, setUsers] = useState<Row[]>([]); const [members, setMembers] = useState<Row[]>([]);
  const [partners, setPartners] = useState<Row[]>([]); const [form, setForm] = useState<Row | null | undefined>(undefined);
  const [err, setErr] = useState('');
  const load = () => Promise.all([api('/admin/users'), api('/members'), api('/partners')])
    .then(([u, m, p]) => { setUsers(rows(u)); setMembers(rows(m)); setPartners(rows(p)); }).catch(e => setErr(e.message));
  useEffect(() => { load(); }, []);
  return (<div><Head title="Hak Akses" sub="Akun pengguna per peran — khusus Super Admin">
    <button className="btn primary" onClick={() => setForm(null)}>+ Buat Akun</button></Head>
    {err && <div className="error-box">{err}</div>}
    {Object.entries(ROLES).map(([role, label]) => {
      const list = users.filter(u => u.role === role);
      return (<div key={role} className="card"><h3>{label}{' '}
        <Badge cls="gray">{list.length} akun · {list.filter(u => u.is_active).length} aktif</Badge></h3>
        {list.length ? <div className="table-wrap"><table>
          <thead><tr><th>Nama</th><th>Email</th><th>WhatsApp</th><th>Status</th><th /></tr></thead>
          <tbody>{list.map(u => <tr key={u.id}><td>{u.name}{u.institution ? ' · ' + u.institution : ''}</td><td>{u.email}</td>
            <td>{u.whatsapp || '—'}</td><td><Badge cls={u.is_active ? '' : 'red'}>{u.is_active ? 'Aktif' : 'Nonaktif'}</Badge></td>
            <td style={{ whiteSpace: 'nowrap' }}><button className="btn small" onClick={() => setForm(u)}>Edit</button>{' '}
              <button className="btn small danger" onClick={async () => {
                if (!confirm('Hapus akun ini?')) return;
                try { await api(`/admin/users/${u.id}`, { method: 'DELETE' }); load(); } catch (e: any) { alert(e.message); }
              }}>Hapus</button></td></tr>)}</tbody></table></div>
          : <p className="empty">Belum ada akun.</p>}</div>);
    })}
    {form !== undefined && <div className="modal-back" onClick={e => e.target === e.currentTarget && setForm(undefined)}>
      <div className="modal"><h3>{form ? 'Edit Akun' : 'Buat Akun'}</h3>
        <form onSubmit={async e => {
          e.preventDefault(); const f = new FormData(e.currentTarget);
          const body: Row = { name: f.get('name'), email: f.get('email'), role: f.get('role'),
            whatsapp: f.get('whatsapp') || null, institution: f.get('institution') || null,
            member_id: f.get('member_id') ? Number(f.get('member_id')) : null,
            partner_id: f.get('partner_id') ? Number(f.get('partner_id')) : null,
            is_active: f.get('is_active') === '1' };
          if (f.get('password')) body.password = f.get('password');
          try {
            if (form) await api(`/admin/users/${form.id}`, { method: 'PUT', body });
            else await api('/admin/users', { method: 'POST', body });
            setForm(undefined); load();
          } catch (er: any) { alert(er.message); }
        }}><div className="form-grid">
          <div><label>Nama</label><input name="name" required defaultValue={form?.name || ''} /></div>
          <div><label>Email login</label><input name="email" type="email" required defaultValue={form?.email || ''} /></div>
          <div><label>{form ? 'Password baru (kosongkan bila tetap)' : 'Password awal'}</label>
            <input name="password" type="password" required={!form} minLength={8} autoComplete="new-password" /></div>
          <div><label>Peran</label><select name="role" defaultValue={form?.role || 'member'}>
            {Object.entries(ROLES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
          <div><label>WhatsApp</label><input name="whatsapp" defaultValue={form?.whatsapp || ''} /></div>
          <div><label>Instansi (Mitra Lintas Sektor)</label><input name="institution" defaultValue={form?.institution || ''} /></div>
          <div><label>Terhubung ke member</label><select name="member_id" defaultValue={form?.member_id ?? ''}>
            <option value="">—</option>
            {members.map(m => <option key={m.id} value={m.id}>{m.member_number} · {m.name}</option>)}</select></div>
          <div><label>Terhubung ke mitra</label><select name="partner_id" defaultValue={form?.partner_id ?? ''}>
            <option value="">—</option>
            {partners.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
          <div><label>Status</label><select name="is_active" defaultValue={!form || form.is_active ? '1' : '0'}>
            <option value="1">Aktif</option><option value="0">Nonaktif</option></select></div></div>
          <div className="modal-actions"><button type="button" className="btn" onClick={() => setForm(undefined)}>Batal</button>
            <button className="btn primary">Simpan</button></div></form></div></div>}
  </div>);
}

const SETTING_TABS: [string, string, [string, string, string?][]][] = [
  ['umum', 'Umum', [['nama_program', 'Nama program'], ['whatsapp_sekretariat', 'WhatsApp sekretariat'],
    ['email_sekretariat', 'Email sekretariat'], ['alamat_sekretariat', 'Alamat sekretariat']]],
  ['sso_google', 'SSO', [['client_id', 'Google Client ID (Web application)']]],
  ['starsender', 'Starsender Notif', [['api_key', 'Device API Key', 'password'], ['device', 'Nama device']]],
  ['email_smtp', 'Email SMTP', [['host', 'Host SMTP'], ['port', 'Port'], ['username', 'Username'],
    ['password', 'Password SMTP', 'password'], ['from_name', 'Nama pengirim'], ['from_email', 'Email pengirim']]],
  ['sumopod_payment', 'Sumopod Payment', [['mode', 'Mode (sandbox/live)'], ['api_key', 'API Key', 'password']]],
  ['zakat', 'Zakat & Infaq', [['gold_price_per_gram', 'Harga emas per gram (Rp)', 'number'],
    ['rice_price_per_kg', 'Harga beras per kg (Rp)', 'number'],
    ['fitrah_kg_per_jiwa', 'Zakat fitrah per jiwa (kg beras)', 'number']]],
  ['tarif', 'Tarif', [['registration_card_fee', 'Pendaftaran member dan cetak kartu (Rp)', 'number'],
    ['ic_card_new', 'IC Card baru (Rp)', 'number'], ['ic_card_renewal', 'IC Card perpanjangan (Rp)', 'number'],
    ['registration_fee', 'Registration fee (Rp)', 'number'], ['referral_fee_percent', 'Referral fee (%)', 'number']]],
];
export function Pengaturan() {
  const [settings, setSettings] = useState<any>(null); const [tab, setTab] = useState('umum');
  const [msg, setMsg] = useState(''); const [err, setErr] = useState('');
  useEffect(() => { api('/admin/settings').then(d => setSettings(d.data)).catch(e => setErr(e.message)); }, []);
  if (err) return <div className="error-box">{err}</div>;
  if (!settings) return <p className="empty">Memuat…</p>;
  const found = SETTING_TABS.find(t => t[0] === tab);
  return (<div><Head title="Pengaturan" sub="Khusus Super Admin; kunci rahasia tampil ter-mask" />
    <div className="tabs">{SETTING_TABS.map(([k, l]) =>
      <button key={k} className={tab === k ? 'active' : ''} onClick={() => { setTab(k); setMsg(''); }}>{l}</button>)}
      <button className={tab === 'audit' ? 'active' : ''} onClick={() => setTab('audit')}>Jejak Audit</button></div>
    {tab === 'audit' ? <Audit /> : found && (
      <div className="card"><h3>{found[1]}</h3>
        {tab === 'sso_google' && <p style={{ color: 'var(--muted)' }}>Authorized JavaScript origin untuk Google Cloud Console:{' '}
          <b>{typeof window !== 'undefined' ? location.origin : ''}</b> dan <b>https://app.istithoahcenter.my.id</b> (tanpa redirect URI, tanpa Client Secret).
          Status env: {settings.google_client_id_configured ? 'terkonfigurasi' : 'belum diisi'}.</p>}
        {tab === 'email_smtp' && <p style={{ color: 'var(--muted)' }}>Preset Sumopod: host smtp.sumopod.com, port 465, SSL/TLS.</p>}
        <form key={tab} onSubmit={async e => {
          e.preventDefault(); const f = new FormData(e.currentTarget); const value: Row = {};
          found[2].forEach(([name, , type]) => { let v: any = f.get(name); if (type === 'number') v = v === '' ? null : Number(v); value[name] = v; });
          try {
            const d = await api('/admin/settings', { method: 'PUT', body: { key: tab, value } });
            setSettings({ ...settings, [tab]: d.data[tab] }); setMsg('Pengaturan tersimpan.');
          } catch (er: any) { setMsg(er.message); }
        }}><div className="form-grid">
          {found[2].map(([name, lbl, type]) => (
            <div key={name}><label>{lbl}</label>
              <input name={name} type={type || 'text'} defaultValue={settings[tab]?.[name] ?? ''}
                autoComplete={type === 'password' ? 'off' : undefined}
                placeholder={type === 'password' ? 'Kosongkan bila tidak diubah' : undefined} /></div>))}
        </div>
          <p><button className="btn primary">Simpan {found[1]}</button></p>
          {msg && <div className="ok-box">{msg}</div>}</form></div>)}
  </div>);
}
function Audit() {
  const [items, setItems] = useState<Row[]>([]); const [total, setTotal] = useState(0);
  const more = async (offset: number) => {
    try { const d = (await api(`/admin/audit-logs?limit=10&offset=${offset}`)).data;
      setItems(prev => offset === 0 ? d.items : [...prev, ...d.items]); setTotal(d.total);
    } catch (e: any) { alert(e.message); }
  };
  useEffect(() => { more(0); /* eslint-disable-next-line */ }, []);
  return (<div className="card"><h3>Jejak Audit</h3>
    {items.length ? items.map((a, i) => <p key={i}>{tglJam(a.created_at)} · <b>{a.user?.name || '—'}</b>
      ({ROLES[a.role] || a.role || ''}) · {a.action}</p>) : <p className="empty">Belum ada jejak audit.</p>}
    <p><button className="btn" disabled={items.length >= total} onClick={() => more(items.length)}>
      Muat 10 Lagi (menampilkan {items.length} dari {total})</button></p></div>);
}

export function Profil({ me, onLogout, onMe }: { me: Row; onLogout: () => void; onMe: (m: Row) => void }) {
  const [msg, setMsg] = useState(''); const [pwMsg, setPwMsg] = useState('');
  return (<div><Head title="Profil" sub="Email login terkunci agar SSO Google tetap cocok" />
    <div className="card"><h3>Profil Saya</h3>
      <form onSubmit={async e => {
        e.preventDefault(); const f = new FormData(e.currentTarget);
        try {
          await api('/profile', { method: 'PUT', body: { name: f.get('name'), whatsapp: f.get('whatsapp') || null, ...(me.role === 'member' ? { birth_date: f.get('birth_date') || null } : {}) } });
          onMe({ ...me, name: f.get('name'), whatsapp: f.get('whatsapp'), ...(me.role === 'member' ? { birth_date: f.get('birth_date') || null } : {}) }); setMsg('Profil tersimpan.');
        } catch (er: any) { setMsg(er.message); }
      }}><div className="form-grid">
        <div><label>Nama</label><input name="name" defaultValue={me.name} required /></div>
        <div><label>Peran</label><input value={me.role_label} disabled /></div>
        <div><label>Email 🔒</label><input value={me.email} disabled /></div>
        <div><label>Nomor WhatsApp</label><input name="whatsapp" defaultValue={me.whatsapp || ''} /></div>
        {me.role === 'member' && <div><label>Tanggal lahir{umur(me.birth_date) !== null ? ` (${umur(me.birth_date)} tahun)` : ''}</label>
          <input name="birth_date" type="date" max={new Date().toISOString().slice(0, 10)} defaultValue={me.birth_date ? String(me.birth_date).slice(0, 10) : ''} /></div>}</div>
        <p><button className="btn primary">Simpan Kontak</button></p>
        {msg && <div className="ok-box">{msg}</div>}</form></div>
    <div className="card"><h3>Ganti Password</h3>
      <form onSubmit={async e => {
        e.preventDefault(); const f = new FormData(e.currentTarget);
        try {
          const d = await api('/profile/password', { method: 'PUT', body: {
            current_password: f.get('current_password'), password: f.get('password'),
            password_confirmation: f.get('password_confirmation') } });
          setPwMsg(d.message); (e.target as HTMLFormElement).reset();
        } catch (er: any) { setPwMsg(er.message); }
      }}><div className="form-grid">
        <div><label>Password saat ini</label><input name="current_password" type="password" required autoComplete="current-password" /></div>
        <div><label>Password baru (min. 8)</label><input name="password" type="password" required minLength={8} autoComplete="new-password" /></div>
        <div><label>Ulangi password baru</label><input name="password_confirmation" type="password" required autoComplete="new-password" /></div></div>
        <p><button className="btn primary">Ganti Password</button></p>
        {pwMsg && <div className="ok-box">{pwMsg}</div>}</form></div>
    <p><button className="btn logout" style={{ maxWidth: 220 }} onClick={onLogout}>Logout</button></p></div>);
}

/* ---------- Portal Member ---------- */
function useData(path: string) {
  const [d, setD] = useState<any>(null); const [err, setErr] = useState('');
  useEffect(() => { api(path).then(setD).catch(e => setErr(e.message)); }, [path]);
  return { d, err };
}
export function Beranda() {
  const { d, err } = useData('/portal/beranda');
  if (err) return <div className="error-box">{err}</div>;
  if (!d) return <p className="empty">Memuat…</p>;
  const m = d.data.member;
  return (<div><Head title={`Assalamu'alaikum, ${m.name}`}
    sub={`${m.member_number}${m.rombongan ? ' · ' + m.rombongan.name : ' · Belum berombongan'}`} />
    <Sholat strip />
    <Stats items={[[CARD[m.card_status] || m.card_status, 'Status IC Card'],
      [m.estimated_departure_year || '—', 'Estimasi Berangkat'], [d.data.tagihan_belum_lunas, 'Tagihan Belum Lunas']]} />
    {jadwalList(d.data.jadwal_terdekat || [])}
    <div className="card"><h3>Layanan Saya</h3>
      <p>Tanggal lahir: <b>{tglLahir(m.birth_date)}</b></p>
      <h4>Jadwal Skrining Saya</h4>
      <ScreeningCycleInfo cycle={d.data.screening_cycle} gentle />
      <ScreeningComparison cycle={d.data.screening_cycle} gentle />
      {d.data.screening_terakhir
        ? <div><h4>Screening Kesiapan Terakhir</h4><ScreeningResult s={d.data.screening_terakhir} gentle /></div>
        : <p className="empty">Asesmen awal kesiapan belum diisi — buka menu Kesiapan.</p>}
      <p className="empty">Antrean dan rujukan Anda tampil di sini setelah petugas mencatatnya.</p></div>
    <TagihanMember embedded /></div>);
}
export function JadwalMember() {
  const { d, err } = useData('/portal/jadwal');
  if (err) return <div className="error-box">{err}</div>;
  return <div><Head title="Jadwal Saya" />{d ? jadwalList(rows(d)) : <p className="empty">Memuat…</p>}</div>;
}
export function RaporMember() {
  const { d, err } = useData('/portal/rapor');
  if (err) return <div className="error-box">{err}</div>;
  const list = d ? rows(d) : [];
  return (<div><Head title="Rapor Kesiapan Saya" sub="Bersifat edukatif; penetapan istitha'ah resmi kewenangan pemerintah" />
    {list.length ? list.map(r => (
      <div key={r.id} className="card"><h3>Periode {r.period}</h3>
        <div className="pillar-grid">{([['score_wal_aafiyah', 'wal_aafiyah'], ['score_bilbarokah', 'bilbarokah'],
          ['score_fii_amanillah', 'fii_amanillah'], ['score_al_mabrur', 'al_mabrur']] as [string, string][])
          .map(([f, k]) => <div key={k} className="pillar" style={{ background: PILLAR_COLORS[k] }}>
            <b>{PILLARS[k].split(' — ')[0]}: {r[f] ?? '—'}</b><span>{PILLARS[k].split(' — ')[1]}</span></div>)}</div>
        <p>Rekomendasi: <b>{r.recommendation || '—'}</b>{r.notes ? ' · ' + r.notes : ''}</p></div>))
      : <div className="card"><p className="empty">Rapor belum diterbitkan.</p></div>}</div>);
}
export function KartuSaya() {
  const { d, err } = useData('/portal/kartu');
  if (err) return <div className="error-box">{err}</div>;
  if (!d) return <p className="empty">Memuat…</p>;
  const k = d.data;
  return (<div><Head title="Kartu Saya" />
    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(320px,1fr))', gap: '1rem', alignItems: 'start' }}>
      <div><h3>Sisi Depan</h3><IcCard m={k} /></div>
      <div><h3>Sisi Belakang</h3><IcCardBack m={k} /></div></div>
    <p>Status: <Badge>{CARD[k.card_status] || k.card_status}</Badge></p>
    <p>Tanggal lahir: <b>{tglLahir(k.birth_date)}</b></p>
    <p><button className="btn" onClick={() => window.print()}>Cetak Kartu</button></p></div>);
}
export function TagihanMember({ embedded = false }: { embedded?: boolean }) {
  const { d, err } = useData('/portal/tagihan');
  if (err) return <div className="error-box">{err}</div>;
  const list = d ? rows(d) : [];
  return (<div>{embedded ? <h3>Tagihan Saya</h3> : <Head title="Tagihan Saya" />}
    <div className="card"><div className="table-wrap">{list.length ? (
      <table><thead><tr><th>Invoice</th><th>Komponen</th><th>Total</th><th>Jatuh Tempo</th><th>Status</th><th /></tr></thead>
        <tbody>{list.map(i => <tr key={i.id}><td><b>{i.invoice_number}</b></td><td>{componentLabel(i) || '—'}</td><td>{rp(i.total)}</td>
          <td>{tgl(i.due_date)}</td><td><Badge cls={i.status === 'lunas' ? '' : 'gold'}>{i.status}</Badge></td>
          <td>{i.status !== 'lunas' && <button className="btn small gold" onClick={async () => {
            try { const x = await api(`/invoices/${i.id}/pay-qris`, { method: 'POST' });
              if (x.data.payment_link_url) location.href = x.data.payment_link_url;
              else alert('Pembayaran QRIS belum aktif. Hubungi sekretariat.');
            } catch (e: any) { alert(e.message); }
          }}>Bayar via QRIS</button>}</td></tr>)}</tbody></table>
    ) : <p className="empty">Belum ada tagihan.</p>}</div></div></div>);
}

export function ProfilMitra() {
  const { d, err } = useData('/mitra/profil');
  const [msg, setMsg] = useState('');
  if (err) return <div className="error-box">{err}</div>;
  if (!d) return <p className="empty">Memuat…</p>;
  const p = d.data;
  return (<div><Head title="Profil Mitra" sub={TIER[p.tier] || p.tier} />
    <Sholat strip />
    <div className="card"><h3>{p.name}</h3>
      <p>{p.address || ''}{p.kecamatan ? ' · ' + p.kecamatan : ''}</p>
      <form onSubmit={async e => {
        e.preventDefault(); const f = new FormData(e.currentTarget);
        try { await api('/mitra/profil', { method: 'PUT', body: { pic: f.get('pic'), phone: f.get('phone'), service_hours: f.get('service_hours'), services: f.get('services') } });
          setMsg('Profil mitra tersimpan.'); } catch (er: any) { setMsg(er.message); }
      }}><div className="form-grid">
        <div><label>PIC</label><input name="pic" defaultValue={p.pic || ''} /></div>
        <div><label>Telepon/WhatsApp</label><input name="phone" defaultValue={p.phone || ''} /></div>
        <div><label>Jam layanan</label><input name="service_hours" defaultValue={p.service_hours || ''} /></div>
        <div><label>Layanan/poli</label><input name="services" defaultValue={p.services || ''} /></div></div>
        <p><button className="btn primary">Simpan Profil Mitra</button></p>
        {msg && <div className="ok-box">{msg}</div>}</form></div></div>);
}

export function Laporan({ me }: { me: Row }) {
  const [x, setX] = useState<any>(null); const [err, setErr] = useState('');
  useEffect(() => { api('/dashboard/summary').then(d => setX(d.data)).catch(e => setErr(e.message)); }, []);
  if (err) return <div className="error-box">{err}</div>;
  if (!x) return <p className="empty">Memuat…</p>;
  const ekspor = () => {
    const lines = [['Laporan Program Istithoah Center'], ['Member', x.members], ['Rombongan', x.rombongan],
      ['Belum Berombongan', x.belum_berombongan], ['Rujukan Belum Selesai', x.rujukan_belum_selesai],
      ['Tagihan Lunas', x.tagihan?.lunas ?? 0], ['Tagihan Belum Dibayar', x.tagihan?.belum_dibayar ?? 0],
      ...[1,2,3,4].map(l => [PRIORITY[l], x.prioritas?.[l] ?? 0]),
      ['Belum Screening', x.prioritas?.belum_screening ?? 0],
      ...Object.keys(PILLARS).flatMap(k => [1,2,3,4].map(l =>
        [`Prioritas ${l} ${PILLARS[k].split(' — ')[0]}`, x.prioritas_per_pilar?.[k]?.[l] ?? 0]))];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.map(l => l.join(',')).join('\n')], { type: 'text/csv' }));
    a.download = 'laporan-istithoah-center.csv'; a.click(); URL.revokeObjectURL(a.href);
  };
  return (<div><Head title="Laporan" sub="Ringkasan agregat Istithoah Center">
    <button className="btn" onClick={ekspor}>Ekspor Laporan CSV</button></Head>
    <Stats items={[[x.members, 'Member'], [x.rombongan, 'Rombongan'], [x.belum_berombongan, 'Belum Berombongan'],
      [x.rujukan_belum_selesai, 'Rujukan Belum Selesai'], [rp(x.tagihan?.lunas), 'Tagihan Lunas'],
      [rp(x.tagihan?.belum_dibayar), 'Tagihan Belum Dibayar']]} />
    <div className="card" style={{ marginTop: '1rem' }}><h3>Skala Prioritas Pelayanan 4 Pilar</h3>
      <Stats items={[...[1,2,3,4].map(l => [x.prioritas?.[l] ?? 0, PRIORITY[l]] as [any, string]),
        [x.prioritas?.belum_screening ?? 0, 'Belum Screening']]} />
      <table><thead><tr><th>Pilar</th><th>P1 Segera</th><th>P2 Tinggi</th><th>P3 Sedang</th><th>P4 Rutin</th></tr></thead><tbody>
        {Object.keys(PILLARS).map(k => <tr key={k}><td>{PILLARS[k]}</td>
          {[1,2,3,4].map(l => <td key={l}>{x.prioritas_per_pilar?.[k]?.[l] ?? 0}</td>)}</tr>)}
      </tbody></table></div>
    <div className="card" style={{ marginTop: '1rem' }}><h3>Empat Pilar Pembinaan</h3>{pillarCards('Kelas ')}</div>
  </div>);
}
