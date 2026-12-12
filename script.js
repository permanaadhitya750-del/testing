/* SMAKOM ATTENDANCE – frontend prototype (data dummy + localStorage) */
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const KEY = 'smakom_attendance_v1', PS = 8, p2 = n => String(n).padStart(2, '0');
const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const today = () => iso(new Date()), ago = n => iso(new Date(Date.now() - n * 864e5));
const R = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x) };
let _n = 0; const uid = () => Date.now().toString(36) + (_n++).toString(36) + Math.random().toString(36).slice(2, 5);
const NAV = [['dashboard', 'Dashboard', 'layout-dashboard'], ['siswa', 'Data Siswa', 'graduation-cap'], ['guru', 'Data Guru', 'user-round'], ['kelas', 'Data Kelas', 'school'], ['absensi', 'Manajemen Absensi', 'calendar-check'], ['izin', 'Pengajuan Izin', 'mail-check'], ['laporan', 'Laporan Absensi', 'bar-chart-3'], ['pengaturan', 'Pengaturan', 'settings']];
const ST = ['Hadir', 'Terlambat', 'Izin', 'Sakit', 'Alpa'];
const MAP = { Hadir: 'ok', Aktif: 'ok', Disetujui: 'ok', Terlambat: 'warn', Menunggu: 'warn', Izin: 'info', Sakit: 'pur', Alpa: 'bad', Nonaktif: 'bad', Ditolak: 'bad' };
const COL = { Hadir: '#16A34A', Izin: '#2563EB', Sakit: '#8B5CF6', Alpa: '#DC2626' };
const pill = s => `<span class="pill ${MAP[s] || 'info'}">${s}</span>`;
const hue = n => (n.charCodeAt(0) * 37 + n.length * 11) % 360;
const av = n => `<span class="av sm" style="background:hsl(${hue(n)} 60% 92%);color:hsl(${hue(n)} 55% 32%)">${n.split(' ').map(w => w[0]).slice(0, 2).join('')}</span>`;
const sc = (ic, l, v, b, c) => `<div class="card sc"><div class="ico ${c}"><i data-lucide="${ic}"></i></div><div><small>${l}</small><h2>${v}</h2>${b ? `<span class="pill ${c}">${b}</span>` : ''}</div></div>`;
const cnt = rows => { const c = { Hadir: 0, Terlambat: 0, Izin: 0, Sakit: 0, Alpa: 0, total: rows.length }; rows.forEach(r => c[r.status]++); return c };
const save = () => localStorage.setItem(KEY, JSON.stringify(db));

/* ---------- data dummy ---------- */
function seed() {
  const G = 'Ratna Kusumawati, S.Sn|Wali Kelas|Desain Grafis;Hendra Gunawan, S.Kom|Kepala Jurusan|Administrasi Infrastruktur Jaringan;Dewi Anggraini, S.Kom|Wali Kelas|Pemrograman Web;Agus Prasetyo, M.Pd|Wakil Kepala Sekolah|Matematika;Siti Nurhaliza, S.Pd|Wali Kelas|Bahasa Indonesia;Yoga Permana, S.Kom|Wali Kelas|Basis Data;Maya Sari, S.Sn|Wali Kelas|Animasi 2D;Fajar Ramadhan, S.T|Wali Kelas|Teknologi Jaringan;Lina Marlina, S.Pd|Guru BK|Bimbingan Konseling;Drs. Hartono, M.M|Guru Mapel|Projek Kreatif dan Kewirausahaan'.split(';').map(s => s.split('|'));
  const guru = G.map((g, i) => ({ id: uid(), nama: g[0], nip: `19${p2(78 + i * 2)}${p2(i * 3 % 12 + 1)}${p2(i * 2 + 5)}2010${p2(i + 10)}`, jabatan: g[1], mapel: g[2], status: i === 9 ? 'Nonaktif' : 'Aktif' }));
  const kelas = [];['DKV', 'TJKT', 'RPL'].forEach(j => [10, 11, 12].forEach(t => kelas.push({ id: uid(), nama: `${t} ${j}`, tingkat: String(t), jurusan: j, wali: guru[[0, 5, 1, 2, 6, 7, 4, 3, 8][kelas.length]].nama })));
  const F = 'Aditya Bunga Citra Dimas Eka Farhan Gita Hana Indra Jihan Kevin Laras Maulana Nadia Oka Putri Rizky Salsa'.split(' '), L = 'Pratama Lestari Wijaya Saputra Anggraeni Kurniawan Permata Hidayat Ramadhan Nugraha Maharani Firmansyah'.split(' ');
  const siswa = Array.from({ length: 54 }, (_, i) => { const k = kelas[i % 9].nama; return { id: uid(), nama: `${F[i % 18]} ${L[(i * 5 + Math.floor(i / 18)) % 12]}`, nis: String(2024001 + i), kelas: k, jurusan: k.split(' ')[1], status: i % 13 === 7 ? 'Nonaktif' : 'Aktif' } });
  const M = ['Fingerprint', 'QR Code', 'Kartu RFID'], absensi = [];
  for (let d = 0; d < 30; d++)siswa.forEach((s, i) => {
    if (s.status !== 'Aktif') return; const r = R(i + 1, d), st = r < .8 ? 'Hadir' : r < .88 ? 'Terlambat' : r < .92 ? 'Izin' : r < .96 ? 'Sakit' : 'Alpa', ok = st === 'Hadir' || st === 'Terlambat';
    absensi.push({ id: uid(), nama: s.nama, nis: s.nis, kelas: s.kelas, tanggal: ago(d), masuk: ok ? (st === 'Hadir' ? `06:${p2(30 + Math.floor(R(i, d + 99) * 29))}` : `07:${p2(5 + Math.floor(R(i, d + 77) * 40))}`) : '-', pulang: ok ? `15:${p2(Math.floor(R(d, i + 5) * 40))}` : '-', status: st, metode: ok ? M[Math.floor(R(d, i) * 3)] : 'Manual' })
  });
  const J = [['Sakit', 'Demam dan flu, istirahat atas anjuran dokter'], ['Izin', 'Menghadiri acara keluarga di luar kota'], ['Dispensasi', 'Mengikuti lomba LKS tingkat kota'], ['Sakit', 'Kontrol rutin ke rumah sakit'], ['Izin', 'Mengurus dokumen kependudukan'], ['Sakit', 'Sakit gigi, perlu tindakan dokter'], ['Dispensasi', 'Mewakili sekolah di turnamen futsal'], ['Izin', 'Keperluan keluarga mendesak']];
  const SI = ['Menunggu', 'Menunggu', 'Menunggu', 'Disetujui', 'Disetujui', 'Ditolak', 'Menunggu', 'Disetujui'];
  const izin = [3, 8, 12, 17, 21, 26, 30, 35].map((n, i) => ({ id: uid(), nama: siswa[n].nama, kelas: siswa[n].kelas, tanggal: ago(i % 4), jenis: J[i][0], alasan: J[i][1], lampiran: J[i][0] === 'Sakit' ? `surat-dokter-${i + 1}.pdf` : `surat-orangtua-${i + 1}.jpg`, status: SI[i] }));
  return { siswa, guru, kelas, absensi, izin, set: { sekolah: 'SMK Komputer Indonesia', alamat: 'Jl. Raya Pajajaran No. 18, Bogor', npsn: '20219876', admin: 'Administrator', email: 'admin@smakom.sch.id', masuk: '07:00', pulang: '15:00', batas: '15', tahun: '2026/2027', semester: 'Ganjil' } };
}
let db; try { db = JSON.parse(localStorage.getItem(KEY)) } catch (e) { }
if (!db || !db.set) { db = seed(); save() }

/* ---------- UI helpers ---------- */
function toast(m, t = 'ok') { const e = document.createElement('div'); e.className = 'toast ' + t; e.textContent = m; $('#toasts').append(e); setTimeout(() => e.remove(), 3200) }
function modal(h) { $('#modal').innerHTML = `<div class="ov"><div class="box">${h}</div></div>`; lucide.createIcons() }
const close = () => $('#modal').innerHTML = '';
function ask(msg, cb, label = 'Ya, lanjutkan') { modal(`<h3>Konfirmasi</h3><p>${msg}</p><div class="mf"><button class="btn" data-x>Batal</button><button class="btn pri" id="yes">${label}</button></div>`); $('#yes').onclick = () => { close(); cb() } }
$('#modal').addEventListener('click', e => { if (e.target.classList.contains('ov') || e.target.closest('[data-x]')) close() });
document.addEventListener('keydown', e => { if (e.key === 'Escape') close() });
function csv(name, rows) { if (!rows.length) return toast('Tidak ada data untuk diekspor', 'warn'); const h = Object.keys(rows[0]).filter(k => k !== 'id'); const t = [h.join(','), ...rows.map(r => h.map(k => `"${String(r[k]).replace(/"/g, '""')}"`).join(','))].join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + t], { type: 'text/csv' })); a.download = name; a.click(); toast(`${name} berhasil diunduh`) }
const inp = (k, l, t, o, v) => `<label class="fld"><span>${l}</span>${t === 's' ? `<select name="${k}">${o().map(x => `<option ${String(v) === String(x) ? 'selected' : ''}>${x}</option>`).join('')}</select>` : `<input name="${k}" type="${t || 'text'}" value="${v && v !== '-' ? v : ''}" ${t === 'time' ? '' : 'required'}>`}</label>`;

/* ---------- konfigurasi entitas ---------- */
const E = {
  siswa: { n: 'Siswa', f: [['nama', 'Nama lengkap'], ['nis', 'NIS'], ['kelas', 'Kelas', 's', () => db.kelas.map(k => k.nama)], ['status', 'Status', 's', () => ['Aktif', 'Nonaktif']]], fix: r => r.jurusan = r.kelas.split(' ')[1] },
  guru: { n: 'Guru', f: [['nama', 'Nama guru'], ['nip', 'NIP / ID Guru'], ['jabatan', 'Jabatan', 's', () => ['Guru Mapel', 'Wali Kelas', 'Kepala Jurusan', 'Wakil Kepala Sekolah', 'Guru BK']], ['mapel', 'Mata pelajaran'], ['status', 'Status', 's', () => ['Aktif', 'Nonaktif']]] },
  kelas: { n: 'Kelas', f: [['tingkat', 'Tingkat', 's', () => ['10', '11', '12']], ['jurusan', 'Jurusan', 's', () => ['DKV', 'TJKT', 'RPL']], ['wali', 'Wali kelas', 's', () => db.guru.map(g => g.nama)]], fix: r => r.nama = `${r.tingkat} ${r.jurusan}` },
  absensi: { n: 'Absensi', f: [['nama', 'Siswa', 's', () => db.siswa.map(s => s.nama)], ['tanggal', 'Tanggal', 'date'], ['masuk', 'Jam masuk', 'time'], ['pulang', 'Jam pulang', 'time'], ['status', 'Status', 's', () => ST], ['metode', 'Metode', 's', () => ['Fingerprint', 'QR Code', 'Kartu RFID', 'Manual']]], def: () => ({ tanggal: today(), status: 'Hadir', metode: 'Manual' }), fix: r => { const s = db.siswa.find(x => x.nama === r.nama) || {}; r.nis = s.nis; r.kelas = s.kelas; r.masuk = r.masuk || '-'; r.pulang = r.pulang || '-' } },
  izin: { n: 'Pengajuan' }
};
const ACT = { detail: ['Detail', 'eye'], edit: ['Edit', 'pencil'], del: ['Hapus', 'trash-2', 'danger'], file: ['Lampiran', 'paperclip'], ok: ['Setujui', 'check', 'good'], no: ['Tolak', 'x', 'danger'] };

function form(ent, r, done) {
  const e = E[ent], v = r || (e.def ? e.def() : {});
  modal(`<h3>${r ? 'Edit' : 'Tambah'} ${e.n.toLowerCase()}</h3><form id="fm">${e.f.map(([k, l, t, o]) => inp(k, l, t, o, v[k])).join('')}<div class="mf"><button type="button" class="btn" data-x>Batal</button><button class="btn pri">Simpan</button></div></form>`);
  $('#fm').onsubmit = ev => { ev.preventDefault(); const o = r || { id: uid() }; Object.assign(o, Object.fromEntries(new FormData(ev.target))); e.fix && e.fix(o); if (!r) db[ent].unshift(o); save(); close(); done(); toast(`Data ${e.n.toLowerCase()} berhasil ${r ? 'diperbarui' : 'ditambahkan'}`) };
}
function detail(ent, r) {
  const mem = ent === 'kelas' ? db.siswa.filter(s => s.kelas === r.nama) : null;
  modal(`<h3>Detail ${E[ent].n.toLowerCase()}</h3><dl>${Object.entries(r).filter(([k]) => k !== 'id').map(([k, v]) => `<dt>${k[0].toUpperCase() + k.slice(1)}</dt><dd>${v}</dd>`).join('')}</dl>${mem ? `<p style="margin-top:14px"><b>Anggota kelas (${mem.length})</b></p><ul class="mem">${mem.map(s => `<li>${s.nama} · ${s.nis}</li>`).join('') || '<li>Belum ada anggota</li>'}</ul>` : ''}<div class="mf"><button class="btn" data-x>Tutup</button></div>`);
}
function act(ent, a, r, draw) {
  const n = E[ent].n.toLowerCase();
  if (a === 'detail') detail(ent, r);
  else if (a === 'edit') form(ent, r, draw);
  else if (a === 'del') ask(`Hapus data ${n} <b>${r.nama}</b>? Tindakan ini tidak dapat dibatalkan.`, () => { db[ent] = db[ent].filter(x => x !== r); save(); draw(); toast(`Data ${n} dihapus`) }, 'Ya, hapus');
  else if (a === 'file') modal(`<h3>Lampiran</h3><div class="file"><i data-lucide="file-text"></i><b>${r.lampiran}</b><small>Pratinjau dummy · 248 KB</small></div><div class="mf"><button class="btn" data-x>Tutup</button></div>`);
  else { const ok = a === 'ok'; ask(`${ok ? 'Setujui' : 'Tolak'} pengajuan izin <b>${r.nama}</b> (${r.jenis})?`, () => { r.status = ok ? 'Disetujui' : 'Ditolak'; save(); draw(); toast(`Pengajuan ${r.nama} ${ok ? 'disetujui' : 'ditolak'}`, ok ? 'ok' : 'bad') }, ok ? 'Ya, setujui' : 'Ya, tolak') }
}

/* ---------- halaman daftar generik ---------- */
const S = {}, CH = [], PAGES = {};
function listPage(c) {
  const s = S[c.ent] || (S[c.ent] = { q: '', f: {}, p: 1, date: today() });
  $('#main').innerHTML = `<div class="ph"><div><h1>${c.title}</h1><p>${c.sub}</p></div><div class="row">${c.csv ? '<button class="btn" id="exp"><i data-lucide="download"></i>Export CSV</button>' : ''}${c.add ? `<button class="btn pri" id="add"><i data-lucide="plus"></i>${c.add}</button>` : ''}</div></div>
  <div class="stats" id="st"></div>
  <div class="card"><div class="tb"><label class="search"><i data-lucide="search"></i><input id="q" placeholder="Cari data..." value="${s.q}"></label>${c.date ? `<input type="date" id="dt" value="${s.date}">` : ''}${c.filters.map(f => `<select data-f="${f[0]}"><option value="">${f[1]}</option>${f[2]().map(o => `<option ${s.f[f[0]] === o ? 'selected' : ''}>${o}</option>`).join('')}</select>`).join('')}</div><div class="tw" id="tbl"></div><div class="pg" id="pg"></div></div>`;
  let rows = [];
  const draw = () => {
    const q = s.q.toLowerCase();
    rows = db[c.ent].filter(r => (!q || Object.values(r).join(' ').toLowerCase().includes(q)) && (!c.date || r.tanggal === s.date) && c.filters.every(f => !s.f[f[0]] || String(f[3](r)) === s.f[f[0]]));
    const pages = Math.max(1, Math.ceil(rows.length / PS)); if (s.p > pages) s.p = pages;
    const off = (s.p - 1) * PS;
    $('#st').innerHTML = c.stats(rows);
    $('#tbl').innerHTML = `<table><thead><tr>${c.cols.map(x => `<th>${x[0]}</th>`).join('')}<th>Aksi</th></tr></thead><tbody>${rows.slice(off, off + PS).map((r, i) => `<tr>${c.cols.map(x => `<td>${x[1](r, off + i + 1)}</td>`).join('')}<td class="act">${c.acts(r).map(a => `<button class="ib sm ${ACT[a][2] || ''}" title="${ACT[a][0]}" data-a="${a}" data-id="${r.id}"><i data-lucide="${ACT[a][1]}"></i></button>`).join('')}</td></tr>`).join('') || `<tr><td colspan="${c.cols.length + 1}" class="empty">Tidak ada data yang cocok dengan filter.</td></tr>`}</tbody></table>`;
    $('#pg').innerHTML = `<span>Menampilkan ${rows.length ? off + 1 : 0}–${Math.min(off + PS, rows.length)} dari ${rows.length} data</span><div><button data-p="${s.p - 1}" ${s.p < 2 ? 'disabled' : ''}>‹</button>${Array.from({ length: pages }, (_, i) => `<button data-p="${i + 1}" class="${i + 1 === s.p ? 'on' : ''}">${i + 1}</button>`).join('')}<button data-p="${s.p + 1}" ${s.p >= pages ? 'disabled' : ''}>›</button></div>`;
    lucide.createIcons();
  };
  $('#q').oninput = e => { s.q = e.target.value; s.p = 1; draw() };
  if (c.date) $('#dt').onchange = e => { s.date = e.target.value || today(); s.p = 1; draw() };
  $$('[data-f]').forEach(el => el.onchange = () => { s.f[el.dataset.f] = el.value; s.p = 1; draw() });
  $('#tbl').onclick = e => { const b = e.target.closest('[data-a]'); if (b) act(c.ent, b.dataset.a, db[c.ent].find(x => x.id === b.dataset.id), draw) };
  $('#pg').onclick = e => { const b = e.target.closest('[data-p]'); if (b && !b.disabled) { s.p = +b.dataset.p; draw() } };
  if (c.add) $('#add').onclick = () => form(c.ent, null, draw);
  if (c.csv) $('#exp').onclick = () => csv(`${c.ent}-${today()}.csv`, rows);
  draw();
}
const CRUD = ['detail', 'edit', 'del'];
const cn = r => `<div class="who">${av(r.nama)}<b>${r.nama}</b></div>`;
const kls = () => db.kelas.map(k => k.nama), jrs = () => ['DKV', 'TJKT', 'RPL'];

PAGES.siswa = () => listPage({
  ent: 'siswa', title: 'Data Siswa', sub: 'Kelola seluruh data siswa SMK Komputer Indonesia.', add: 'Tambah Siswa', csv: 1, acts: () => CRUD,
  filters: [['kelas', 'Semua kelas', kls, r => r.kelas], ['jurusan', 'Semua jurusan', jrs, r => r.jurusan], ['status', 'Semua status', () => ['Aktif', 'Nonaktif'], r => r.status]],
  stats: rows => sc('users', 'Total siswa', rows.length, 'Sesuai filter', 'info') + sc('user-check', 'Siswa aktif', rows.filter(r => r.status === 'Aktif').length, 'Aktif', 'ok') + sc('user-x', 'Nonaktif', rows.filter(r => r.status !== 'Aktif').length, 'Nonaktif', 'bad'),
  cols: [['No', (r, n) => n], ['Foto', r => av(r.nama)], ['Nama siswa', r => `<b>${r.nama}</b>`], ['NIS', r => r.nis], ['Kelas', r => r.kelas], ['Jurusan', r => r.jurusan], ['Status', r => pill(r.status)]]
});

PAGES.guru = () => listPage({
  ent: 'guru', title: 'Data Guru', sub: 'Daftar guru dan tenaga pendidik beserta mata pelajaran.', add: 'Tambah Guru', csv: 1, acts: () => CRUD,
  filters: [['jabatan', 'Semua jabatan', () => ['Guru Mapel', 'Wali Kelas', 'Kepala Jurusan', 'Wakil Kepala Sekolah', 'Guru BK'], r => r.jabatan], ['status', 'Semua status', () => ['Aktif', 'Nonaktif'], r => r.status]],
  stats: rows => sc('briefcase', 'Total guru', rows.length, 'Sesuai filter', 'info') + sc('user-check', 'Guru aktif', rows.filter(r => r.status === 'Aktif').length, 'Aktif', 'ok') + sc('book-open', 'Wali kelas', rows.filter(r => r.jabatan === 'Wali Kelas').length, '', 'pur'),
  cols: [['Nama guru', cn], ['NIP / ID', r => r.nip], ['Jabatan', r => r.jabatan], ['Mata pelajaran', r => r.mapel], ['Status', r => pill(r.status)]]
});

PAGES.kelas = () => listPage({
  ent: 'kelas', title: 'Data Kelas', sub: 'Atur kelas, jurusan, dan wali kelas.', add: 'Tambah Kelas', csv: 0, acts: () => CRUD,
  filters: [['jurusan', 'Semua jurusan', jrs, r => r.jurusan], ['tingkat', 'Semua tingkat', () => ['10', '11', '12'], r => r.tingkat]],
  stats: rows => sc('school', 'Total kelas', rows.length, '', 'info') + sc('users', 'Total siswa', rows.reduce((a, k) => a + db.siswa.filter(s => s.kelas === k.nama).length, 0), 'Di kelas terpilih', 'ok') + sc('layers', 'Jurusan', new Set(rows.map(r => r.jurusan)).size, '', 'pur'),
  cols: [['Kelas', r => `<b>${r.nama}</b>`], ['Tingkat', r => r.tingkat], ['Jurusan', r => r.jurusan], ['Wali kelas', r => r.wali], ['Jumlah siswa', r => db.siswa.filter(s => s.kelas === r.nama).length]]
});

PAGES.absensi = () => listPage({
  ent: 'absensi', title: 'Manajemen Absensi', sub: 'Pantau, koreksi, dan tambahkan data kehadiran siswa.', add: 'Tambah Manual', csv: 1, date: 1, acts: () => CRUD,
  filters: [['kelas', 'Semua kelas', kls, r => r.kelas], ['jurusan', 'Semua jurusan', jrs, r => r.kelas.split(' ')[1]], ['status', 'Semua status', () => ST, r => r.status]],
  stats: rows => { const c = cnt(rows); return sc('check-circle-2', 'Hadir', c.Hadir, '', 'ok') + sc('clock', 'Terlambat', c.Terlambat, '', 'warn') + sc('file-text', 'Izin', c.Izin, '', 'info') + sc('thermometer', 'Sakit', c.Sakit, '', 'pur') + sc('user-x', 'Alpa', c.Alpa, '', 'bad') },
  cols: [['Nama siswa', cn], ['NIS', r => r.nis], ['Kelas', r => r.kelas], ['Jam masuk', r => r.masuk], ['Jam pulang', r => r.pulang], ['Status', r => pill(r.status)], ['Metode', r => r.metode]]
});

PAGES.izin = () => listPage({
  ent: 'izin', title: 'Pengajuan Izin', sub: 'Tinjau dan proses pengajuan izin dari siswa.', csv: 1, acts: r => r.status === 'Menunggu' ? ['detail', 'file', 'ok', 'no'] : ['detail', 'file'],
  filters: [['status', 'Semua status', () => ['Menunggu', 'Disetujui', 'Ditolak'], r => r.status]],
  stats: rows => sc('hourglass', 'Menunggu', rows.filter(r => r.status === 'Menunggu').length, 'Perlu ditinjau', 'warn') + sc('check-circle-2', 'Disetujui', rows.filter(r => r.status === 'Disetujui').length, '', 'ok') + sc('x-circle', 'Ditolak', rows.filter(r => r.status === 'Ditolak').length, '', 'bad'),
  cols: [['Nama siswa', cn], ['Kelas', r => r.kelas], ['Tanggal', r => r.tanggal], ['Jenis', r => r.jenis], ['Alasan', r => `<span title="${r.alasan}">${r.alasan.slice(0, 28)}…</span>`], ['Lampiran', r => `<small>${r.lampiran}</small>`], ['Status', r => pill(r.status)]]
});

/* ---------- dashboard ---------- */
const sapa = () => { const h = new Date().getHours(); return h < 11 ? 'pagi' : h < 15 ? 'siang' : h < 18 ? 'sore' : 'malam' };
const scaled = d => { const r = db.absensi.filter(a => a.tanggal === d), c = cnt(r), k = r.length ? 1250 / r.length : 0; return { H: Math.round((c.Hadir + c.Terlambat) * k), I: Math.round(c.Izin * k), S: Math.round(c.Sakit * k), A: Math.round(c.Alpa * k) } };
PAGES.dashboard = () => {
  const st = S.dash || (S.dash = { date: today() }), day = db.absensi.filter(a => a.tanggal === st.date), c = cnt(day), k = day.length ? 1250 / day.length : 0;
  const hd = Math.round(c.Hadir * k), tl = Math.round(c.Terlambat * k), tk = day.length ? 1250 - hd - tl : 0, f = n => n.toLocaleString('id-ID');
  $('#main').innerHTML = `<div class="ph"><div><h1>Selamat ${sapa()}, ${db.set.admin}</h1><p>Berikut ringkasan aktivitas kehadiran siswa hari ini.</p></div><div class="row"><input type="date" id="dd" class="btn" value="${st.date}"><button class="btn pri" id="exr"><i data-lucide="download"></i>Export Report</button></div></div>
  <div class="stats">${sc('users', 'Total siswa', '1.250', '+2,4% bulan ini', 'info') + sc('user-check', 'Hadir hari ini', f(hd), (hd / 12.5).toFixed(1) + '% kehadiran', 'ok') + sc('clock', 'Terlambat', f(tl), 'Perlu perhatian', 'warn') + sc('user-x', 'Tidak hadir', f(tk), 'Izin, sakit, alpa', 'bad')}</div>
  <div class="grid"><div class="card pad"><h3>Kehadiran 7 hari terakhir</h3><div class="chart"><canvas id="c1"></canvas></div></div><div class="card pad"><h3>Distribusi kehadiran</h3><div class="chart"><canvas id="c2"></canvas></div></div></div>
  <div class="grid"><div class="card"><div class="pad" style="padding-bottom:6px"><h3>Absensi terbaru</h3></div><div class="tw"><table><thead><tr><th>Nama siswa</th><th>NIS</th><th>Kelas</th><th>Jam masuk</th><th>Status</th><th>Aksi</th></tr></thead><tbody>${day.filter(a => a.masuk !== '-').sort((a, b) => b.masuk.localeCompare(a.masuk)).slice(0, 6).map(a => `<tr><td>${cn(a)}</td><td>${a.nis}</td><td>${a.kelas}</td><td>${a.masuk}</td><td>${pill(a.status)}</td><td><button class="ib sm" data-id="${a.id}"><i data-lucide="eye"></i></button></td></tr>`).join('') || '<tr><td colspan="6" class="empty">Belum ada data absensi pada tanggal ini.</td></tr>'}</tbody></table></div></div>
  <div style="display:grid;gap:16px"><div class="card pad"><h3>Aksi cepat</h3><div class="qa"><button class="btn" id="q1"><i data-lucide="user-plus"></i>Tambah Siswa</button><button class="btn" id="q2"><i data-lucide="user-round-plus"></i>Tambah Guru</button><button class="btn" id="q3"><i data-lucide="school"></i>Kelola Kelas</button><button class="btn" id="q4"><i data-lucide="bar-chart-3"></i>Lihat Laporan</button></div></div>
  <div class="card pad"><h3>Aktivitas terbaru</h3><ul class="acts"><li><span class="ico info"><i data-lucide="user-plus"></i></span><div><p>Admin menambahkan data siswa</p><small>5 menit lalu</small></div></li><li><span class="ico warn"><i data-lucide="pencil"></i></span><div><p>Wali kelas mengubah status kehadiran</p><small>22 menit lalu</small></div></li><li><span class="ico pur"><i data-lucide="mail"></i></span><div><p>Siswa mengajukan izin</p><small>1 jam lalu</small></div></li><li><span class="ico ok"><i data-lucide="file-check"></i></span><div><p>Data absensi berhasil diekspor</p><small>Kemarin</small></div></li></ul></div></div></div>`;
  $('#dd').onchange = e => { st.date = e.target.value || today(); show('dashboard') };
  $('#exr').onclick = () => csv(`laporan-absensi-${st.date}.csv`, day);
  $$('tbody [data-id]').forEach(b => b.onclick = () => detail('absensi', db.absensi.find(x => x.id === b.dataset.id)));
  $('#q1').onclick = () => form('siswa', null, () => { }); $('#q2').onclick = () => form('guru', null, () => { });
  $('#q3').onclick = () => location.hash = 'kelas'; $('#q4').onclick = () => location.hash = 'laporan';
  const ds = [6, 5, 4, 3, 2, 1, 0].map(ago), sd = ds.map(scaled), lab = ds.map(d => new Date(d + 'T00:00').toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' }));
  CH.push(new Chart($('#c1'), { type: 'line', data: { labels: lab, datasets: [['Hadir', 'H'], ['Izin', 'I'], ['Sakit', 'S'], ['Alpa', 'A']].map(([n, k]) => ({ label: n, data: sd.map(x => x[k]), borderColor: COL[n], backgroundColor: COL[n] + '1A', fill: n === 'Hadir', tension: .4, pointRadius: 3, borderWidth: 2.5 })) }, options: { responsive: true, maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } } }, scales: { y: { grid: { color: '#E8EDF4' }, border: { display: false } }, x: { grid: { display: false } } } } }));
  const t = scaled(st.date);
  CH.push(new Chart($('#c2'), { type: 'doughnut', data: { labels: ['Hadir', 'Izin', 'Sakit', 'Alpa'], datasets: [{ data: [t.H, t.I, t.S, t.A], backgroundColor: Object.values(COL), borderWidth: 3, borderColor: '#fff' }] }, options: { responsive: true, maintainAspectRatio: false, cutout: '68%', plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 8 } } } } }));
};

/* ---------- laporan ---------- */
PAGES.laporan = () => {
  const s = S.lap || (S.lap = { per: 'Mingguan', kelas: '' });
  $('#main').innerHTML = `<div class="ph"><div><h1>Laporan Absensi</h1><p>Rekap kehadiran siswa per kelas dan periode.</p></div><div class="row"><button class="btn" id="b1"><i data-lucide="file-spreadsheet"></i>Export CSV</button><button class="btn" id="b2"><i data-lucide="printer"></i>Print Report</button><button class="btn pri" id="b3"><i data-lucide="file-down"></i>Download PDF</button></div></div>
  <div class="card tb" style="margin-bottom:16px"><select id="per">${['Harian', 'Mingguan', 'Bulanan', 'Semester'].map(x => `<option ${s.per === x ? 'selected' : ''}>${x}</option>`).join('')}</select><select id="kl"><option value="">Semua kelas</option>${db.kelas.map(k => `<option ${s.kelas === k.nama ? 'selected' : ''}>${k.nama}</option>`).join('')}</select></div><div id="rep"></div>`;
  let rows = [];
  const draw = () => {
    CH.splice(0).forEach(c => c.destroy());
    const ds = Array.from({ length: { Harian: 1, Mingguan: 7, Bulanan: 30, Semester: 30 }[s.per] }, (_, i) => ago(i));
    rows = db.kelas.filter(k => !s.kelas || k.nama === s.kelas).map(k => { const c = cnt(db.absensi.filter(a => a.kelas === k.nama && ds.includes(a.tanggal))); return { Kelas: k.nama, Hadir: c.Hadir, Terlambat: c.Terlambat, Izin: c.Izin, Sakit: c.Sakit, Alpa: c.Alpa, 'Kehadiran (%)': c.total ? +((c.Hadir + c.Terlambat) / c.total * 100).toFixed(1) : 0 } });
    const T = { Hadir: 0, Terlambat: 0, Izin: 0, Sakit: 0, Alpa: 0 }; rows.forEach(r => ST.forEach(x => T[x] += r[x]));
    const tot = ST.reduce((a, x) => a + T[x], 0), pct = tot ? ((T.Hadir + T.Terlambat) / tot * 100).toFixed(1) : 0;
    $('#rep').innerHTML = `<div class="stats">${sc('percent', 'Persentase kehadiran', pct + '%', s.per, 'ok') + sc('check-circle-2', 'Total hadir', T.Hadir + T.Terlambat, 'Termasuk terlambat', 'info') + sc('file-text', 'Izin + sakit', T.Izin + T.Sakit, '', 'pur') + sc('user-x', 'Alpa', T.Alpa, '', 'bad')}</div>
    <div class="card pad" style="margin-bottom:16px"><h3>Persentase kehadiran per kelas</h3><div class="chart"><canvas id="c3"></canvas></div></div>
    <div class="card"><div class="tw"><table><thead><tr>${['Kelas', 'Hadir', 'Terlambat', 'Izin', 'Sakit', 'Alpa', 'Kehadiran'].map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><td><b>${r.Kelas}</b></td><td>${r.Hadir}</td><td>${r.Terlambat}</td><td>${r.Izin}</td><td>${r.Sakit}</td><td>${r.Alpa}</td><td><span class="bar"><i style="width:${r['Kehadiran (%)']}%"></i></span>${r['Kehadiran (%)']}%</td></tr>`).join('')}</tbody></table></div></div>`;
    CH.push(new Chart($('#c3'), { type: 'bar', data: { labels: rows.map(r => r.Kelas), datasets: [{ data: rows.map(r => r['Kehadiran (%)']), backgroundColor: '#2563EB', borderRadius: 8, maxBarThickness: 42 }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { min: 0, max: 100, grid: { color: '#E8EDF4' }, border: { display: false } }, x: { grid: { display: false } } } } }));
    lucide.createIcons();
  };
  $('#per').onchange = e => { s.per = e.target.value; draw() }; $('#kl').onchange = e => { s.kelas = e.target.value; draw() };
  $('#b1').onclick = () => csv(`rekap-${s.per.toLowerCase()}-${today()}.csv`, rows); $('#b2').onclick = () => print();
  $('#b3').onclick = () => toast('Download PDF belum tersedia di prototype. Gunakan Print Report lalu pilih Save as PDF.', 'warn');
  draw();
};

/* ---------- pengaturan ---------- */
PAGES.pengaturan = () => {
  const SEC = [['Profil sekolah', 'building-2', [['sekolah', 'Nama sekolah'], ['alamat', 'Alamat'], ['npsn', 'NPSN']]], ['Identitas admin', 'user-cog', [['admin', 'Nama admin'], ['email', 'Email', 'email']]], ['Jam operasional', 'clock', [['masuk', 'Jam masuk', 'time'], ['pulang', 'Jam pulang', 'time'], ['batas', 'Batas keterlambatan (menit)', 'number']]], ['Tahun ajaran', 'calendar-range', [['tahun', 'Tahun ajaran', 's', () => ['2025/2026', '2026/2027', '2027/2028']], ['semester', 'Semester', 's', () => ['Ganjil', 'Genap']]]]];
  $('#main').innerHTML = `<div class="ph"><div><h1>Pengaturan</h1><p>Atur profil sekolah, jam absensi, dan tahun ajaran.</p></div></div><form id="sf" class="two">${SEC.map(([t, i, f]) => `<div class="card pad"><h3><i data-lucide="${i}"></i>${t}</h3>${f.map(([k, l, ty, o]) => inp(k, l, ty, o, db.set[k])).join('')}</div>`).join('')}<div class="sbar"><button class="btn pri"><i data-lucide="save"></i>Simpan perubahan</button></div></form>`;
  $('#sf').onsubmit = e => { e.preventDefault(); Object.assign(db.set, Object.fromEntries(new FormData(e.target))); save(); user(); toast('Pengaturan berhasil disimpan') };
};

/* ---------- shell ---------- */
let cur = 'dashboard';
function show(id) { CH.splice(0).forEach(c => c.destroy()); PAGES[id](); lucide.createIcons() }
function go() {
  const h = location.hash.slice(1), id = PAGES[h] ? h : 'dashboard'; cur = id;
  $$('#menu a').forEach(a => a.classList.toggle('on', a.dataset.p === id));
  $('#crumb').innerHTML = `SMAKOM <i data-lucide="chevron-right"></i> <b>${NAV.find(n => n[0] === id)[1]}</b>`;
  document.body.classList.remove('open'); show(id); scrollTo(0, 0);
}
function user() {
  const i = db.set.admin.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(); $('#meName').textContent = db.set.admin; $('#meMail').textContent = db.set.email; $('#meAv').textContent = $('#topAv').textContent = i;
  const p = db.izin.filter(x => x.status === 'Menunggu').length; $('#ntIzin').textContent = `${p} pengajuan izin menunggu persetujuan`
}
$('#menu').innerHTML = NAV.map(n => `<a href="#${n[0]}" data-p="${n[0]}"><i data-lucide="${n[2]}"></i><span>${n[1]}</span></a>`).join('');
$('#today').textContent = new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
$('#burger').onclick = () => document.body.classList.toggle(innerWidth <= 900 ? 'open' : 'mini');
$('#shade').onclick = () => document.body.classList.remove('open');
$('#gs').onkeydown = e => { if (e.key === 'Enter') { S.siswa = { q: e.target.value, f: {}, p: 1, date: today() }; e.target.value = ''; location.hash === '#siswa' ? go() : location.hash = 'siswa' } };
$('#out').onclick = () => {
  window.location.href = 'login.html';
};
$('#reset').onclick = () => ask('Kembalikan semua data ke data dummy awal?', () => { localStorage.removeItem(KEY); location.reload() }, 'Ya, reset');
document.addEventListener('click', e => { const b = e.target.closest('[data-dd]'), m = b && $('#' + b.dataset.dd), was = m && m.classList.contains('show'); $$('.menu.show').forEach(x => x.classList.remove('show')); if (m && !was) { m.classList.add('show'); if (b.dataset.dd === 'nt') $('#dot').hidden = true } });
addEventListener('hashchange', go);
if (innerWidth < 1100 && innerWidth > 900) document.body.classList.add('mini');
user(); go();

// Login Admin
if (localStorage.getItem("isLoggedIn") !== "true") {
  window.location.replace("login.html");
}

  const isLoggedIn =
  localStorage.getItem("isLoggedIn") === "true" ||
  sessionStorage.getItem("isLoggedIn") === "true";

  if (!isLoggedIn) {
    window.location.replace("login.html");
    }

document.getElementById("out").addEventListener("click", function () {
    localStorage.removeItem("isLoggedIn");
    sessionStorage.removeItem("isLoggedIn");

    window.location.replace("login.html");
});