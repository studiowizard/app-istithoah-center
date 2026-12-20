'use strict';
/* Dashboard web Istithoah Center — memakai API v1 (Sanctum Bearer). */
const API = '/api/v1';
const $ = (s, el=document) => el.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rp = n => 'Rp' + Number(n||0).toLocaleString('id-ID');
const tgl = v => v ? new Date(v).toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'}) : '—';
const tglJam = v => v ? new Date(v).toLocaleString('id-ID',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}) : '—';
let token = localStorage.getItem('ic_token') || '';
let me = null, page = 'dashboard', cache = {};

async function api(path, opts={}) {
  const r = await fetch(API + path, {
    method: opts.method || 'GET',
    headers: {'Accept':'application/json','Content-Type':'application/json',
      ...(token ? {'Authorization':'Bearer '+token} : {})},
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  let data = null; try { data = await r.json(); } catch(e) {}
  if (r.status === 401 && token) { logout(true); throw new Error('Sesi berakhir, silakan masuk lagi.'); }
  if (!r.ok) {
    const errs = data && data.errors ? Object.values(data.errors).flat().join(' ') : '';
    throw new Error(errs || (data && data.message) || ('Gagal ('+r.status+')'));
  }
  return data;
}
const rows = d => Array.isArray(d?.data) ? d.data : (d?.data?.data || []);
async function load(key, path) { if (!cache[key]) cache[key] = rows(await api(path)); return cache[key]; }
function bust(...keys){ keys.forEach(k=>delete cache[k]); }

const PILLARS = {wal_aafiyah:"WAL 'AAFIYAH — Kesehatan Fisik & Mental", bilbarokah:'BILBAROKAH — Finansial',
  fii_amanillah:'FII AMANILLAH — Keamanan & Perjalanan', al_mabrur:'AL MABRUR — Ibadah & Manasik'};
const PILLAR_COLORS = {wal_aafiyah:'#047857', bilbarokah:'#92600a', fii_amanillah:'#155e75', al_mabrur:'#5b21b6'};
const RISK = {rendah:'Rendah', sedang:'Sedang', tinggi:'Tinggi', belum_dinilai:'Belum Dinilai'};
const CARD = {belum:'Belum Dicetak', sudah:'Sudah Dicetak', perlu_cetak_ulang:'Perlu Cetak Ulang'};
const TIER = {rs:'RS (Pusat Rujukan)', klinik:'Klinik (Fasyankes Tingkat Pertama)', praktek_dokter:'Praktek Dokter Mandiri (Konsulen Dasar)'};
const ROLES = {super_admin:'Super Admin', wali_kelas:'Wali Kelas/Pendamping', tenaga_kesehatan:'Tenaga Kesehatan',
  pimpinan:'Pimpinan', member:'Member', mitra_fasyankes:'Mitra Fasyankes', mitra_lintas_sektor:'Mitra Lintas Sektor'};

const MENUS = {
  super_admin: [['dashboard','⌂','Dashboard'],['member','👥','Member'],['rombongan','🧑‍🤝‍🧑','Rombongan'],['kelas','📚','Kelas'],
    ['jadwal','🗓','Jadwal'],['absensi','✅','Absensi'],['rapor','📋','Rapor Kesiapan'],['antrean','🎫','Antrean'],
    ['rujukan','↗','Rujukan'],['mitra','🏥','Mitra Fasyankes'],['keuangan','💳','Keuangan'],['pengingat','🔔','Pengingat'],
    ['hakakses','🔐','Hak Akses'],['pengaturan','⚙','Pengaturan'],['profil','👤','Profil']],
  wali_kelas: [['dashboard','⌂','Dashboard'],['member','👥','Member'],['rombongan','🧑‍🤝‍🧑','Rombongan'],['kelas','📚','Kelas'],
    ['jadwal','🗓','Jadwal'],['absensi','✅','Absensi'],['rapor','📋','Rapor Kesiapan'],['pengingat','🔔','Pengingat'],['profil','👤','Profil']],
  tenaga_kesehatan: [['dashboard','⌂','Dashboard'],['member','👥','Member'],['rapor','📋','Rapor Kesiapan'],
    ['antrean','🎫','Antrean'],['rujukan','↗','Rujukan'],['mitra','🏥','Mitra Fasyankes'],['profil','👤','Profil']],
  pimpinan: [['dashboard','⌂','Dashboard'],['profil','👤','Profil']],
  member: [['beranda','⌂','Beranda'],['jadwal_member','🗓','Jadwal'],['rapor_member','📋','Rapor'],
    ['kartu','🪪','Kartu Saya'],['tagihan_member','💳','Tagihan'],['profil','👤','Profil']],
  mitra_fasyankes: [['dashboard','⌂','Beranda'],['rujukan','↗','Rujukan Masuk'],['antrean','🎫','Antrean'],['profil','👤','Profil']],
  mitra_lintas_sektor: [['dashboard','⌂','Laporan Program'],['profil','👤','Profil']],
};
const can = (...roles) => roles.includes(me.role);

/* ---------- Login ---------- */
function renderLogin(msg='') {
  $('#app').innerHTML = `<div class="login-wrap"><div class="login-card">
    <div class="logo-badge">IC</div>
    <h1>Istithoah Center</h1><p class="slogan">SALAM TANGAN MELESAT</p>
    <div class="login-tabs">
      <button id="tab-email" class="active">Email</button><button id="tab-wa">WhatsApp OTP</button>
    </div>
    ${msg ? `<div class="error-box">${esc(msg)}</div>` : ''}
    <form id="form-email">
      <label>Email</label><input name="email" type="email" required autocomplete="username">
      <label>Password</label><input name="password" type="password" required autocomplete="current-password">
      <p><button class="btn primary" style="width:100%;justify-content:center">Masuk</button></p>
    </form>
    <form id="form-wa" hidden>
      <label>Nomor WhatsApp terdaftar</label><input name="whatsapp" inputmode="tel" placeholder="08…" required>
      <div id="otp-step" hidden><label>Kode OTP</label><input name="code" inputmode="numeric" maxlength="6"></div>
      <p><button class="btn primary" style="width:100%;justify-content:center" id="otp-btn">Kirim Kode OTP</button></p>
    </form>
    ${window.IC_CONFIG.googleClientId ? '<p><button class="btn" id="btn-google" style="width:100%;justify-content:center">Masuk dengan Google</button></p>' : ''}
    <p class="login-foot">© Cahaya Cita Foundation.</p>
  </div></div>`;
  const tab = wa => { $('#tab-email').classList.toggle('active',!wa); $('#tab-wa').classList.toggle('active',wa);
    $('#form-email').hidden = wa; $('#form-wa').hidden = !wa; };
  $('#tab-email').onclick = () => tab(false); $('#tab-wa').onclick = () => tab(true);
  $('#form-email').onsubmit = async e => { e.preventDefault();
    const f = new FormData(e.target);
    try { const d = await api('/auth/login',{method:'POST',body:{email:f.get('email'),password:f.get('password'),device_name:'dashboard-web'}});
      token = d.token; localStorage.setItem('ic_token', token); me = d.user; start();
    } catch(err){ renderLogin(err.message); } };
  let otpSent = false;
  $('#form-wa').onsubmit = async e => { e.preventDefault();
    const f = new FormData(e.target);
    try {
      if (!otpSent) { await api('/auth/otp/request',{method:'POST',body:{whatsapp:f.get('whatsapp')}});
        otpSent = true; $('#otp-step').hidden = false; $('#otp-btn').textContent = 'Verifikasi & Masuk'; }
      else { const d = await api('/auth/otp/verify',{method:'POST',body:{whatsapp:f.get('whatsapp'),code:f.get('code')}});
        token = d.token; localStorage.setItem('ic_token', token); me = d.user; start(); }
    } catch(err){ renderLogin(err.message); } };
  const g = $('#btn-google');
  if (g) g.onclick = () => {
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client';
    s.onload = () => { google.accounts.id.initialize({client_id: window.IC_CONFIG.googleClientId,
      callback: async resp => { try { const d = await api('/auth/google',{method:'POST',body:{id_token:resp.credential}});
        token = d.token; localStorage.setItem('ic_token', token); me = d.user; start();
      } catch(err){ renderLogin(err.message); } }});
      google.accounts.id.prompt(); };
    document.head.appendChild(s);
  };
}
async function logout(silent=false) {
  if (!silent && token) { try { await api('/auth/logout',{method:'POST'}); } catch(e){} }
  token=''; me=null; cache={}; localStorage.removeItem('ic_token'); renderLogin();
}

/* ---------- Kerangka ---------- */
function shell() {
  const menus = MENUS[me.role] || MENUS.member;
  const nav = menus.map(([id,ico,lbl]) =>
    `<button data-page="${id}" class="${page===id?'active':''}"><span class="ico">${ico}</span>${lbl}</button>`).join('');
  $('#app').innerHTML = `
  <div class="mobile-head"><div class="logo-badge">IC</div><b>Istithoah Center</b></div>
  <div class="app">
    <aside class="sidebar">
      <div class="brand"><div class="logo-badge">IC</div><div><b>Istithoah Center</b><span>SALAM TANGAN MELESAT</span></div></div>
      <nav class="nav">${nav}</nav>
      <div id="sholat-side"></div>
      <div class="side-foot">
        <div class="user-chip"><b>${esc(me.name)}</b><span>${esc(me.role_label)}${me.institution?' · '+esc(me.institution):''}</span></div>
        <button class="btn logout" id="btn-logout">Logout</button>
        <div class="copyright">© Cahaya Cita Foundation.</div>
      </div>
    </aside>
    <main class="main" id="main"><p class="empty">Memuat…</p></main>
  </div>
  <nav class="bottom-nav">${menus.map(([id,ico,lbl]) =>
    `<button data-page="${id}" class="${page===id?'active':''}"><span>${ico}</span>${lbl}</button>`).join('')}
    <button id="btn-logout-m"><span>⏻</span>Logout</button></nav>`;
  document.querySelectorAll('[data-page]').forEach(b => b.onclick = () => go(b.dataset.page));
  $('#btn-logout').onclick = () => logout();
  const lm = $('#btn-logout-m'); if (lm) lm.onclick = () => logout();
  renderSholat($('#sholat-side'));
}
function go(p){ page = p; shell(); PAGES[p] ? PAGES[p]() : ($('#main').innerHTML = '<p class="empty">Halaman belum tersedia.</p>'); }
function head(title, sub='', actions='') {
  return `<div class="page-head"><div><h2>${title}</h2>${sub?`<p>${sub}</p>`:''}</div><div class="toolbar">${actions}</div></div>`;
}
function fail(err){ $('#main').innerHTML = `<div class="error-box">${esc(err.message)}</div>`; }

/* ---------- Widget Jadwal Sholat Kemenag ---------- */
async function renderSholat(el, strip=false) {
  if (!el) return;
  try {
    const d = await api('/prayer-times?city=Cilacap');
    const t = d.data.times, names = [['imsak','Imsak'],['subuh','Subuh'],['terbit','Terbit'],['dzuhur','Dzuhur'],
      ['ashar','Ashar'],['maghrib','Maghrib'],['isya','Isya']];
    const now = new Date(), hm = now.getHours()*60 + now.getMinutes();
    let next = names.find(([k]) => { const [h,m] = (t[k]||'99:99').split(':').map(Number); return h*60+m > hm; });
    el.innerHTML = `<div class="sholat"><h4>Jadwal Sholat</h4>
      <div class="kota">${esc(d.data.city)} · ${esc(t.tanggal||d.data.date)}</div>
      <div class="${strip?'sholat-strip':'sholat-grid'}">${names.map(([k,l]) =>
        `<div class="${next&&next[0]===k?'next':''}"><span>${l}</span><b>${esc(t[k]||'—')}</b></div>`).join('')}</div>
      <div class="sumber">Menurut: Kemenag (Bimas Islam)</div></div>`;
  } catch(e){ el.innerHTML = ''; }
}

/* ---------- CRUD generik ---------- */
function fieldHtml(f, val, opts) {
  const v = val ?? '';
  if (f.type === 'select') return `<div><label>${f.label}</label><select name="${f.name}" ${f.required?'required':''}>
    <option value="">— pilih —</option>${(opts[f.name]||f.options||[]).map(o =>
      `<option value="${esc(o.value)}" ${String(o.value)===String(v)?'selected':''}>${esc(o.label)}</option>`).join('')}</select></div>`;
  if (f.type === 'textarea') return `<div><label>${f.label}</label><textarea name="${f.name}" rows="2">${esc(v)}</textarea></div>`;
  const type = f.type || 'text';
  const step = type==='datetime-local' && v ? String(v).slice(0,16) : v;
  return `<div><label>${f.label}</label><input name="${f.name}" type="${type}" value="${esc(step)}"
    ${f.required?'required':''} ${f.min!==undefined?`min="${f.min}"`:''} ${f.max!==undefined?`max="${f.max}"`:''}
    ${f.disabled?'disabled':''} placeholder="${esc(f.placeholder||'')}"></div>`;
}
function openModal(title, bodyHtml) {
  const back = document.createElement('div'); back.className = 'modal-back';
  back.innerHTML = `<div class="modal"><h3>${title}</h3><div class="modal-body">${bodyHtml}</div></div>`;
  back.onclick = e => { if (e.target === back) back.remove(); };
  document.body.appendChild(back); return back;
}
async function crudPage(cfg) {
  const main = $('#main');
  main.innerHTML = head(cfg.title, cfg.sub||'',
    `${cfg.search!==false?'<input type="search" id="q" placeholder="Cari…">':''}
     ${cfg.canCreate?`<button class="btn primary" id="btn-add">+ Tambah</button>`:''}`)
    + (cfg.extra||'') + '<div class="card"><div class="table-wrap" id="tbl"><p class="empty">Memuat…</p></div></div>';
  let items = [], opts = {};
  try {
    if (cfg.options) opts = await cfg.options();
    items = cfg.items ? await cfg.items() : rows(await api(cfg.endpoint));
  } catch(e){ return fail(e); }
  const draw = () => {
    const q = ($('#q')?.value || '').toLowerCase();
    const list = items.filter(i => !q || JSON.stringify(i).toLowerCase().includes(q));
    $('#tbl').innerHTML = list.length ? `<table><thead><tr>${cfg.columns.map(c=>`<th>${c.label}</th>`).join('')}<th></th></tr></thead>
      <tbody>${list.map(i => `<tr>${cfg.columns.map(c=>`<td>${c.render?c.render(i):esc(i[c.name]??'—')}</td>`).join('')}
        <td style="white-space:nowrap">${cfg.rowActions?cfg.rowActions(i):''}
        ${cfg.detail?`<button class="btn small" data-detail="${i.id}">Detail</button>`:''}
        ${cfg.canEdit?`<button class="btn small" data-edit="${i.id}">Edit</button>`:''}
        ${cfg.canDelete?`<button class="btn small danger" data-del="${i.id}">Hapus</button>`:''}</td></tr>`).join('')}
      </tbody></table>` : '<p class="empty">Belum ada data.</p>';
    document.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => form(items.find(i=>i.id==b.dataset.edit)));
    document.querySelectorAll('[data-detail]').forEach(b => b.onclick = () => cfg.detail(items.find(i=>i.id==b.dataset.detail)));
    document.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
      if (!confirm('Hapus data ini?')) return;
      try { await api(cfg.endpoint+'/'+b.dataset.del,{method:'DELETE'}); bust(...(cfg.bust||[])); crudPage(cfg); }
      catch(e){ alert(e.message); } });
    if (cfg.bindRows) cfg.bindRows(items, () => crudPage(cfg));
  };
  const form = (item=null) => {
    const fields = cfg.fields.filter(f => !f.onlyCreate || !item);
    const back = openModal((item?'Edit ':'Tambah ')+cfg.title, `
      <form id="crud-form"><div class="form-grid">${fields.map(f =>
        fieldHtml(f, item ? item[f.name] : f.default, opts)).join('')}</div>
      <div class="modal-actions"><button type="button" class="btn" id="m-cancel">Batal</button>
      <button class="btn primary">Simpan</button></div></form>`);
    $('#m-cancel', back).onclick = () => back.remove();
    $('#crud-form', back).onsubmit = async e => { e.preventDefault();
      const body = {};
      fields.forEach(f => { if (f.disabled) return;
        let v = new FormData(e.target).get(f.name);
        if (v === '') v = null;
        if (f.type === 'number' && v !== null) v = Number(v);
        body[f.name] = v; });
      if (cfg.prepare) cfg.prepare(body, item);
      try {
        if (item) await api(cfg.endpoint+'/'+item.id,{method:'PUT',body});
        else await api(cfg.endpoint,{method:'POST',body});
        bust(...(cfg.bust||[])); back.remove(); crudPage(cfg);
      } catch(err){ alert(err.message); } };
  };
  const add = $('#btn-add'); if (add) add.onclick = () => form();
  const q = $('#q'); if (q) q.oninput = draw;
  draw();
}
const optMembers = async () => ({member_id:(await load('members','/members')).map(m=>({value:m.id,label:m.member_number+' · '+m.name}))});
const optRombongan = async () => ({rombongan_id:(await load('rombongan','/rombongan')).map(r=>({value:r.id,label:r.name}))});
const optPartners = async () => ({partner_id:(await load('partners','/partners')).map(p=>({value:p.id,label:p.name+' ('+(TIER[p.tier]||p.tier)+')'}))});
const mergeOpts = async (...fns) => Object.assign({}, ...await Promise.all(fns.map(f=>f())));
const selOpts = obj => Object.entries(obj).map(([value,label])=>({value,label}));
const badge = (txt, cls='') => `<span class="badge ${cls}">${esc(txt)}</span>`;

/* ---------- Halaman ---------- */
const PAGES = {};

PAGES.dashboard = async () => {
  const main = $('#main');
  try {
    if (can('super_admin','pimpinan','mitra_lintas_sektor')) {
      const s = (await api('/dashboard/summary')).data;
      const kv = obj => Object.entries(obj||{}).map(([k,v]) =>
        `<tr><td>${esc(RISK[k]||TIER[k]||k)}</td><td><b>${v}</b></td></tr>`).join('') || '<tr><td colspan="2" class="empty">Belum ada data</td></tr>';
      main.innerHTML = head(me.role==='mitra_lintas_sektor' ? 'Laporan Program Istithoah Center' : 'Dashboard',
          me.role==='pimpinan' ? 'Ringkasan agregat Istithoah Center untuk Pimpinan, tanpa detail member.' : 'Ringkasan agregat Istithoah Center')
        + `<div id="sholat-main"></div>
        <div class="grid stats">
          <div class="stat"><div class="num">${s.members}</div><div class="lbl">Member</div></div>
          <div class="stat"><div class="num">${s.rombongan}</div><div class="lbl">Rombongan</div></div>
          <div class="stat gold"><div class="num">${s.belum_berombongan}</div><div class="lbl">Belum Berombongan</div></div>
          <div class="stat"><div class="num">${s.rujukan_belum_selesai}</div><div class="lbl">Rujukan Belum Selesai</div></div>
          ${can('super_admin','pimpinan') ? `<div class="stat"><div class="num">${rp(s.tagihan.lunas)}</div><div class="lbl">Tagihan Lunas</div></div>
          <div class="stat gold"><div class="num">${rp(s.tagihan.belum_dibayar)}</div><div class="lbl">Tagihan Belum Dibayar</div></div>` : ''}
        </div>
        <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr));margin-top:1rem">
          <div class="card"><h3>Tingkat Risiko</h3><table>${kv(s.risiko)}</table></div>
          <div class="card"><h3>Estimasi Tahun Berangkat</h3><table>${kv(s.estimasi_berangkat)}</table></div>
          <div class="card"><h3>Mitra per Tingkat</h3><table>${kv(s.mitra_per_tingkat)}</table></div>
        </div>
        <div class="pillar-grid">${Object.entries(PILLARS).map(([k,v]) =>
          `<div class="pillar" style="background:${PILLAR_COLORS[k]}"><b>${esc(v.split(' — ')[0])}</b><span>${esc(v.split(' — ')[1])}</span></div>`).join('')}</div>`;
      renderSholat($('#sholat-main'), true);
    } else if (can('wali_kelas')) {
      const [members, romb, sessions] = await Promise.all([load('members','/members'), load('rombongan','/rombongan'), load('sessions','/sessions')]);
      main.innerHTML = head('Dashboard','Selamat datang, '+esc(me.name))
        + statsHtml([[members.length,'Member'],[romb.length,'Rombongan'],
            [members.filter(m=>m.risk_level==='tinggi').length,'Risiko Tinggi'],
            [sessions.filter(s=>new Date(s.starts_at)>=new Date()).length,'Pertemuan Mendatang']])
        + jadwalList(sessions);
    } else { /* tenaga_kesehatan & mitra_fasyankes */
      const [queue, refs] = await Promise.all([load('queue','/queue'), load('referrals','/referrals')]);
      main.innerHTML = head('Dashboard','Selamat datang, '+esc(me.name))
        + `<div id="sholat-main"></div>`
        + statsHtml([[queue.filter(q=>q.status!=='selesai'&&q.status!=='batal').length,'Antrean Aktif'],
            [refs.filter(r=>!['selesai','batal'].includes(r.status)).length,'Rujukan Belum Selesai']]);
      renderSholat($('#sholat-main'), true);
    }
  } catch(e){ fail(e); }
};
const statsHtml = arr => `<div class="grid stats">${arr.map(([n,l],i)=>
  `<div class="stat ${i%2?'gold':''}"><div class="num">${n}</div><div class="lbl">${l}</div></div>`).join('')}</div>`;
const jadwalList = sessions => `<div class="card"><h3>Jadwal Terdekat</h3>${
  sessions.filter(s=>new Date(s.starts_at)>=new Date(Date.now()-864e5)).slice(0,8)
    .map(s=>`<p><b>${esc(s.title)}</b> · ${tglJam(s.starts_at)} · ${esc(s.location||'')}</p>`).join('')
  || '<p class="empty">Belum ada jadwal.</p>'}</div>`;

PAGES.member = () => crudPage({
  title:'Member', sub:'Calon jemaah peserta pembinaan', endpoint:'/members', bust:['members'],
  canCreate: can('super_admin','wali_kelas'), canEdit: can('super_admin','wali_kelas'),
  canDelete: can('super_admin'), options: optRombongan,
  columns:[
    {label:'No. Peserta', render:m=>'<b>'+esc(m.member_number)+'</b>'},
    {label:'Nama', name:'name'}, {label:'Kecamatan', name:'kecamatan'},
    {label:'Rombongan', render:m=>esc(m.rombongan?.name||'Belum berombongan')},
    {label:'Risiko', render:m=>badge(RISK[m.risk_level]||m.risk_level, m.risk_level==='tinggi'?'red':m.risk_level==='sedang'?'gold':'')},
    {label:'Kartu', render:m=>badge(CARD[m.card_status]||m.card_status, m.card_status==='sudah'?'':m.card_status==='perlu_cetak_ulang'?'red':'gray')},
  ],
  fields:[
    {name:'name',label:'Nama lengkap',required:true},{name:'portion_number',label:'Nomor porsi'},
    {name:'whatsapp',label:'WhatsApp'},{name:'email',label:'Email',type:'email'},
    {name:'kecamatan',label:'Kecamatan'},{name:'kbihu',label:'KBIHU'},
    {name:'risk_level',label:'Tingkat risiko',type:'select',options:selOpts(RISK)},
    {name:'estimated_departure_year',label:'Estimasi tahun berangkat',type:'number'},
    {name:'rombongan_id',label:'Rombongan',type:'select'},
    {name:'card_status',label:'Status kartu',type:'select',options:selOpts(CARD)},
    {name:'status',label:'Status member',type:'select',options:selOpts({aktif:'Aktif',nonaktif:'Nonaktif'})},
  ],
  detail: m => openModal('Detail Member', `
    <div class="ic-card"><div><small>ISTITHOAH CENTER · SALAM TANGAN MELESAT</small>
      <div class="num">${esc(m.member_number)}</div></div>
      <div><div class="nm">${esc(m.name)}</div>
      <small>${esc(m.rombongan?.name||'Belum berombongan')} · Berlaku s.d. ${tgl(m.card_valid_until)}</small></div></div>
    <table style="margin-top:1rem">
      <tr><td>Nomor porsi</td><td>${esc(m.portion_number||'—')}</td></tr>
      <tr><td>WhatsApp</td><td>${esc(m.whatsapp||'—')}</td></tr>
      <tr><td>Kecamatan / KBIHU</td><td>${esc(m.kecamatan||'—')} / ${esc(m.kbihu||'—')}</td></tr>
      <tr><td>Risiko</td><td>${esc(RISK[m.risk_level]||m.risk_level)}</td></tr>
      <tr><td>Estimasi berangkat</td><td>${esc(m.estimated_departure_year||'—')}</td></tr>
      <tr><td>Status kartu</td><td>${esc(CARD[m.card_status]||m.card_status)}</td></tr></table>
    <p><button class="btn" onclick="window.print()">Cetak Kartu</button></p>`),
});

PAGES.rombongan = () => crudPage({
  title:'Rombongan', sub:'Kelompok belajar dengan wali kelas', endpoint:'/rombongan', bust:['rombongan'],
  canCreate:true, canEdit:true, canDelete:can('super_admin'),
  columns:[{label:'Nama',name:'name'},{label:'Kode',name:'code'},{label:'Wali Kelas',name:'wali_kelas'},
    {label:'Kecamatan',name:'kecamatan'},{label:'KBIHU',name:'kbihu'},
    {label:'Peserta',render:r=>`${r.members?.length??0}${r.capacity?' / '+r.capacity:''}`},
    {label:'Status',render:r=>badge(r.status)}],
  fields:[{name:'name',label:'Nama rombongan',required:true},{name:'code',label:'Kode'},
    {name:'wali_kelas',label:'Wali kelas'},{name:'kecamatan',label:'Kecamatan'},{name:'kbihu',label:'KBIHU'},
    {name:'estimated_departure_year',label:'Estimasi tahun berangkat',type:'number'},
    {name:'capacity',label:'Kapasitas',type:'number',min:1},{name:'schedule',label:'Hari & jam'},
    {name:'location',label:'Lokasi'},{name:'status',label:'Status',type:'select',options:selOpts({aktif:'Aktif',nonaktif:'Nonaktif'})}],
});

PAGES.kelas = () => crudPage({
  title:'Kelas', sub:'Kelas paket empat pilar & kelas intensif', endpoint:'/classes', bust:['classes'],
  canCreate:true, canEdit:true, canDelete:can('super_admin'), options:optRombongan,
  extra:`<div class="pillar-grid" style="margin-bottom:1rem">${Object.entries(PILLARS).map(([k,v]) =>
    `<div class="pillar" style="background:${PILLAR_COLORS[k]}"><b>Kelas ${esc(v.split(' — ')[0])}</b><span>${esc(v.split(' — ')[1])}</span></div>`).join('')}</div>`,
  columns:[{label:'Nama',name:'name'},
    {label:'Jenis',render:c=>badge(c.type==='intensif'?'Intensif':'Paket', c.type==='intensif'?'gold':'')},
    {label:'Pilar',render:c=>esc(PILLARS[c.pillar]||c.focus||'—')},{label:'Pengampu',name:'mentor'},
    {label:'Peserta',render:c=>c.members?.length??0},{label:'Jadwal',name:'schedule'},{label:'Lokasi',name:'location'}],
  fields:[{name:'name',label:'Nama kelas',required:true},
    {name:'type',label:'Jenis',type:'select',options:selOpts({paket:'Kelas Paket',intensif:'Kelas Intensif'})},
    {name:'pillar',label:'Paket pilar',type:'select',options:selOpts(PILLARS)},
    {name:'focus',label:'Fokus intensif (mis. hipertensi)'},{name:'mentor',label:'Pengampu'},
    {name:'rombongan_id',label:'Rombongan',type:'select'},
    {name:'capacity',label:'Kapasitas',type:'number',min:1},{name:'schedule',label:'Hari & jam'},
    {name:'location',label:'Lokasi'},{name:'status',label:'Status',type:'select',options:selOpts({aktif:'Aktif',nonaktif:'Nonaktif'})}],
});

PAGES.jadwal = () => crudPage({
  title:'Jadwal Pertemuan', sub:'Siklus 12 pertemuan empat paket kelas', endpoint:'/sessions', bust:['sessions'],
  canCreate:true, canEdit:true, canDelete:can('super_admin'),
  options: async () => ({class_id:(await load('classes','/classes')).map(c=>({value:c.id,label:c.name}))}),
  columns:[{label:'Ke',name:'sequence'},{label:'Pertemuan',name:'title'},
    {label:'Pilar',render:s=>esc(PILLARS[s.pillar]||s.pillar||'—')},{label:'Pengisi',name:'instructor'},
    {label:'Waktu',render:s=>tglJam(s.starts_at)},{label:'Lokasi',name:'location'},
    {label:'Status',render:s=>badge(s.status)}],
  fields:[{name:'class_id',label:'Kelas',type:'select',required:true},
    {name:'sequence',label:'Pertemuan ke-',type:'number',min:1},
    {name:'pillar',label:'Paket pilar',type:'select',options:selOpts(PILLARS)},
    {name:'title',label:'Judul pertemuan',required:true},{name:'instructor',label:'Pengisi'},
    {name:'starts_at',label:'Mulai',type:'datetime-local'},{name:'location',label:'Lokasi'},
    {name:'status',label:'Status',type:'select',options:selOpts({terjadwal:'Terjadwal',selesai:'Selesai',batal:'Batal'})}],
});

PAGES.absensi = async () => {
  const main = $('#main');
  try {
    const sessions = await load('sessions','/sessions');
    main.innerHTML = head('Absensi','Scan QR IC Card atau input nomor peserta manual')
      + `<div class="card"><form id="att-form"><div class="form-grid">
        <div><label>Pertemuan</label><select name="session_id" required>
          ${sessions.map(s=>`<option value="${s.id}">${esc(s.title)} · ${tglJam(s.starts_at)}</option>`).join('')}</select></div>
        <div><label>Nomor peserta (isi QR)</label><input name="member_number" placeholder="IC-2027-0001" required></div>
        <div><label>Status</label><select name="status">
          ${Object.entries({hadir:'Hadir',izin:'Izin',sakit:'Sakit',tidak_hadir:'Tidak Hadir'})
            .map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></div></div>
        <p><button class="btn primary">Catat Kehadiran</button></p><div id="att-msg"></div></form></div>
        <div class="card"><h3>Kehadiran Terakhir</h3><div class="table-wrap" id="att-list"></div></div>`;
    const draw = async () => {
      const list = rows(await api('/attendance'));
      $('#att-list').innerHTML = list.length ? `<table><tr><th>Member</th><th>Pertemuan</th><th>Status</th><th>Waktu</th></tr>
        ${list.map(a=>`<tr><td>${esc(a.member?.member_number)} · ${esc(a.member?.name)}</td>
        <td>${esc(a.session?.title)}</td><td>${badge(a.status)}</td><td>${tglJam(a.checked_in_at)}</td></tr>`).join('')}</table>`
        : '<p class="empty">Belum ada absensi.</p>';
    };
    draw();
    $('#att-form').onsubmit = async e => { e.preventDefault();
      const f = new FormData(e.target);
      try { const d = await api('/attendance/qr',{method:'POST',body:{
          session_id:Number(f.get('session_id')), member_number:f.get('member_number'), status:f.get('status')}});
        $('#att-msg').innerHTML = `<div class="ok-box">Tercatat: ${esc(d.data.member?.name)} — ${esc(d.data.status)}.</div>`;
        e.target.member_number.value=''; draw();
      } catch(err){ $('#att-msg').innerHTML = `<div class="error-box">${esc(err.message)}</div>`; } };
  } catch(e){ fail(e); }
};

PAGES.rapor = () => crudPage({
  title:'Rapor Kesiapan', sub:'Nilai 0–100 per pilar; bersifat edukatif, penetapan istitha\'ah resmi kewenangan pemerintah',
  endpoint:'/report-cards', bust:['report-cards'],
  canCreate:true, canEdit:true, canDelete:can('super_admin'), options:optMembers,
  columns:[{label:'Member',render:r=>esc(r.member?.name||r.member_id)},{label:'Periode',name:'period'},
    {label:"WAL 'AAFIYAH",name:'score_wal_aafiyah'},{label:'BILBAROKAH',name:'score_bilbarokah'},
    {label:'FII AMANILLAH',name:'score_fii_amanillah'},{label:'AL MABRUR',name:'score_al_mabrur'},
    {label:'Rekomendasi',name:'recommendation'}],
  fields:[{name:'member_id',label:'Member',type:'select',required:true},
    {name:'period',label:'Periode (mis. 2027-S1)',required:true},
    {name:'assessed_at',label:'Tanggal penilaian',type:'date'},
    {name:'score_wal_aafiyah',label:"WAL 'AAFIYAH (0–100)",type:'number',min:0,max:100},
    ...(can('super_admin','wali_kelas') ? [
      {name:'score_bilbarokah',label:'BILBAROKAH (0–100)',type:'number',min:0,max:100},
      {name:'score_fii_amanillah',label:'FII AMANILLAH (0–100)',type:'number',min:0,max:100},
      {name:'score_al_mabrur',label:'AL MABRUR (0–100)',type:'number',min:0,max:100}] : []),
    {name:'recommendation',label:'Rekomendasi',type:'select',
      options:selOpts({reguler:'Reguler',remedial:'Remedial',intensif:'Intensif',rujukan:'Rujukan'})},
    {name:'assessor',label:'Penilai'},{name:'notes',label:'Catatan pendamping',type:'textarea'}],
});

PAGES.antrean = () => crudPage({
  title:'Antrean & Janji Layanan', endpoint:'/queue', bust:['queue'],
  canCreate: can('super_admin','tenaga_kesehatan'), canEdit:true, canDelete:can('super_admin'),
  options: () => mergeOpts(optMembers, optPartners),
  columns:[{label:'No.',name:'queue_number'},{label:'Member',render:q=>esc(q.member?.name||q.member_id)},
    {label:'Layanan',name:'service_type'},{label:'Tanggal',render:q=>tgl(q.scheduled_date)},
    {label:'Sesi',name:'session_time'},{label:'Lokasi',render:q=>esc(q.partner?.name||q.location||'—')},
    {label:'Status',render:q=>badge(q.status, q.status==='selesai'?'':q.status==='batal'?'red':'gold')}],
  fields:[{name:'member_id',label:'Member',type:'select',required:true},
    {name:'service_type',label:'Jenis layanan',type:'select',required:true,options:selOpts({
      ckg:'Cek Kesehatan Gratis (CKG)',konsultasi_kesehatan:'Konsultasi Kesehatan',bpjs:'Aktivasi/Verifikasi BPJS',
      gizi:'Konsultasi Gizi',psikologi:'Konsultasi Psikologi',lainnya:'Lainnya'})},
    {name:'partner_id',label:'Mitra fasyankes',type:'select'},
    {name:'scheduled_date',label:'Tanggal',type:'date',required:true},
    {name:'session_time',label:'Jam/sesi'},{name:'location',label:'Lokasi'},
    {name:'status',label:'Status',type:'select',options:selOpts({terdaftar:'Terdaftar',dipanggil:'Dipanggil',
      dilayani:'Dilayani',selesai:'Selesai',batal:'Batal',tidak_hadir:'Tidak Hadir'})}],
});

PAGES.rujukan = () => crudPage({
  title:'Rujukan Berjenjang', sub:'Praktek dokter → klinik → RS pusat rujukan', endpoint:'/referrals', bust:['referrals'],
  canCreate: can('super_admin','tenaga_kesehatan'), canEdit:true, canDelete:can('super_admin'),
  options: () => mergeOpts(optMembers, optPartners),
  columns:[{label:'Member',render:r=>esc(r.member?.name||r.member_id)},
    {label:'Tujuan',render:r=>esc(r.partner?.name||r.partner_id)},
    {label:'Kategori',name:'reason_category'},{label:'Tgl Rujuk',render:r=>tgl(r.referred_at)},
    {label:'Jadwal',render:r=>tglJam(r.scheduled_at)},
    {label:'Status',render:r=>badge(r.status, r.status==='selesai'?'':r.status==='batal'?'red':'gold')}],
  fields:[{name:'member_id',label:'Member',type:'select',required:true},
    {name:'partner_id',label:'Mitra tujuan',type:'select',required:true},
    {name:'origin',label:'Asal rujukan'},{name:'reason_category',label:'Kategori alasan (tanpa diagnosis rinci)'},
    {name:'referred_at',label:'Tanggal rujuk',type:'date'},
    {name:'scheduled_at',label:'Jadwal kunjungan',type:'datetime-local'},
    {name:'status',label:'Status',type:'select',options:selOpts({dibuat:'Dibuat',terjadwal:'Terjadwal',
      selesai:'Selesai',tindak_lanjut:'Tindak Lanjut',batal:'Batal'})},
    {name:'result',label:'Hasil/tindak lanjut',type:'textarea'},{name:'pic',label:'PIC'}],
});

PAGES.mitra = () => crudPage({
  title:'Mitra Fasyankes', sub:'Tiga tingkat: RS pusat rujukan, klinik, praktek dokter mandiri',
  endpoint:'/partners', bust:['partners'],
  canCreate: can('super_admin'), canEdit: can('super_admin'), canDelete: can('super_admin'),
  columns:[{label:'Nama',name:'name'},{label:'Tingkat',render:p=>badge(TIER[p.tier]||p.tier)},
    {label:'Kecamatan',name:'kecamatan'},{label:'PIC',name:'pic'},{label:'Telepon/WA',name:'phone'},
    {label:'Kerja Sama',render:p=>badge(p.cooperation_status, p.cooperation_status==='aktif'?'':'gold')}],
  fields:[{name:'name',label:'Nama mitra',required:true},
    {name:'tier',label:'Tingkat',type:'select',required:true,options:selOpts(TIER)},
    {name:'address',label:'Alamat'},{name:'kecamatan',label:'Kecamatan'},
    {name:'pic',label:'PIC'},{name:'phone',label:'Telepon/WhatsApp'},
    {name:'services',label:'Layanan/poli',type:'textarea'},{name:'service_hours',label:'Jam layanan'},
    {name:'cooperation_status',label:'Status kerja sama',type:'select',
      options:selOpts({calon:'Calon Mitra',pembahasan:'Dalam Pembahasan',aktif:'Aktif',nonaktif:'Nonaktif'})},
    {name:'notes',label:'Catatan',type:'textarea'}],
});

PAGES.keuangan = async () => {
  const main = $('#main');
  main.innerHTML = head('Keuangan','Tagihan member, QRIS Sumopod, dan transaksi')
    + `<div class="tabs"><button data-t="tagihan" class="active">Tagihan</button>
       <button data-t="transaksi">Transaksi</button></div><div id="keu"></div>`;
  const show = t => { document.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('active',b.dataset.t===t));
    t==='tagihan' ? keuTagihan() : keuTransaksi(); };
  document.querySelectorAll('[data-t]').forEach(b => b.onclick = () => show(b.dataset.t));
  show('tagihan');
};
async function keuTagihan() {
  const el = $('#keu'); el.innerHTML = '<p class="empty">Memuat…</p>';
  try {
    const [invoices, members] = await Promise.all([rows(await api('/invoices')), load('members','/members')]);
    el.innerHTML = `<div class="grid stats">
      <div class="stat"><div class="num">${rp(invoices.reduce((a,i)=>a+ +i.total,0))}</div><div class="lbl">Total Tagihan</div></div>
      <div class="stat"><div class="num">${rp(invoices.filter(i=>i.status==='lunas').reduce((a,i)=>a+ +i.total,0))}</div><div class="lbl">Lunas</div></div>
      <div class="stat gold"><div class="num">${rp(invoices.filter(i=>i.status!=='lunas').reduce((a,i)=>a+ +i.total,0))}</div><div class="lbl">Belum Dibayar</div></div></div>
      <p style="margin-top:1rem"><button class="btn primary" id="inv-add">+ Buat Tagihan</button></p>
      <div class="card"><div class="table-wrap">${invoices.length?`<table>
        <tr><th>Invoice</th><th>Member</th><th>Total</th><th>Jatuh Tempo</th><th>Status</th><th></th></tr>
        ${invoices.map(i=>`<tr><td><b>${esc(i.invoice_number)}</b></td><td>${esc(i.member?.name||i.member_id)}</td>
          <td>${rp(i.total)}</td><td>${tgl(i.due_date)}</td>
          <td>${badge(i.status, i.status==='lunas'?'':'gold')}</td>
          <td style="white-space:nowrap">${i.status!=='lunas'?`<button class="btn small gold" data-qris="${i.id}">Bayar via QRIS</button>
            <button class="btn small" data-paid="${i.id}">Tandai Lunas</button>`:''}</td></tr>`).join('')}</table>`
        :'<p class="empty">Belum ada tagihan.</p>'}</div></div>
      <p style="color:var(--muted)">Tarif: IC Card baru ${rp(25000)}, perpanjangan ${rp(15000)} (dibayar member melalui RS PMC);
      registration fee ${rp(10000)} dan referral fee 1,5% dibayar RS PMC kepada Cahaya Cita Foundation.
      Harga paket kelas belum ditetapkan tim.</p>`;
    $('#inv-add').onclick = () => {
      const back = openModal('Buat Tagihan', `<form id="inv-form"><div class="form-grid">
        <div><label>Member</label><select name="member_id" required>
          ${members.map(m=>`<option value="${m.id}">${esc(m.member_number)} · ${esc(m.name)}</option>`).join('')}</select></div>
        <div><label>Komponen</label><select name="komponen">
          <option value="ic_card_baru">IC Card baru — ${rp(25000)}</option>
          <option value="ic_card_perpanjangan">IC Card perpanjangan — ${rp(15000)}</option>
          <option value="paket_kelas">Paket kelas (harga belum ditetapkan)</option>
          <option value="lainnya">Lainnya</option></select></div>
        <div><label>Total (Rp)</label><input name="total" type="number" min="0" value="25000" required></div>
        <div><label>Jatuh tempo</label><input name="due_date" type="date"></div>
        <div><label>Catatan</label><input name="notes"></div></div>
        <div class="modal-actions"><button type="button" class="btn" id="m-cancel">Batal</button>
        <button class="btn primary">Simpan</button></div></form>`);
      $('#m-cancel',back).onclick = () => back.remove();
      const form = $('#inv-form',back);
      form.komponen.onchange = () => { form.total.value =
        {ic_card_baru:25000, ic_card_perpanjangan:15000}[form.komponen.value] ?? ''; };
      form.onsubmit = async e => { e.preventDefault(); const f = new FormData(form);
        try { await api('/invoices',{method:'POST',body:{member_id:Number(f.get('member_id')),
          total:Number(f.get('total')), due_date:f.get('due_date')||null, notes:f.get('notes')||null,
          components:[{type:f.get('komponen'),amount:Number(f.get('total'))}]}});
          back.remove(); keuTagihan();
        } catch(err){ alert(err.message); } };
    };
    document.querySelectorAll('[data-qris]').forEach(b => b.onclick = async () => {
      try { const d = await api(`/invoices/${b.dataset.qris}/pay-qris`,{method:'POST'});
        if (d.data.payment_link_url) window.open(d.data.payment_link_url,'_blank');
        else alert('Tautan pembayaran belum tersedia. Periksa Pengaturan — Sumopod Payment.');
      } catch(e){ alert(e.message); } });
    document.querySelectorAll('[data-paid]').forEach(b => b.onclick = async () => {
      if (!confirm('Tandai tagihan ini lunas manual?')) return;
      try { await api('/invoices/'+b.dataset.paid,{method:'PUT',body:{status:'lunas'}}); keuTagihan(); }
      catch(e){ alert(e.message); } });
  } catch(e){ el.innerHTML = `<div class="error-box">${esc(e.message)}</div>`; }
}
async function keuTransaksi() {
  const el = $('#keu'); el.innerHTML = '<p class="empty">Memuat…</p>';
  try {
    const trx = rows(await api('/transactions'));
    el.innerHTML = `<p><button class="btn primary" id="trx-add">+ Catat Transaksi</button></p>
      <div class="card"><div class="table-wrap">${trx.length?`<table>
      <tr><th>Tanggal</th><th>Jenis</th><th>Member</th><th>Keterangan</th><th>Jumlah</th></tr>
      ${trx.map(t=>`<tr><td>${tgl(t.occurred_at||t.created_at)}</td><td>${badge(t.type)}</td>
        <td>${esc(t.member?.name||'—')}</td><td>${esc(t.description||'')}</td>
        <td>${t.direction==='keluar'?'−':'+'} ${rp(t.amount)}</td></tr>`).join('')}</table>`
      :'<p class="empty">Belum ada transaksi.</p>'}</div></div>`;
    $('#trx-add').onclick = () => {
      const back = openModal('Catat Transaksi', `<form id="trx-form"><div class="form-grid">
        <div><label>Jenis</label><select name="type">
          ${Object.entries({paket_kelas:'Paket Kelas',ic_card:'IC Card',registration_fee:'Registration Fee (dari RS PMC)',
            referral_fee:'Referral Fee (dari RS PMC)',subsidi:'Subsidi',lainnya:'Lainnya'})
            .map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></div>
        <div><label>Jumlah (Rp)</label><input name="amount" type="number" required></div>
        <div><label>Arah</label><select name="direction"><option value="masuk">Masuk</option><option value="keluar">Keluar</option></select></div>
        <div><label>Tanggal</label><input name="occurred_at" type="date"></div>
        <div><label>Keterangan</label><input name="description"></div></div>
        <div class="modal-actions"><button type="button" class="btn" id="m-cancel">Batal</button>
        <button class="btn primary">Simpan</button></div></form>`);
      $('#m-cancel',back).onclick = () => back.remove();
      $('#trx-form',back).onsubmit = async e => { e.preventDefault(); const f = new FormData(e.target);
        try { await api('/transactions',{method:'POST',body:{type:f.get('type'),amount:Number(f.get('amount')),
          direction:f.get('direction'),occurred_at:f.get('occurred_at')||null,description:f.get('description')||null}});
          back.remove(); keuTransaksi();
        } catch(err){ alert(err.message); } };
    };
  } catch(e){ el.innerHTML = `<div class="error-box">${esc(e.message)}</div>`; }
}

PAGES.pengingat = async () => {
  const main = $('#main'); main.innerHTML = head('Pengingat WhatsApp','Kirim pengingat lewat wa.me; OTP & notifikasi otomatis memakai Starsender')
    + '<div class="card"><div id="rem"><p class="empty">Memuat…</p></div></div>';
  try {
    const [sessions, members] = await Promise.all([load('sessions','/sessions'), load('members','/members')]);
    const upcoming = sessions.filter(s => new Date(s.starts_at) >= new Date()).slice(0,5);
    const wa = (num, text) => num ? `https://wa.me/${String(num).replace(/\D/g,'').replace(/^0/,'62')}?text=${encodeURIComponent(text)}` : null;
    $('#rem').innerHTML = (upcoming.length ? upcoming.map(s => `
      <h3>${esc(s.title)} · ${tglJam(s.starts_at)}</h3>
      ${members.filter(m=>m.whatsapp).slice(0,20).map(m => `<p>${esc(m.name)}
        <a class="btn small" target="_blank" rel="noopener" href="${wa(m.whatsapp,
          `Assalamu'alaikum ${m.name}, pengingat pertemuan Istithoah Center: ${s.title}, ${tglJam(s.starts_at)} di ${s.location||'RS PMC'}. Salam Tangan Melesat.`)}">Kirim WA</a></p>`).join('')
        || '<p class="empty">Belum ada member dengan nomor WhatsApp.</p>'}`).join('')
      : '<p class="empty">Belum ada pertemuan mendatang.</p>');
  } catch(e){ fail(e); }
};

PAGES.hakakses = async () => {
  const main = $('#main');
  main.innerHTML = head('Hak Akses','Akun pengguna per peran — khusus Super Admin',
    '<button class="btn primary" id="user-add">+ Buat Akun</button>') + '<div id="users"><p class="empty">Memuat…</p></div>';
  let users = [], members = [], partners = [];
  try { [users, members, partners] = await Promise.all([
    rows(await api('/admin/users')), load('members','/members'), load('partners','/partners')]); }
  catch(e){ return fail(e); }
  $('#users').innerHTML = Object.entries(ROLES).map(([role,label]) => {
    const list = users.filter(u => u.role === role);
    return `<div class="card"><h3>${label} <span class="badge gray">${list.length} akun · ${list.filter(u=>u.is_active).length} aktif</span></h3>
      ${list.length ? `<div class="table-wrap"><table><tr><th>Nama</th><th>Email</th><th>WhatsApp</th><th>Status</th><th></th></tr>
        ${list.map(u=>`<tr><td>${esc(u.name)}${u.institution?' · '+esc(u.institution):''}</td><td>${esc(u.email)}</td>
          <td>${esc(u.whatsapp||'—')}</td><td>${badge(u.is_active?'Aktif':'Nonaktif', u.is_active?'':'red')}</td>
          <td style="white-space:nowrap"><button class="btn small" data-uedit="${u.id}">Edit</button>
          <button class="btn small danger" data-udel="${u.id}">Hapus</button></td></tr>`).join('')}</table></div>`
      : '<p class="empty">Belum ada akun.</p>'}</div>`;
  }).join('');
  const form = (u=null) => {
    const back = openModal(u?'Edit Akun':'Buat Akun', `<form id="u-form"><div class="form-grid">
      <div><label>Nama</label><input name="name" required value="${esc(u?.name||'')}"></div>
      <div><label>Email login</label><input name="email" type="email" required value="${esc(u?.email||'')}"></div>
      <div><label>${u?'Password baru (kosongkan bila tetap)':'Password awal'}</label>
        <input name="password" type="password" ${u?'':'required'} minlength="8" autocomplete="new-password"></div>
      <div><label>Peran</label><select name="role">${Object.entries(ROLES).map(([v,l]) =>
        `<option value="${v}" ${u?.role===v?'selected':''}>${l}</option>`).join('')}</select></div>
      <div><label>WhatsApp</label><input name="whatsapp" value="${esc(u?.whatsapp||'')}"></div>
      <div><label>Instansi (Mitra Lintas Sektor)</label><input name="institution" value="${esc(u?.institution||'')}"></div>
      <div><label>Terhubung ke member</label><select name="member_id"><option value="">—</option>
        ${members.map(m=>`<option value="${m.id}" ${u?.member_id===m.id?'selected':''}>${esc(m.member_number)} · ${esc(m.name)}</option>`).join('')}</select></div>
      <div><label>Terhubung ke mitra</label><select name="partner_id"><option value="">—</option>
        ${partners.map(p=>`<option value="${p.id}" ${u?.partner_id===p.id?'selected':''}>${esc(p.name)}</option>`).join('')}</select></div>
      <div><label>Status</label><select name="is_active">
        <option value="1" ${!u||u.is_active?'selected':''}>Aktif</option>
        <option value="0" ${u&&!u.is_active?'selected':''}>Nonaktif</option></select></div></div>
      <div class="modal-actions"><button type="button" class="btn" id="m-cancel">Batal</button>
      <button class="btn primary">Simpan</button></div></form>`);
    $('#m-cancel',back).onclick = () => back.remove();
    $('#u-form',back).onsubmit = async e => { e.preventDefault(); const f = new FormData(e.target);
      const body = {name:f.get('name'),email:f.get('email'),role:f.get('role'),
        whatsapp:f.get('whatsapp')||null,institution:f.get('institution')||null,
        member_id:f.get('member_id')?Number(f.get('member_id')):null,
        partner_id:f.get('partner_id')?Number(f.get('partner_id')):null,
        is_active:f.get('is_active')==='1'};
      if (f.get('password')) body.password = f.get('password');
      try { u ? await api('/admin/users/'+u.id,{method:'PUT',body})
              : await api('/admin/users',{method:'POST',body});
        back.remove(); PAGES.hakakses();
      } catch(err){ alert(err.message); } };
  };
  $('#user-add').onclick = () => form();
  document.querySelectorAll('[data-uedit]').forEach(b => b.onclick = () => form(users.find(u=>u.id==b.dataset.uedit)));
  document.querySelectorAll('[data-udel]').forEach(b => b.onclick = async () => {
    if (!confirm('Hapus akun ini?')) return;
    try { await api('/admin/users/'+b.dataset.udel,{method:'DELETE'}); PAGES.hakakses(); }
    catch(e){ alert(e.message); } });
};

const SETTING_TABS = [
  ['umum','Umum',[['nama_program','Nama program'],['whatsapp_sekretariat','WhatsApp sekretariat'],
    ['email_sekretariat','Email sekretariat'],['alamat_sekretariat','Alamat sekretariat']]],
  ['sso_google','SSO',[['client_id','Google Client ID (Web application)']]],
  ['starsender','Starsender Notif',[['api_key','Device API Key','password'],['device','Nama device']]],
  ['email_smtp','Email SMTP',[['host','Host SMTP'],['port','Port'],['username','Username'],
    ['password','Password SMTP','password'],['from_name','Nama pengirim'],['from_email','Email pengirim']]],
  ['sumopod_payment','Sumopod Payment',[['mode','Mode (sandbox/live)'],['api_key','API Key','password']]],
  ['tarif','Tarif',[['ic_card_new','IC Card baru (Rp)','number'],['ic_card_renewal','IC Card perpanjangan (Rp)','number'],
    ['registration_fee','Registration fee (Rp)','number'],['referral_fee_percent','Referral fee (%)','number'],
    ['class_package_price','Harga paket kelas (Rp) — kosong = belum ditetapkan','number']]],
];
PAGES.pengaturan = async () => {
  const main = $('#main');
  main.innerHTML = head('Pengaturan','Khusus Super Admin; kunci rahasia tampil ter-mask')
    + `<div class="tabs">${SETTING_TABS.map(([k,l],i)=>
        `<button data-st="${k}" class="${i===0?'active':''}">${l}</button>`).join('')}
       <button data-st="audit">Jejak Audit</button></div><div id="set-body"><p class="empty">Memuat…</p></div>`;
  let settings = {};
  try { settings = (await api('/admin/settings')).data; } catch(e){ return fail(e); }
  const show = key => {
    document.querySelectorAll('[data-st]').forEach(b=>b.classList.toggle('active',b.dataset.st===key));
    if (key === 'audit') return showAudit();
    const [,label,fields] = SETTING_TABS.find(t=>t[0]===key);
    const val = settings[key] || {};
    $('#set-body').innerHTML = `<div class="card"><h3>${label}</h3>
      ${key==='sso_google' ? `<p style="color:var(--muted)">Authorized JavaScript origin untuk Google Cloud Console:
        <b>${esc(location.origin)}</b> dan <b>https://app.istithoahcenter.my.id</b> (tanpa redirect URI, tanpa Client Secret).
        Status env: ${settings.google_client_id_configured?'terkonfigurasi':'belum diisi'}.</p>` : ''}
      ${key==='email_smtp' ? '<p style="color:var(--muted)">Preset Sumopod: host smtp.sumopod.com, port 465, SSL/TLS.</p>' : ''}
      <form id="set-form"><div class="form-grid">${fields.map(([name,lbl,type]) =>
        `<div><label>${lbl}</label><input name="${name}" type="${type||'text'}" value="${esc(val[name]??'')}"
          ${type==='password'?'autocomplete="off" placeholder="Kosongkan bila tidak diubah"':''}></div>`).join('')}</div>
      <p><button class="btn primary">Simpan ${label}</button></p><div id="set-msg"></div></form></div>`;
    $('#set-form').onsubmit = async e => { e.preventDefault(); const f = new FormData(e.target);
      const value = {}; fields.forEach(([name,,type]) => {
        let v = f.get(name); if (type==='number') v = v===''?null:Number(v); value[name]=v; });
      try { const d = await api('/admin/settings',{method:'PUT',body:{key,value}});
        settings[key] = d.data[key];
        $('#set-msg').innerHTML = '<div class="ok-box">Pengaturan tersimpan.</div>';
      } catch(err){ $('#set-msg').innerHTML = `<div class="error-box">${esc(err.message)}</div>`; } };
  };
  let auditOffset = 0;
  const showAudit = async (more=false) => {
    if (!more) { auditOffset = 0; $('#set-body').innerHTML =
      '<div class="card"><h3>Jejak Audit</h3><div id="audit-list"></div><p><button class="btn" id="audit-more">Muat 10 Lagi</button></p></div>'; }
    try { const d = (await api(`/admin/audit-logs?limit=10&offset=${auditOffset}`)).data;
      const html = d.items.map(a => `<p>${tglJam(a.created_at)} · <b>${esc(a.user?.name||'—')}</b>
        (${esc(ROLES[a.role]||a.role||'')}) · ${esc(a.action)}</p>`).join('')
        || (more?'':'<p class="empty">Belum ada jejak audit.</p>');
      $('#audit-list').insertAdjacentHTML('beforeend', html);
      auditOffset += d.items.length;
      const btn = $('#audit-more');
      if (btn) { btn.textContent = `Muat 10 Lagi (menampilkan ${auditOffset} dari ${d.total})`;
        btn.disabled = auditOffset >= d.total; btn.onclick = () => showAudit(true); }
    } catch(e){ $('#set-body').innerHTML = `<div class="error-box">${esc(e.message)}</div>`; }
  };
  document.querySelectorAll('[data-st]').forEach(b => b.onclick = () => show(b.dataset.st));
  show('umum');
};

PAGES.profil = () => {
  $('#main').innerHTML = head('Profil','Email login terkunci agar SSO Google tetap cocok')
    + `<div class="card"><h3>Profil Saya</h3><form id="prof-form"><div class="form-grid">
      <div><label>Nama</label><input name="name" value="${esc(me.name)}" required></div>
      <div><label>Peran</label><input value="${esc(me.role_label)}" disabled></div>
      <div><label>Email 🔒</label><input value="${esc(me.email)}" disabled></div>
      <div><label>Nomor WhatsApp</label><input name="whatsapp" value="${esc(me.whatsapp||'')}"></div></div>
      <p><button class="btn primary">Simpan Kontak</button></p><div id="prof-msg"></div></form></div>
      <div class="card"><h3>Ganti Password</h3><form id="pw-form"><div class="form-grid">
      <div><label>Password saat ini</label><input name="current_password" type="password" required autocomplete="current-password"></div>
      <div><label>Password baru (min. 8)</label><input name="password" type="password" required minlength="8" autocomplete="new-password"></div>
      <div><label>Ulangi password baru</label><input name="password_confirmation" type="password" required autocomplete="new-password"></div></div>
      <p><button class="btn primary">Ganti Password</button></p><div id="pw-msg"></div></form></div>
      <p><button class="btn logout" style="max-width:220px" onclick="logout()">Logout</button></p>`;
  $('#prof-form').onsubmit = async e => { e.preventDefault(); const f = new FormData(e.target);
    try { await api('/profile',{method:'PUT',body:{name:f.get('name'),whatsapp:f.get('whatsapp')||null}});
      me.name = f.get('name'); me.whatsapp = f.get('whatsapp'); shell(); PAGES.profil();
    } catch(err){ $('#prof-msg').innerHTML = `<div class="error-box">${esc(err.message)}</div>`; } };
  $('#pw-form').onsubmit = async e => { e.preventDefault(); const f = new FormData(e.target);
    try { const d = await api('/profile/password',{method:'PUT',body:{
        current_password:f.get('current_password'),password:f.get('password'),
        password_confirmation:f.get('password_confirmation')}});
      $('#pw-msg').innerHTML = `<div class="ok-box">${esc(d.message)}</div>`; e.target.reset();
    } catch(err){ $('#pw-msg').innerHTML = `<div class="error-box">${esc(err.message)}</div>`; } };
};

/* ---------- Portal Member ---------- */
PAGES.beranda = async () => {
  try {
    const d = (await api('/portal/beranda')).data, m = d.member;
    $('#main').innerHTML = head('Assalamu\'alaikum, '+esc(m.name), esc(m.member_number)
        + (m.rombongan ? ' · '+esc(m.rombongan.name) : ' · Belum berombongan'))
      + `<div id="sholat-main"></div>`
      + statsHtml([[CARD[m.card_status]||m.card_status,'Status IC Card'],
          [m.estimated_departure_year||'—','Estimasi Berangkat'],
          [d.tagihan_belum_lunas,'Tagihan Belum Lunas']])
      + jadwalList(d.jadwal_terdekat);
    renderSholat($('#sholat-main'), true);
  } catch(e){ fail(e); }
};
PAGES.jadwal_member = async () => {
  try { const s = rows(await api('/portal/jadwal'));
    $('#main').innerHTML = head('Jadwal Saya') + jadwalList(s);
  } catch(e){ fail(e); }
};
PAGES.rapor_member = async () => {
  try { const list = rows(await api('/portal/rapor'));
    $('#main').innerHTML = head('Rapor Kesiapan Saya','Bersifat edukatif; penetapan istitha\'ah resmi kewenangan pemerintah')
      + (list.length ? list.map(r => `<div class="card"><h3>Periode ${esc(r.period)}</h3>
        <div class="pillar-grid">${[['score_wal_aafiyah','wal_aafiyah'],['score_bilbarokah','bilbarokah'],
          ['score_fii_amanillah','fii_amanillah'],['score_al_mabrur','al_mabrur']].map(([f,k]) =>
          `<div class="pillar" style="background:${PILLAR_COLORS[k]}"><b>${esc(PILLARS[k].split(' — ')[0])}: ${r[f]??'—'}</b>
           <span>${esc(PILLARS[k].split(' — ')[1])}</span></div>`).join('')}</div>
        <p>Rekomendasi: <b>${esc(r.recommendation||'—')}</b>${r.notes?' · '+esc(r.notes):''}</p></div>`).join('')
        : '<div class="card"><p class="empty">Rapor belum diterbitkan.</p></div>');
  } catch(e){ fail(e); }
};
PAGES.kartu = async () => {
  try { const k = (await api('/portal/kartu')).data;
    $('#main').innerHTML = head('Kartu Saya')
      + `<div class="ic-card"><div><small>ISTITHOAH CENTER · SALAM TANGAN MELESAT</small>
         <div class="num">${esc(k.member_number)}</div></div>
         <div><div class="nm">${esc(k.name)}</div>
         <small>${esc(k.rombongan||'Belum berombongan')} · Berlaku s.d. ${tgl(k.card_valid_until)}</small></div></div>
         <p>Status: ${badge(CARD[k.card_status]||k.card_status)}</p>
         <p><button class="btn" onclick="window.print()">Cetak Kartu</button></p>`;
  } catch(e){ fail(e); }
};
PAGES.tagihan_member = async () => {
  try { const list = rows(await api('/portal/tagihan'));
    $('#main').innerHTML = head('Tagihan Saya')
      + `<div class="card"><div class="table-wrap">${list.length?`<table>
        <tr><th>Invoice</th><th>Total</th><th>Jatuh Tempo</th><th>Status</th><th></th></tr>
        ${list.map(i=>`<tr><td><b>${esc(i.invoice_number)}</b></td><td>${rp(i.total)}</td>
          <td>${tgl(i.due_date)}</td><td>${badge(i.status, i.status==='lunas'?'':'gold')}</td>
          <td>${i.status!=='lunas'?`<button class="btn small gold" data-qris="${i.id}">Bayar via QRIS</button>`:''}</td></tr>`).join('')}
        </table>`:'<p class="empty">Belum ada tagihan.</p>'}</div></div>`;
    document.querySelectorAll('[data-qris]').forEach(b => b.onclick = async () => {
      try { const d = await api(`/invoices/${b.dataset.qris}/pay-qris`,{method:'POST'});
        if (d.data.payment_link_url) location.href = d.data.payment_link_url;
        else alert('Pembayaran QRIS belum aktif. Hubungi sekretariat.');
      } catch(e){ alert(e.message); } });
  } catch(e){ fail(e); }
};

/* ---------- Mulai ---------- */
async function start() {
  page = me.role === 'member' ? 'beranda' : 'dashboard';
  shell(); PAGES[page]();
}
(async () => {
  if (!token) return renderLogin();
  try { me = (await api('/auth/me')).data; start(); }
  catch(e){ token=''; localStorage.removeItem('ic_token'); renderLogin(); }
})();
