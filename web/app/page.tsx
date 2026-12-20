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
  const [mode, setMode] = useState<'email' | 'wa'>('email');
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [whatsapp, setWhatsapp] = useState(''); const [code, setCode] = useState('');
  const [msg, setMsg] = useState(''); const [otpSent, setOtpSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const googleValid = /^[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(GOOGLE_CLIENT_ID.trim());
  const done = (d: any) => { localStorage.setItem('ic_token', d.data.token); onLogin(d.data.token); };
  const google = () => {
    if (!googleValid || busy) return;
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client';
    s.onload = () => {
      (window as any).google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (resp: any) => {
          setBusy(true); setMsg('');
          try { done(await api('/auth/google', { method: 'POST', body: { id_token: resp.credential } })); }
          catch (e: any) { setMsg(e.message); } finally { setBusy(false); }
        },
      });
      (window as any).google.accounts.id.prompt();
    };
    document.head.appendChild(s);
  };
  const sendOtp = async () => {
    setBusy(true); setMsg('');
    try { await api('/auth/otp/request', { method: 'POST', body: { whatsapp } }); setOtpSent(true); }
    catch (e: any) { setMsg(e.message); } finally { setBusy(false); }
  };
  const brand = (
    <div className="login-brand">
      <div className="login-brand-mark" aria-hidden="true">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="#f0cd6b"><path d="M20.6 15.4A8.8 8.8 0 0 1 8.6 3.4a.7.7 0 0 0-.9-.9 10.2 10.2 0 1 0 13.8 13.8.7.7 0 0 0-.9-.9Z"/></svg>
      </div>
      <div><div className="login-brand-name">Istithoah Center</div><div className="login-brand-city">CILACAP</div></div>
    </div>
  );
  return (
    <div className="login-wrap"><div className="login-card">
      {brand}
      {mode === 'email' ? (<>
        <h1 className="login-title">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>
          Masuk Dashboard
        </h1>
        <p className="login-sub">Menu dan data mengikuti peran akun Anda.</p>
        {msg && <div className="error-box">{msg}</div>}
        <form onSubmit={async e => {
          e.preventDefault(); if (busy || !email || !password) return;
          setBusy(true); setMsg('');
          try { done(await api('/auth/login', { method: 'POST', body: { email, password, device_name: 'dashboard-web' } })); }
          catch (er: any) { setMsg(er.message); } finally { setBusy(false); }
        }}>
          <label className="login-label" htmlFor="login-email">Email</label>
          <input id="login-email" className="login-input" type="email" required autoComplete="username" placeholder="nama@email.com" value={email} onChange={e => setEmail(e.target.value)} />
          <label className="login-label" htmlFor="login-password">Password</label>
          <input id="login-password" className="login-input" type="password" required autoComplete="current-password" placeholder="Password akun Anda" value={password} onChange={e => setPassword(e.target.value)} />
          <button className="login-primary" disabled={busy || !email || !password}>{busy ? 'Memeriksa…' : 'Login dengan Email'}</button>
        </form>
        <div className="login-divider"><span>atau</span></div>
        <button type="button" className="login-ghost" disabled={!googleValid || busy} onClick={google}>
          <span className="login-google-g">G</span>Login dengan SSO Google
        </button>
        <button type="button" className="login-ghost login-ghost-wa" onClick={() => { setMode('wa'); setMsg(''); }}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#25d366" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2.1-5.4A8.5 8.5 0 1 1 21 11.5Z"/></svg>
          Login dengan WhatsApp
        </button>
      </>) : (<>
        <h1 className="login-title">Login dengan WhatsApp</h1>
        <p className="login-sub">Masukkan nomor WhatsApp yang terdaftar sebagai akun pengguna. Kode OTP 6 digit dikirim lewat WhatsApp dan berlaku 5 menit.</p>
        {msg && <div className="error-box">{msg}</div>}
        <form onSubmit={async e => {
          e.preventDefault(); if (busy) return;
          if (!otpSent) { await sendOtp(); return; }
          setBusy(true); setMsg('');
          try { done(await api('/auth/otp/verify', { method: 'POST', body: { whatsapp, code } })); }
          catch (er: any) { setMsg(er.message); } finally { setBusy(false); }
        }}>
          <label className="login-label" htmlFor="login-wa">Nomor WhatsApp</label>
          <input id="login-wa" className="login-input" inputMode="tel" autoComplete="tel" placeholder="08…" required value={whatsapp} onChange={e => setWhatsapp(e.target.value)} />
          <label className="login-label" htmlFor="login-otp">Kode OTP</label>
          <input id="login-otp" className="login-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="6 digit dari pesan WhatsApp" value={code} onChange={e => setCode(e.target.value)} />
          <button className="login-primary" disabled={busy || !whatsapp || (otpSent && !code)}>
            {busy ? 'Memeriksa…' : otpSent ? 'Masuk dengan Kode OTP' : 'Kirim Kode OTP ke WhatsApp'}
          </button>
        </form>
        {otpSent && <button type="button" className="login-ghost login-ghost-wa" disabled={busy || !whatsapp} onClick={sendOtp}>Kirim Ulang Kode OTP</button>}
        <button type="button" className="login-back" onClick={() => { setMode('email'); setMsg(''); }}>Kembali ke login email</button>
      </>)}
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
