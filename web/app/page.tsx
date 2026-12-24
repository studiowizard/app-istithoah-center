'use client';
import { useEffect, useState } from 'react';
import {
  ArrowUpRight, Bell, BookOpen, CalendarDays, ClipboardCheck, ClipboardList,
  Home as HomeIcon, Hospital, IdCard, LayoutDashboard, Lock, LogOut,
  HandHeart, MessageCircle, Moon, MoreHorizontal, Settings, ShieldCheck, Ticket, UserRound, Users,
  UsersRound, Wallet, FileText, type LucideIcon,
} from 'lucide-react';
import { api, GOOGLE_CLIENT_ID, Row } from '../lib/api';
import { Sholat } from '../components/ui';
import {
  Dashboard, crudPages, Absensi, Keuangan, Pengingat, HakAkses, Pengaturan, Profil, PembuatIcCard,
  Beranda, JadwalMember, RaporMember, KartuSaya, ProfilMitra, Laporan,
} from '../components/pages';
import { ZakatMember, ZakatKeuangan } from '../components/zakat';
import { KuesionerScreening, KesiapanMember } from '../components/screening';

/* Menu per peran sama seperti dashboard Muse; tombol di luar kewenangan tidak ditampilkan. */
const MENUS: Record<string, [string, LucideIcon, string][]> = {
  super_admin: [['dashboard', LayoutDashboard, 'Dashboard'], ['member', Users, 'Member'], ['rombongan', UsersRound, 'Rombongan'], ['pembuat_kartu', IdCard, 'Pembuat IC Card'], ['kelas', BookOpen, 'Kelas'],
    ['jadwal', CalendarDays, 'Jadwal'], ['absensi', ClipboardCheck, 'Absensi'], ['screening', ClipboardCheck, 'Kuesioner Screening'], ['rapor', ClipboardList, 'Rapor Kesiapan'], ['antrean', Ticket, 'Antrean'],
    ['rujukan', ArrowUpRight, 'Rujukan'], ['mitra', Hospital, 'Mitra Fasyankes'], ['keuangan', Wallet, 'Keuangan'], ['zakat', HandHeart, 'Zakat & Infaq'], ['pengingat', Bell, 'Pengingat'],
    ['laporan', FileText, 'Laporan'], ['hakakses', ShieldCheck, 'Hak Akses'], ['pengaturan', Settings, 'Pengaturan'], ['profil', UserRound, 'Profil']],
  wali_kelas: [['dashboard', LayoutDashboard, 'Dashboard'], ['member', Users, 'Member'], ['rombongan', UsersRound, 'Rombongan'], ['kelas', BookOpen, 'Kelas'],
    ['jadwal', CalendarDays, 'Jadwal'], ['absensi', ClipboardCheck, 'Absensi'], ['screening', ClipboardCheck, 'Kuesioner Screening'], ['rapor', ClipboardList, 'Rapor Kesiapan'], ['pengingat', Bell, 'Pengingat'], ['profil', UserRound, 'Profil']],
  tenaga_kesehatan: [['dashboard', LayoutDashboard, 'Dashboard'], ['member', Users, 'Member'], ['screening', ClipboardCheck, 'Kuesioner Screening'], ['rapor', ClipboardList, 'Rapor Kesiapan'],
    ['antrean', Ticket, 'Antrean'], ['rujukan', ArrowUpRight, 'Rujukan'], ['mitra', Hospital, 'Mitra Fasyankes'], ['profil', UserRound, 'Profil']],
  pimpinan: [['dashboard', LayoutDashboard, 'Dashboard'], ['profil', UserRound, 'Profil']],
  member: [['beranda', HomeIcon, 'Beranda'], ['jadwal_member', CalendarDays, 'Jadwal'], ['rapor_member', ClipboardList, 'Rapor'],
    ['kartu', IdCard, 'Kartu Saya'], ['kesiapan', ClipboardCheck, 'Kesiapan'], ['zakat', HandHeart, 'Zakat & Infaq'], ['profil', UserRound, 'Profil']],
  mitra_fasyankes: [['dashboard', HomeIcon, 'Beranda'], ['rujukan', ArrowUpRight, 'Rujukan Masuk'], ['antrean', Ticket, 'Antrean di Lokasi Saya'],
    ['profil_mitra', Hospital, 'Profil Mitra'], ['profil', UserRound, 'Profil']],
  mitra_lintas_sektor: [['dashboard', FileText, 'Laporan Program'], ['profil', UserRound, 'Profil']],
};

const Brand = ({ small = false }: { small?: boolean }) => (
  <div className="flex items-center gap-3">
    <span className={`brand-badge ${small ? 'h-9 w-9' : ''}`} aria-hidden="true">
      <Moon size={small ? 18 : 22} fill="#f0cd6b" color="#f0cd6b" /></span>
    <div><div className="leading-tight font-extrabold text-ic-text">Istithoah Center</div>
      <div className="text-xs font-semibold tracking-widest text-ic-gold">CILACAP</div></div>
  </div>
);

const loginLabel = 'mb-1 block text-sm font-semibold';
const loginInput = 'min-h-9 w-full rounded-xl border border-ic-border bg-white px-3 py-2 text-sm outline-none placeholder:text-ic-dim focus:border-emerald-600';
const loginPrimary = 'mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-ic-accent px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50';
const loginGhost = 'flex w-full items-center justify-center gap-2 rounded-full border border-ic-border bg-white px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50';
const loginTitle = 'm-0 mb-2 flex items-center gap-2 text-lg font-extrabold';
const loginSub = 'mb-3 text-sm leading-relaxed text-ic-dim';

function Login({ onLogin }: { onLogin: () => void }) {
  const [mode, setMode] = useState<'email' | 'wa'>('email');
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [whatsapp, setWhatsapp] = useState(''); const [code, setCode] = useState('');
  const [msg, setMsg] = useState(''); const [otpSent, setOtpSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const googleValid = /^[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(GOOGLE_CLIENT_ID.trim());
  const done = (d: any) => {
    const token = d?.token || d?.data?.token;
    if (!token) throw new Error('Login belum berhasil. Silakan coba lagi.');
    localStorage.setItem('ic_token', token); onLogin();
  };
  const pesanError = (e: any, cadangan: string) => {
    const m = String(e?.message || '');
    return (!m || /cannot read|undefined|failed to fetch|networkerror|^the .+ field/i.test(m)) ? cadangan : m;
  };
  const google = () => {
    if (!googleValid || busy) return;
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client';
    s.onload = () => {
      (window as any).google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async (resp: any) => {
          setBusy(true); setMsg('');
          try { done(await api('/auth/google', { method: 'POST', body: { id_token: resp.credential } })); }
          catch (e: any) { setMsg(pesanError(e, 'Login dengan SSO Google belum berhasil. Silakan coba lagi.')); } finally { setBusy(false); }
        },
      });
      (window as any).google.accounts.id.prompt();
    };
    document.head.appendChild(s);
  };
  const sendOtp = async () => {
    setBusy(true); setMsg('');
    try { await api('/auth/otp/request', { method: 'POST', body: { whatsapp } }); setOtpSent(true); }
    catch (e: any) { setMsg(pesanError(e, 'Kode OTP belum terkirim. Periksa nomor WhatsApp Anda, lalu coba lagi.')); } finally { setBusy(false); }
  };
  return (
    <div className="min-h-dvh bg-ic-bg px-4 pt-2 pb-32 text-ic-text sm:flex sm:items-center sm:justify-center sm:pb-10">
      <div className="mx-auto w-full max-w-md rounded-3xl bg-white p-5 shadow-sm">
        <div className="mb-3"><Brand /></div>
        {mode === 'email' ? (<>
          <h1 className={loginTitle}><Lock size={20} />Masuk Dashboard</h1>
          <p className={loginSub}>Menu dan data mengikuti peran akun Anda.</p>
          {msg && <div className="mb-3 rounded-2xl bg-ic-surface-alt px-4 py-3 text-sm font-semibold">{msg}</div>}
          <form onSubmit={async e => {
            e.preventDefault(); if (busy || !email || !password) return;
            setBusy(true); setMsg('');
            try { done(await api('/auth/login', { method: 'POST', body: { email, password, device_name: 'dashboard-web' } })); }
            catch (er: any) { setMsg(pesanError(er, 'Login belum berhasil. Periksa email dan password Anda, lalu coba lagi.')); } finally { setBusy(false); }
          }}>
            <label className={loginLabel} htmlFor="login-email">Email</label>
            <input id="login-email" className={loginInput} type="email" required autoComplete="username" placeholder="nama@email.com" value={email} onChange={e => setEmail(e.target.value)} />
            <label className={`${loginLabel} mt-4`} htmlFor="login-password">Password</label>
            <input id="login-password" className={loginInput} type="password" required autoComplete="current-password" placeholder="Password akun Anda" value={password} onChange={e => setPassword(e.target.value)} />
            <button className={loginPrimary} disabled={busy || !email || !password}>{busy ? 'Memeriksa…' : 'Login dengan Email'}</button>
          </form>
          <div className="my-3 flex items-center gap-3 text-xs font-semibold text-ic-dim">
            <span className="h-px flex-1 bg-ic-border" />atau<span className="h-px flex-1 bg-ic-border" /></div>
          <button type="button" className={loginGhost} disabled={!googleValid || busy} onClick={google}>
            <span className="font-extrabold text-[#4285f4]">G</span>Login dengan SSO Google</button>
          <button type="button" className={`${loginGhost} mt-2`} onClick={() => { setMode('wa'); setMsg(''); }}>
            <MessageCircle size={17} color="#25d366" />Login dengan WhatsApp</button>
        </>) : (<>
          <h1 className={loginTitle}><MessageCircle size={20} />Login dengan WhatsApp</h1>
          <p className={loginSub}>Masukkan nomor WhatsApp yang terdaftar sebagai akun pengguna. Kode OTP 6 digit dikirim lewat WhatsApp dan berlaku 5 menit.</p>
          {msg && <div className="mb-3 rounded-2xl bg-ic-surface-alt px-4 py-3 text-sm font-semibold">{msg}</div>}
          <form onSubmit={async e => {
            e.preventDefault(); if (busy) return;
            if (!otpSent) { await sendOtp(); return; }
            setBusy(true); setMsg('');
            try { done(await api('/auth/otp/verify', { method: 'POST', body: { whatsapp, code } })); }
            catch (er: any) { setMsg(pesanError(er, 'Login dengan WhatsApp belum berhasil. Periksa kode OTP Anda, lalu coba lagi.')); } finally { setBusy(false); }
          }}>
            <label className={loginLabel} htmlFor="login-wa">Nomor WhatsApp</label>
            <input id="login-wa" className={loginInput} inputMode="tel" autoComplete="tel" placeholder="08…" required value={whatsapp} onChange={e => setWhatsapp(e.target.value)} />
            {otpSent && (<>
              <label className={`${loginLabel} mt-4`} htmlFor="login-otp">Kode OTP</label>
              <input id="login-otp" className={loginInput} inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="6 digit dari pesan WhatsApp" value={code} onChange={e => setCode(e.target.value)} /></>)}
            <button className={loginPrimary} disabled={busy || whatsapp.replace(/\D/g, '').length < 9 || (otpSent && code.length !== 6)}>
              {busy ? (otpSent ? 'Memeriksa kode…' : 'Mengirim kode…') : otpSent ? 'Masuk dengan Kode OTP' : 'Kirim Kode OTP ke WhatsApp'}</button>
          </form>
          {otpSent && <button type="button" className={`${loginGhost} mt-2`} disabled={busy} onClick={sendOtp}>Kirim Ulang Kode OTP</button>}
          <button type="button" className="mt-4 block w-full text-center text-sm font-semibold text-ic-accent" onClick={() => { setMode('email'); setMsg(''); }}>Kembali ke login email</button>
        </>)}
      </div>
    </div>
  );
}

export default function Home() {
  const [me, setMe] = useState<Row | null>(null);
  const [page, setPage] = useState('dashboard');
  const [ready, setReady] = useState(false);
  const [more, setMore] = useState(false);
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
    localStorage.removeItem('ic_token'); setMe(null); setMore(false);
  };
  if (!ready) return <p className="empty">Memuat…</p>;
  if (!me) return <Login onLogin={loadMe} />;
  const menus = MENUS[me.role] || MENUS.member;
  const pages: Record<string, React.ReactNode> = {
    dashboard: <Dashboard me={me} />, pembuat_kartu: <PembuatIcCard />, ...crudPages(me),
    absensi: <Absensi />, keuangan: <Keuangan />, pengingat: <Pengingat />,
    hakakses: <HakAkses />, pengaturan: <Pengaturan />, laporan: <Laporan me={me} />,
    profil: <Profil me={me} onLogout={logout} onMe={setMe} />,
    beranda: <Beranda />, jadwal_member: <JadwalMember />, rapor_member: <RaporMember />,
    kartu: <KartuSaya />, screening: <KuesionerScreening me={me} />, kesiapan: <KesiapanMember />, zakat: me.role === 'member' ? <ZakatMember /> : <div><h2 className="text-2xl font-extrabold">Zakat, Infaq &amp; Sedekah</h2><p className="mb-4 text-sm text-ic-dim">Kalkulator, pencatatan, dan rekap per jenis</p><ZakatKeuangan /></div>, profil_mitra: <ProfilMitra />,
  };
  return (
    <div>
      <div className="sticky top-0 z-30 flex items-center border-b border-ic-border bg-ic-bg px-4 py-3 min-[821px]:hidden">
        <Brand small />
      </div>
      <div className="min-h-dvh">
        <aside className="fixed top-0 bottom-0 left-0 z-30 hidden w-60 flex-col overflow-y-auto border-r border-ic-border bg-ic-bg px-3 py-4 min-[821px]:flex">
          <div className="px-2 pt-1 pb-4"><Brand /></div>
          <nav className="flex flex-col gap-0.5">{menus.map(([id, Icon, lbl]) => (
            <button key={id} onClick={() => setPage(id)} className={`nav-item ${page === id ? 'active' : ''}`}>
              <Icon size={18} className="shrink-0" />{lbl}</button>))}</nav>
          {me.role !== 'super_admin' && <Sholat />}
          <div className="mt-auto pt-4">
            <div className="mb-3 px-2">
              <div className="text-xs text-ic-dim">Masuk sebagai {me.role_label}{me.institution ? ' · ' + me.institution : ''}</div>
              <b className="block truncate text-sm">{me.name}</b>
            </div>
            <button className="btn logout" onClick={logout}><LogOut size={16} />Logout</button>
            <div className="pt-3 pb-1 text-center text-xs text-ic-dim">© Cahaya Cita Foundation.</div>
          </div>
        </aside>
        <main className="mx-auto w-full max-w-5xl px-4 pt-4 pb-24 min-[821px]:ml-60 min-[821px]:px-8 min-[821px]:pt-6 min-[821px]:pb-12" key={page}>
          {pages[page] || <p className="empty">Halaman belum tersedia.</p>}
        </main>
      </div>
      {more && <div className="fixed inset-0 z-50 bg-black/40 min-[821px]:hidden" onClick={() => setMore(false)}>
        <div className="absolute right-3 bottom-20 left-3 max-h-[70dvh] overflow-y-auto rounded-3xl bg-white p-4 shadow-xl" onClick={e => e.stopPropagation()}>
          <div className="mb-2 flex items-center justify-between"><b>Semua Menu</b><span className="text-sm text-ic-dim">{me.name} · {me.role_label}</span></div>
          {menus.slice(4).map(([id, Icon, lbl]) => (
            <button key={id} onClick={() => { setPage(id); setMore(false); }} className={`nav-item ${page === id ? 'active' : ''}`}>
              <Icon size={18} />{lbl}</button>))}
          <button onClick={logout} className="nav-item mt-2 text-ic-danger"><LogOut size={18} />Logout</button>
          <div className="pt-3 text-center text-xs text-ic-dim">© Cahaya Cita Foundation.</div>
        </div></div>}
      <nav className="fixed right-0 bottom-0 left-0 z-40 flex border-t border-ic-border bg-white pb-[env(safe-area-inset-bottom)] min-[821px]:hidden">
        {menus.slice(0, 4).map(([id, Icon, lbl]) => (
          <button key={id} onClick={() => setPage(id)}
            className={`flex grow basis-0 flex-col items-center gap-px px-1 py-2 text-[0.72rem] font-semibold ${page === id ? 'text-ic-accent' : 'text-ic-dim'}`}>
            <Icon size={19} />{lbl}</button>))}
        <button onClick={() => setMore(true)} className="flex grow basis-0 flex-col items-center gap-px px-1 py-2 text-[0.72rem] font-semibold text-ic-dim">
          <MoreHorizontal size={19} />Lainnya</button>
      </nav>
    </div>
  );
}
