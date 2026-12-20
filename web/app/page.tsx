'use client';
import { useEffect, useState } from 'react';
import { api, GOOGLE_CLIENT_ID, Row } from '../lib/api';
import { Sholat } from '../components/ui';
import {
  Dashboard, crudPages, Absensi, Keuangan, Pengingat, HakAkses, Pengaturan, Profil,
  Beranda, JadwalMember, RaporMember, KartuSaya, TagihanMember,
} from '../components/pages';

const MENUS: Record<string, [string, string, string][]> = {
  super_admin: [['dashboard', '⌂', 'Dashboard'], ['member', '👥', 'Member'], ['rombongan', '🧑‍🤝‍🧑', 'Rombongan'], ['kelas', '📚', 'Kelas'],
    ['jadwal', '🗓', 'Jadwal'], ['absensi', '✅', 'Absensi'], ['rapor', '📋', 'Rapor Kesiapan'], ['antrean', '🎫', 'Antrean'],
    ['rujukan', '↗', 'Rujukan'], ['mitra', '🏥', 'Mitra Fasyankes'], ['keuangan', '💳', 'Keuangan'], ['pengingat', '🔔', 'Pengingat'],
    ['hakakses', '🔐', 'Hak Akses'], ['pengaturan', '⚙', 'Pengaturan'], ['profil', '👤', 'Profil']],
  wali_kelas: [['dashboard', '⌂', 'Dashboard'], ['member', '👥', 'Member'], ['rombongan', '🧑‍🤝‍🧑', 'Rombongan'], ['kelas', '📚', 'Kelas'],
    ['jadwal', '🗓', 'Jadwal'], ['absensi', '✅', 'Absensi'], ['rapor', '📋', 'Rapor Kesiapan'], ['pengingat', '🔔', 'Pengingat'], ['profil', '👤', 'Profil']],
  tenaga_kesehatan: [['dashboard', '⌂', 'Dashboard'], ['member', '👥', 'Member'], ['rapor', '📋', 'Rapor Kesiapan'],
    ['antrean', '🎫', 'Antrean'], ['rujukan', '↗', 'Rujukan'], ['mitra', '🏥', 'Mitra Fasyankes'], ['profil', '👤', 'Profil']],
  pimpinan: [['dashboard', '⌂', 'Dashboard'], ['profil', '👤', 'Profil']],
  member: [['beranda', '⌂', 'Beranda'], ['jadwal_member', '🗓', 'Jadwal'], ['rapor_member', '📋', 'Rapor'],
    ['kartu', '🪪', 'Kartu Saya'], ['tagihan_member', '💳', 'Tagihan'], ['profil', '👤', 'Profil']],
  mitra_fasyankes: [['dashboard', '⌂', 'Beranda'], ['rujukan', '↗', 'Rujukan Masuk'], ['antrean', '🎫', 'Antrean'], ['profil', '👤', 'Profil']],
  mitra_lintas_sektor: [['dashboard', '⌂', 'Laporan Program'], ['profil', '👤', 'Profil']],
};

function Login({ onLogin }: { onLogin: (token: string) => void }) {
  const [tab, setTab] = useState<'email' | 'wa'>('email');
  const [msg, setMsg] = useState(''); const [otpSent, setOtpSent] = useState(false);
  const done = (d: any) => { localStorage.setItem('ic_token', d.data.token); onLogin(d.data.token); };
  const google = () => {
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client';
    s.onload = () => {
      (window as any).google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (resp: any) => {
          try { done(await api('/auth/google', { method: 'POST', body: { id_token: resp.credential } })); }
          catch (e: any) { setMsg(e.message); }
        },
      });
      (window as any).google.accounts.id.prompt();
    };
    document.head.appendChild(s);
  };
  return (
    <div className="login-wrap"><div className="login-card">
      <div className="logo-badge">IC</div>
      <h1>Istithoah Center</h1>
      <div className="login-tabs">
        <button className={tab === 'email' ? 'active' : ''} onClick={() => setTab('email')}>Email</button>
        <button className={tab === 'wa' ? 'active' : ''} onClick={() => setTab('wa')}>WhatsApp OTP</button>
      </div>
      {msg && <div className="error-box">{msg}</div>}
      {tab === 'email' ? (
        <form onSubmit={async e => {
          e.preventDefault(); const f = new FormData(e.currentTarget);
          try { done(await api('/auth/login', { method: 'POST', body: { email: f.get('email'), password: f.get('password'), device_name: 'dashboard-web' } })); }
          catch (er: any) { setMsg(er.message); }
        }}>
          <label>Email</label><input name="email" type="email" required autoComplete="username" />
          <label>Password</label><input name="password" type="password" required autoComplete="current-password" />
          <p><button className="btn primary" style={{ width: '100%', justifyContent: 'center' }}>Masuk</button></p>
        </form>
      ) : (
        <form onSubmit={async e => {
          e.preventDefault(); const f = new FormData(e.currentTarget);
          try {
            if (!otpSent) { await api('/auth/otp/request', { method: 'POST', body: { whatsapp: f.get('whatsapp') } }); setOtpSent(true); }
            else done(await api('/auth/otp/verify', { method: 'POST', body: { whatsapp: f.get('whatsapp'), code: f.get('code') } }));
          } catch (er: any) { setMsg(er.message); }
        }}>
          <label>Nomor WhatsApp terdaftar</label><input name="whatsapp" inputMode="tel" placeholder="08…" required />
          {otpSent && <><label>Kode OTP</label><input name="code" inputMode="numeric" maxLength={6} /></>}
          <p><button className="btn primary" style={{ width: '100%', justifyContent: 'center' }}>
            {otpSent ? 'Verifikasi & Masuk' : 'Kirim Kode OTP'}</button></p>
        </form>
      )}
      {GOOGLE_CLIENT_ID && <p><button className="btn" style={{ width: '100%', justifyContent: 'center' }} onClick={google}>Masuk dengan Google</button></p>}
      <p className="login-foot">© Cahaya Cita Foundation.</p>
    </div></div>
  );
}

export default function Home() {
  const [me, setMe] = useState<Row | null>(null);
  const [page, setPage] = useState('dashboard');
  const [ready, setReady] = useState(false);
  const loadMe = async () => {
    try {
      const m = (await api('/auth/me')).data;
      setMe(m); setPage(m.role === 'member' ? 'beranda' : 'dashboard');
    } catch { localStorage.removeItem('ic_token'); setMe(null); }
    setReady(true);
  };
  useEffect(() => { if (localStorage.getItem('ic_token')) loadMe(); else setReady(true); }, []);
  const logout = async () => {
    try { await api('/auth/logout', { method: 'POST' }); } catch { /* abaikan */ }
    localStorage.removeItem('ic_token'); setMe(null);
  };
  if (!ready) return <p className="empty">Memuat…</p>;
  if (!me) return <Login onLogin={loadMe} />;
  const menus = MENUS[me.role] || MENUS.member;
  const crud = crudPages(me);
  const pages: Record<string, React.ReactNode> = {
    dashboard: <Dashboard me={me} />, ...crud,
    absensi: <Absensi />, keuangan: <Keuangan />, pengingat: <Pengingat />,
    hakakses: <HakAkses />, pengaturan: <Pengaturan />,
    profil: <Profil me={me} onLogout={logout} onMe={setMe} />,
    beranda: <Beranda />, jadwal_member: <JadwalMember />, rapor_member: <RaporMember />,
    kartu: <KartuSaya />, tagihan_member: <TagihanMember />,
  };
  return (
    <div>
      <div className="mobile-head"><div className="logo-badge">IC</div><b>Istithoah Center</b></div>
      <div className="app">
        <aside className="sidebar">
          <div className="brand"><div className="logo-badge">IC</div><div><b>Istithoah Center</b></div></div>
          <nav className="nav">{menus.map(([id, ico, lbl]) => (
            <button key={id} className={page === id ? 'active' : ''} onClick={() => setPage(id)}>
              <span className="ico">{ico}</span>{lbl}</button>))}</nav>
          <Sholat />
          <div className="side-foot">
            <div className="user-chip"><b>{me.name}</b><span>{me.role_label}{me.institution ? ' · ' + me.institution : ''}</span></div>
            <button className="btn logout" onClick={logout}>Logout</button>
            <div className="copyright">© Cahaya Cita Foundation.</div>
          </div>
        </aside>
        <main className="main" key={page}>{pages[page] || <p className="empty">Halaman belum tersedia.</p>}</main>
      </div>
      <nav className="bottom-nav">
        {menus.map(([id, ico, lbl]) => (
          <button key={id} className={page === id ? 'active' : ''} onClick={() => setPage(id)}>
            <span>{ico}</span>{lbl}</button>))}
        <button onClick={logout}><span>⏻</span>Logout</button>
      </nav>
    </div>
  );
}
