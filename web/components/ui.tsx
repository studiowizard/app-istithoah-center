'use client';
import { useEffect, useState } from 'react';
import { Moon } from 'lucide-react';
import { api, rows, Row } from '../lib/api';

export const Badge = ({ children, cls = '' }: any) => <span className={`badge ${cls}`}>{children}</span>;
export const Head = ({ title, sub, children }: any) => (
  <div className="page-head"><div><h2>{title}</h2>{sub && <p>{sub}</p>}</div><div className="toolbar">{children}</div></div>
);
export const Stats = ({ items }: { items: [any, string][] }) => (
  <div className="grid stats">{items.map(([n, l], i) => (
    <div key={l} className={`stat ${i % 2 ? 'gold' : ''}`}><div className="num">{n}</div><div className="lbl">{l}</div></div>))}</div>
);
export function Sholat({ strip = false }: { strip?: boolean }) {
  const [d, setD] = useState<any>(null);
  useEffect(() => { api('/prayer-times?city=Cilacap').then(x => setD(x.data)).catch(() => {}); }, []);
  if (!d) return null;
  const names: [string, string][] = [['imsak', 'Imsak'], ['subuh', 'Subuh'], ['terbit', 'Terbit'], ['dzuhur', 'Dzuhur'], ['ashar', 'Ashar'], ['maghrib', 'Maghrib'], ['isya', 'Isya']];
  const now = new Date(), hm = now.getHours() * 60 + now.getMinutes();
  const next = names.find(([k]) => { const [h, m] = String(d.times[k] || '99:99').split(':').map(Number); return h * 60 + m > hm; });
  return (
    <div className="sholat"><h4><Moon size={16} />Jadwal Sholat</h4>
      <div className="kota">{d.city} · {d.times.tanggal || d.date}</div>
      <div className={strip ? 'sholat-strip' : 'sholat-grid'}>
        {names.map(([k, l]) => <div key={k} className={next?.[0] === k ? 'next' : ''}><span>{l}</span><b>{d.times[k] || '—'}</b></div>)}
      </div>
      <div className="sumber">Menurut: Kemenag (Bimas Islam)</div>
    </div>
  );
}
export type Field = { name: string; label: string; type?: string; required?: boolean; prominent?: boolean; placeholder?: string; options?: { value: string; label: string }[]; min?: number | string; max?: number | string };
export type Column = { label: string; name?: string; render?: (i: Row) => React.ReactNode };
export type CrudCfg = {
  title: string; sub?: string; endpoint: string; columns: Column[]; fields: Field[];
  canCreate?: boolean; canEdit?: boolean; canDelete?: boolean; extra?: React.ReactNode;
  options?: () => Promise<Record<string, { value: any; label: string }[]>>;
  detail?: (i: Row) => React.ReactNode; toolbar?: React.ReactNode;
  autofill?: { source: string; target: string };
  filters?: { name: string; label: string; options: { value: string; label: string }[] }[];
  sort?: (a: Row, b: Row) => number;
};
export function CrudPage(cfg: CrudCfg) {
  const [items, setItems] = useState<Row[] | null>(null);
  const [opts, setOpts] = useState<Record<string, any[]>>({});
  const [q, setQ] = useState('');
  const [flt, setFlt] = useState<Record<string, string>>({});
  const [err, setErr] = useState('');
  const [form, setForm] = useState<Row | null | undefined>(undefined);
  const [detail, setDetail] = useState<Row | null>(null);
  const load = async () => {
    try {
      if (cfg.options) setOpts(await cfg.options());
      setItems(rows(await api(cfg.endpoint)));
    } catch (e: any) { setErr(e.message); }
  };
  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);
  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget); const body: Row = {};
    cfg.fields.forEach(fd => {
      let v: any = f.get(fd.name); if (v === '') v = null;
      if (fd.type === 'number' && v !== null) v = Number(v);
      body[fd.name] = v;
    });
    try {
      if (form) await api(`${cfg.endpoint}/${form.id}`, { method: 'PUT', body });
      else await api(cfg.endpoint, { method: 'POST', body });
      setForm(undefined); load();
    } catch (er: any) { alert(er.message); }
  };
  const list = (items || []).filter(i => (!q || JSON.stringify(i).toLowerCase().includes(q.toLowerCase()))
    && (cfg.filters || []).every(f => !flt[f.name] || String(i[f.name] ?? '') === flt[f.name]))
    .sort(cfg.sort);
  return (
    <div>
      <Head title={cfg.title} sub={cfg.sub}>
        <input type="search" className="search-pill" placeholder="Cari…" value={q} onChange={e => setQ(e.target.value)} />{cfg.toolbar}
        {(cfg.filters || []).map(f => (
          <select key={f.name} aria-label={f.label} value={flt[f.name] || ''}
            onChange={e => setFlt({ ...flt, [f.name]: e.target.value })} className="search-pill">
            <option value="">{f.label}: Semua</option>
            {f.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>))}
        {cfg.canCreate && <button className="btn primary" onClick={() => setForm(null)}>+ Tambah</button>}
      </Head>
      {cfg.extra}
      {err && <div className="error-box">{err}</div>}
      <div className="card"><div className="table-wrap">
        {items === null ? <p className="empty">Memuat…</p> : list.length ? (
          <table><thead><tr>{cfg.columns.map(c => <th key={c.label}>{c.label}</th>)}<th /></tr></thead>
            <tbody>{list.map(i => (
              <tr key={i.id}>{cfg.columns.map(c => <td key={c.label}>{c.render ? c.render(i) : (i[c.name!] ?? '—')}</td>)}
                <td style={{ whiteSpace: 'nowrap' }}>
                  {cfg.detail && <button className="btn small" onClick={() => setDetail(i)}>Detail</button>}{' '}
                  {cfg.canEdit && <button className="btn small" onClick={() => setForm(i)}>Edit</button>}{' '}
                  {cfg.canDelete && <button className="btn small danger" onClick={async () => {
                    if (!confirm('Hapus data ini?')) return;
                    try { await api(`${cfg.endpoint}/${i.id}`, { method: 'DELETE' }); load(); } catch (er: any) { alert(er.message); }
                  }}>Hapus</button>}
                </td></tr>))}</tbody></table>
        ) : <p className="empty">Belum ada data.</p>}
      </div></div>
      {form !== undefined && (
        <div className="modal-back" onClick={e => e.target === e.currentTarget && setForm(undefined)}>
          <div className="modal"><h3>{form ? 'Edit ' : 'Tambah '}{cfg.title}</h3>
            <form onSubmit={submit}><div className="form-grid">
              {cfg.fields.map(fd => (
                <div key={fd.name} style={fd.prominent ? { gridColumn: '1 / -1', background: 'var(--surface-alt, #eef3ef)', border: '2px solid var(--accent, #075c3a)', borderRadius: 16, padding: '0.75rem' } : undefined}>
                  <label style={fd.prominent ? { fontWeight: 800, fontSize: '1.05rem' } : undefined}>{fd.label}{fd.required ? ' *' : ''}</label>
                  {fd.type === 'select' ? (
                    <select name={fd.name} required={fd.required} defaultValue={form?.[fd.name] ?? ''}
                      onChange={cfg.autofill?.source === fd.name ? (e) => {
                        const opt = (opts[fd.name] || []).find((o: any) => String(o.value) === e.target.value);
                        const target = e.currentTarget.form?.elements.namedItem(cfg.autofill!.target) as HTMLInputElement | null;
                        if (target && opt?.fill && (!target.value || target.dataset.autofilled)) {
                          target.value = opt.fill; target.dataset.autofilled = '1';
                        }
                      } : undefined}>
                      <option value="">— pilih —</option>
                      {(opts[fd.name] || fd.options || []).map((o: any) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  ) : fd.type === 'textarea' ? (
                    <textarea name={fd.name} rows={2} defaultValue={form?.[fd.name] ?? ''} />
                  ) : fd.type === 'datalist' ? (
                    <>
                      <input name={fd.name} required={fd.required} placeholder={fd.placeholder} list={`dl-${fd.name}`}
                        defaultValue={form?.[fd.name] ?? ''} onChange={e => { delete e.currentTarget.dataset.autofilled; }} />
                      <datalist id={`dl-${fd.name}`}>
                        {(opts[fd.name] || fd.options || []).map((o: any) => <option key={o.value} value={o.value} label={o.label} />)}
                      </datalist>
                    </>
                  ) : (
                    <input name={fd.name} type={fd.type || 'text'} required={fd.required} min={fd.min} max={fd.max} placeholder={fd.placeholder}
                      defaultValue={fd.type === 'datetime-local' && form?.[fd.name] ? String(form[fd.name]).slice(0, 16) : (form?.[fd.name] ?? '')} />
                  )}
                </div>))}
            </div>
              <div className="modal-actions">
                <button type="button" className="btn" onClick={() => setForm(undefined)}>Batal</button>
                <button className="btn primary">Simpan</button>
              </div></form>
          </div></div>
      )}
      {detail && cfg.detail && (
        <div className="modal-back" onClick={e => e.target === e.currentTarget && setDetail(null)}>
          <div className="modal"><h3>Detail {cfg.title}</h3>{cfg.detail(detail)}
            <div className="modal-actions"><button className="btn" onClick={() => setDetail(null)}>Tutup</button></div>
          </div></div>
      )}
    </div>
  );
}
export const optMembers = async () => ({ member_id: rows(await api('/members')).map(m => ({ value: m.id, label: `${m.member_number} · ${m.name}` })) });
export const optRombongan = async () => ({ rombongan_id: rows(await api('/rombongan')).map(r => ({ value: r.id, label: r.name })) });
export const optKelas = async () => {
  const [rombongan, wali] = await Promise.all([
    api('/rombongan').then(rows).catch(() => []),
    api('/wali-kelas-options').then(rows).catch(() => []),
  ]);
  return {
    rombongan_id: rombongan.map((r: Row) => ({ value: r.id, label: r.wali_kelas ? `${r.name} — wali: ${r.wali_kelas}` : r.name, fill: r.wali_kelas || '' })),
    mentor: wali.map((w: Row) => ({ value: w.value, label: w.label })),
  };
};
export const optPartners = async () => {
  const { TIER } = await import('../lib/api');
  return { partner_id: rows(await api('/partners')).map(p => ({ value: p.id, label: `${p.name} (${TIER[p.tier] || p.tier})` })) };
};
export const mergeOpts = async (...fns: (() => Promise<any>)[]) => Object.assign({}, ...(await Promise.all(fns.map(f => f()))));
