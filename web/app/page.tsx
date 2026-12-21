'use client';
import { useEffect, useState } from 'react';
import {
  ArrowUpRight, Bell, BookOpen, CalendarDays, ClipboardCheck, ClipboardList,
  CreditCard, FileText, Home as HomeIcon, Hospital, IdCard, LayoutDashboard, Lock, LogOut,
  MessageCircle, Moon, Settings, ShieldCheck, Ticket, UserRound, Users,
  UsersRound, Wallet, type LucideIcon,
} from 'lucide-react';
import { api, GOOGLE_CLIENT_ID, Row } from '../lib/api';
import { Sholat } from '../components/ui';
import {
  Dashboard, crudPages, Absensi, Keuangan, Pengingat, HakAkses, Pengaturan, Profil, PembuatIcCard,
  Beranda, JadwalMember, RaporMember, KartuSaya, TagihanMember,
} from '../components/pages';

/* Menu per peran, ikon Lucide sama seperti dashboard Muse. */
const MENUS: Record<string, [string, LucideIcon, string][]> = {
  super_admin: [['dashboard', LayoutDashboard, 'Dashboard'], ['member', Users, 'Member'], ['pembuat_kartu', IdCard, 'Pembuat IC Card'], ['rombongan', UsersRound, 'Rombongan'], ['kelas', BookOpen, 'Kelas'],
    ['jadwal', CalendarDays, 'Jadwal'], ['absensi', ClipboardCheck, 'Absensi'], ['rapor', ClipboardList, 'Rapor Kesiapan'], ['antrean', Ticket, 'Antrean'],
    ['rujukan', ArrowUpRight, 'Rujukan'], ['mitra', Hospital, 'Mitra Fasyankes'], ['keuangan', Wallet, 'Keuangan'], ['pengingat', Bell, 'Pengingat'],
    ['hakakses', ShieldCheck, 'Hak Akses'], ['pengaturan', Settings, 'Pengaturan'], ['profil', UserRound, 'Profil']],
  wali_kelas: [['dashboard', LayoutDashboard, 'Dashboard'], ['member', Users, 'Member'], ['rombongan', UsersRound, 'Rombongan'], ['kelas', BookOpen, 'Kelas'],
    ['jadwal', CalendarDays, 'Jadwal'], ['absensi', ClipboardCheck, 'Absensi'], ['rapor', ClipboardList, 'Rapor Kesiapan'], ['pengingat', Bell, 'Pengingat'], ['profil', UserRound, 'Profil']],
  tenaga_kesehatan: [['dashboard', LayoutDashboard, 'Dashboard'], ['member', Users, 'Member'], ['rapor', ClipboardList, 'Rapor Kesiapan'],
    ['antrean', Ticket, 'Antrean'], ['rujukan', ArrowUpRight, 'Rujukan'], ['mitra', Hospital, 'Mitra Fasyankes'], ['profil', UserRound, 'Profil']],
  pimpinan: [['dashboard', LayoutDashboard, 'Dashboard'], ['profil', UserRound, 'Profil']],
  member: [['beranda', HomeIcon, 'Beranda'], ['jadwal_member', CalendarDays, 'Jadwal'], ['rapor_member', ClipboardList, 'Rapor'],
    ['kartu', IdCard, 'Kartu Saya'], ['tagihan_member', CreditCard, 'Tagihan'], ['profil', UserRound, 'Profil']],
  mitra_fasyankes: [['dashboard', HomeIcon, 'Beranda'], ['rujukan', ArrowUpRight, 'Rujukan Masuk'], ['antrean', Ticket, 'Antrean'], ['profil', UserRound, 'Profil']],
  mitra_lintas_sektor: [['dashboard', FileText, 'Laporan Program'], ['profil', UserRound, 'Profil']],
};

const loginLabel = 'mb-1 block text-sm font-semibold text-ic-text dark:text-[#edf3ef]';
const loginInput = 'min-h-9 w-full rounded-xl border border-ic-border bg-white px-3 py-2 text-sm text-ic-text outline-none placeholder:text-ic-dim focus:border-emerald-600 dark:border-[#26362e] dark:bg-[#1c2a23] dark:text-[#edf3ef] dark:placeholder:text-[#9db0a5] dark:focus:border-[#2fae7d]';
const loginPrimary = 'mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-ic-accent px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#0a3d29] dark:text-[#edf3ef]';
const loginGhost = 'flex w-full items-center justify-center gap-2 rounded-full border border-ic-border bg-white px-4 py-2 text-sm font-semibold text-ic-text disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#26362e] dark:bg-[#16211c] dark:text-[#edf3ef]';
const loginTitle = 'm-0 mb-2 flex items-center gap-2 text-lg font-extrabold text-ic-text dark:text-[#edf3ef]';
const loginSub = 'mb-3 text-sm leading-relaxed text-ic-dim dark:text-[#9db0a5]';

function Login({ onLogin }: { onLogin: (token: string) => void }) {
  const [mode, setMode] = useState<'email' | 'wa'>('email');
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
  const [whatsapp, setWhatsapp] = useState(''); const [code, setCode] = useState('');
  const [msg, setMsg] = useState(''); const [otpSent, setOtpSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const googleValid = /^[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(GOOGLE_CLIENT_ID.trim());
  // Backend mengembalikan { token, user } di tingkat atas; terima juga { data: { token } }.
  const done = (d: any) => {
    const token = d?.token || d?.data?.token;
    if (!token) throw new Error('Login belum berhasil. Silakan coba lagi.');
    localStorage.setItem('ic_token', token); onLogin(token);
  };
  const pesanError = (e: any, cadangan: string) => {
    const m = String(e?.message || '');
    if (!m || /cannot read|undefined|failed to fetch|networkerror|load failed|^the .+ field/i.test(m)) return cadangan;
    return m;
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
  const brand = (
    <div className="mb-3 flex items-center gap-3">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ic-accent-strong" aria-hidden="true">
        <Moon size={22} fill="#f0cd6b" color="#f0cd6b" />
      </span>
      <div>
        <div className="leading-tight font-extrabold text-ic-text dark:text-[#edf3ef]">Istithoah Center</div>
        <div className="text-xs font-semibold tracking-widest text-ic-gold dark:text-[#d9a92c]">CILACAP</div>
      </div>
    </div>
  );
  return (
    <div className="min-h-dvh bg-ic-bg px-4 pt-2 pb-32 text-ic-text sm:flex sm:items-center sm:justify-center sm:pb-10 dark:bg-[#0d1512] dark:text-[#edf3ef]">
      <div className="mx-auto w-full max-w-md rounded-3xl bg-white p-5 shadow-sm dark:bg-[#16211c]">
        {brand}
        {mode === 'email' ? (<>
          <h1 className={loginTitle}><Lock size={20} />Masuk Dashboard</h1>
          <p className={loginSub}>Menu dan data mengikuti peran akun Anda.</p>
          {msg && <div className="mt-4 rounded-2xl bg-ic-surface-alt px-4 py-3 text-sm font-semibold">{msg}</div>}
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
          <div className="my-3 flex items-center gap-3 text-xs font-semibold text-ic-dim dark:text-[#9db0a5]">
            <span className="h-px flex-1 bg-ic-border dark:bg-[#26362e]" />atau<span className="h-px flex-1 bg-ic-border dark:bg-[#26362e]" />
          </div>
          <button type="button" className={loginGhost} disabled={!googleValid || busy} onClick={google}>
            <span className="font-extrabold text-[#4285f4]">G</span>Login dengan SSO Google
          </button>
          <button type="button" className={`${loginGhost} mt-2`} onClick={() => { setMode('wa'); setMsg(''); }}>
            <MessageCircle size={17} color="#25d366" />Login dengan WhatsApp
          </button>
        </>) : (<>
          <h1 className={loginTitle}><MessageCircle size={20} />Login dengan WhatsApp</h1>
          <p className={loginSub}>Masukkan nomor WhatsApp yang terdaftar sebagai akun pengguna. Kode OTP 6 digit dikirim lewat WhatsApp dan berlaku 5 menit.</p>
          {msg && <div className="mt-4 rounded-2xl bg-ic-surface-alt px-4 py-3 text-sm font-semibold">{msg}</div>}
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
            <input id="login-otp" className={loginInput} inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="6 digit dari pesan WhatsApp" value={code} onChange={e => setCode(e.target.value)} />
            </>)}
            <button className={loginPrimary} disabled={busy || whatsapp.replace(/\D/g, '').length < 9 || (otpSent && code.length !== 6)}>
              {busy ? (otpSent ? 'Memeriksa kode…' : 'Mengirim kode…') : otpSent ? 'Masuk dengan Kode OTP' : 'Kirim Kode OTP ke WhatsApp'}
            </button>
          </form>
          {otpSent && <button type="button" className={`${loginGhost} mt-2`} disabled={busy || !whatsapp} onClick={sendOtp}>Kirim Ulang Kode OTP</button>}
          <button type="button" className="mt-4 block w-full text-center text-sm font-semibold text-ic-accent dark:text-[#2fae7d]" onClick={() => { setMode('email'); setMsg(''); }}>Kembali ke login email</button>
        </>)}
      </div>
    </div>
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
    dashboard: <Dashboard me={me} />, pembuat_kartu: <PembuatIcCard />, ...crud,
    absensi: <Absensi />, keuangan: <Keuangan />, pengingat: <Pengingat />,
    hakakses: <HakAkses />, pengaturan: <Pengaturan />,
    profil: <Profil me={me} onLogout={logout} onMe={setMe} />,
    beranda: <Beranda />, jadwal_member: <JadwalMember />, rapor_member: <RaporMember />,
    kartu: <KartuSaya />, tagihan_member: <TagihanMember />,
  };
  return (
    <div>
      <div className="sticky top-0 z-30 flex items-center gap-[0.6rem] border-b border-ic-border bg-[#fdfdfa] px-[0.9rem] py-[0.7rem] min-[821px]:hidden">
        <div className="logo-badge h-9 w-9 rounded-[10px] text-[0.95rem]">IC</div>
        <b className="text-ic-accent">Istithoah Center</b>
      </div>
      <div className="flex min-h-dvh">
        <aside className="sticky top-0 hidden h-dvh w-[252px] shrink-0 flex-col overflow-y-auto border-r border-ic-border bg-[#fdfdfa] px-[0.7rem] py-[0.9rem] min-[821px]:flex">
          <div className="flex items-center gap-[0.6rem] px-[0.4rem] pt-[0.2rem] pb-[0.8rem]">
            <div className="logo-badge h-[42px] w-[42px] text-[1.05rem]">IC</div>
            <div><b className="block leading-[1.15] text-ic-accent">Istithoah Center</b></div>
          </div>
          <nav className="flex flex-col gap-0.5">{menus.map(([id, Icon, lbl]) => (
            <button key={id} onClick={() => setPage(id)}
              className={`flex items-center gap-[0.6rem] rounded-[10px] px-[0.7rem] py-[0.55rem] text-left font-medium ${page === id ? 'bg-ic-accent text-white' : 'text-ic-text hover:bg-ic-surface-alt'}`}>
              <Icon size={18} className="shrink-0" />{lbl}</button>))}</nav>
          {me.role !== 'super_admin' && <Sholat />}
          <div className="mt-auto pt-[0.8rem]">
            <div className="mb-[0.6rem] rounded-xl border border-ic-border bg-white px-[0.7rem] py-[0.6rem]">
              <b className="block text-[0.92rem]">{me.name}</b>
              <span className="text-[0.8rem] text-ic-dim">{me.role_label}{me.institution ? ' · ' + me.institution : ''}</span>
            </div>
            <button className="btn logout" onClick={logout}><LogOut size={16} />Logout</button>
            <div className="pt-[0.7rem] pb-[0.2rem] text-center text-[0.78rem] text-ic-dim">© Cahaya Cita Foundation.</div>
          </div>
        </aside>
        <main className="mx-auto w-full max-w-[1180px] min-w-0 flex-1 px-[0.9rem] pt-4 pb-22 min-[821px]:px-[clamp(1rem,3vw,2.2rem)] min-[821px]:pt-[1.4rem] min-[821px]:pb-12" key={page}>
          {pages[page] || <p className="empty">Halaman belum tersedia.</p>}
        </main>
      </div>
      <nav className="fixed right-0 bottom-0 left-0 z-40 flex overflow-x-auto border-t border-ic-border bg-white min-[821px]:hidden">
        {menus.map(([id, Icon, lbl]) => (
          <button key={id} onClick={() => setPage(id)}
            className={`flex shrink-0 grow flex-col items-center gap-px px-[0.7rem] py-[0.55rem] text-[0.75rem] font-semibold ${page === id ? 'text-ic-accent' : 'text-ic-dim'}`}>
            <Icon size={18} />{lbl}</button>))}
        <button onClick={logout} className="flex shrink-0 grow flex-col items-center gap-px px-[0.7rem] py-[0.55rem] text-[0.75rem] font-semibold text-ic-dim">
          <LogOut size={18} />Logout</button>
      </nav>
    </div>
  );
}
