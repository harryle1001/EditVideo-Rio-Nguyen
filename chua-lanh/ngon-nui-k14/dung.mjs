// Dựng clip theo du-an.json, có bộ nhớ đệm theo băm nội dung: chỉ làm lại câu giọng / cảnh nào đổi.
//   node dung.mjs              bản xem thử 720x1280
//   node dung.mjs --4k         bản 2160x3840
//   node dung.mjs --cau c05    ép đọc lại câu c05 (vd đổi giọng ngẫu nhiên)   --canh 7   ép làm lại cảnh 7
import { readFileSync, writeFileSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
const A = process.argv.slice(2), arg = (k) => { const i = A.indexOf(k); return i < 0 ? null : A[i + 1]; };
const K4 = A.includes('--4k'), K1 = A.includes('--1080'), W = K4 ? 2160 : K1 ? 1080 : 720, H = K4 ? 3840 : K1 ? 1920 : 1280, RES = K4 ? '4k' : K1 ? '1080' : '720p';
const WM = K1 ? (arg('--wm') || 'Sống Khoẻ Mỗi Ngày') : null; // bản 1080 đăng kênh: gắn chữ mờ tên kênh ở đỉnh khung
const ep = { cau: new Set((arg('--cau') || '').split(',').filter(Boolean)), canh: new Set((arg('--canh') || '').split(',').filter(Boolean).map(Number)) };
const D = JSON.parse(readFileSync('du-an.json', 'utf8')), G = D.giong, FPS = D.fps, X = D.xfade;
const hash = (o) => createHash('sha1').update(JSON.stringify(o)).digest('hex').slice(0, 12);
const ff = (args, opt = {}) => execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'], ...opt });
const dur = (f) => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim();
for (const d of ['vo/raw', 'giong', `canh/${RES}`, 'build', 'xuat']) mkdirSync(d, { recursive: true });
const log = (...m) => console.log('•', ...m);

// ---------- 1. GIỌNG: đọc thô (vieneu chạy 1 lượt cho mọi câu thiếu) ----------
const ttsText = (c) => c.loi.replace(/[…—.,:\s]+$/u, '') + '.';
const rawKey = (c) => hash({ may: G.may, g: G.may === 'edge' ? [G.edge_giong, G.edge_rate, G.edge_pitch] : G.vieneu_giong, t: ttsText(c) });
const seed = existsSync('vo/seed.json') ? JSON.parse(readFileSync('vo/seed.json', 'utf8')) : [];
const thieu = [];
for (const c of D.cau) {
  const f = `vo/raw/${rawKey(c)}.wav`;
  if (existsSync(f) && !ep.cau.has(c.id)) continue;
  const s = seed.find((x) => x.id === c.id && x.loi === c.loi);
  if (s && G.may === 'vieneu' && existsSync(s.file) && !ep.cau.has(c.id)) { copyFileSync(s.file, f); continue; }
  thieu.push(c);
}
if (thieu.length) {
  log('đọc lại', thieu.map((c) => c.id).join(' '));
  if (G.may === 'vieneu') {
    writeFileSync('build/tts.json', JSON.stringify(thieu.map((c) => ({ id: rawKey(c), text: ttsText(c) }))));
    execFileSync('E:/CLAUDE CODE/cache/venvs/vieneu/Scripts/python.exe', ['E:/CLAUDE CODE/scripts/vieneu_vo.py', 'build/tts.json', 'vo/raw', G.vieneu_giong], { stdio: 'inherit', env: { ...process.env, PYTHONIOENCODING: 'utf-8', NOPROMPT: '1' } });
  } else for (const c of thieu) {
    for (let r = 0; r < 6; r++) { try { execFileSync('edge-tts', ['--voice', G.edge_giong, `--rate=${G.edge_rate}`, `--pitch=${G.edge_pitch}`, '--text', ttsText(c), '--write-media', 'build/e.mp3'], { stdio: 'ignore' }); break; } catch { execFileSync('node', ['-e', 'setTimeout(()=>{},4000)']); } }
    ff(['-i', 'build/e.mp3', '-ar', '24000', `vo/raw/${rawKey(c)}.wav`]);
  }
}
// ---------- 2. GIỌNG: hậu kỳ từng câu (chậm, hạ tông, cắt lặng 2 đầu) ----------
const ratio = Math.pow(2, -G.ha_ban_cung / 12);
for (const c of D.cau) {
  const k = hash({ r: rawKey(c), cham: G.cham, ratio, v: 2 }), f = `giong/${c.id}.wav`, kf = `giong/${c.id}.key`;
  if (existsSync(f) && existsSync(kf) && readFileSync(kf, 'utf8') === k && !ep.cau.has(c.id)) { c.file = f; c.len = dur(f); continue; }
  ff(['-i', `vo/raw/${rawKey(c)}.wav`, '-af', `silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,aresample=48000,rubberband=tempo=${G.cham}:pitch=${ratio.toFixed(4)}:formant=preserved`, '-ac', '1', f]);
  writeFileSync(kf, k); c.file = f; c.len = dur(f); log('giọng', c.id, c.len.toFixed(2) + 's');
}
// ---------- 3. MỐC THỜI GIAN: đoạn dài ra nếu lời dài hơn, giữ thứ tự ----------
let t = 0;
for (const d of D.doan) {
  const cs = D.cau.filter((c) => c.doan === d.id);
  const can = D.dem_dau + cs.reduce((s, c, i) => s + c.len + (i < cs.length - 1 ? c.nghi : 0), 0) + D.dem_cuoi;
  d.dai = Math.max(d.t1 - d.t0, can); d.bd = t;
  let u = t + D.dem_dau; for (const c of cs) { c.bd = u; u += c.len + c.nghi; }
  t += d.dai;
}
const TONG = t; log('tổng', TONG.toFixed(1) + 's', D.doan.map((d) => `${d.id}:${d.dai.toFixed(1)}`).join(' '));
// ---------- 4. CẢNH: cắt, chậm, crop dọc, chỉnh màu — mỗi cảnh 1 file ----------
const M = D.mau;
const grade = `eq=saturation=${M.bao_hoa}:contrast=${M.tuong_phan},colorbalance=rs=${M.tim_toi * 0.6}:bs=${M.tim_toi}:rh=${M.am_sang}:gh=${M.am_sang * 0.4}:bh=${-M.am_sang * 0.5},vignette=PI/5`;
const cs = D.canh;
for (const d of D.doan) { const arr = cs.filter((c) => c.doan === d.id), sw = arr.reduce((s, c) => s + c.nang, 0); for (const c of arr) c.D = d.dai * c.nang / sw; }
cs.forEach((c, i) => {
  c.L = c.D + (i < cs.length - 1 ? X : 0);
  const src = dur(c.file) - c.vao - 0.1, sp = Math.min(c.toc, src / c.L);
  const v = c.vien || 0; let [gw, gh] = c.goc.split('x').map(Number); gh *= 1 - 2 * v;
  const crop = (v ? `crop=iw:ih*${1 - 2 * v}:0:ih*${v},` : '') + (gw / gh > 9 / 16 ? `crop=ih*9/16:ih:(iw-ih*9/16)*${c.giua_x}:0` : `crop=iw:iw*16/9:0:(ih-iw*16/9)/2`);
  const k = hash({ c: { ...c, D: 0 }, L: c.L.toFixed(3), sp: sp.toFixed(4), W, H, FPS, grade, v: 3 }), f = `canh/${RES}/s${String(c.so).padStart(2, '0')}.mp4`, kf = f + '.key';
  c.out = f; c.sp = sp;
  if (existsSync(f) && existsSync(kf) && readFileSync(kf, 'utf8') === k && !ep.canh.has(c.so)) return;
  ff(['-ss', String(c.vao), '-i', c.file, '-an', '-vf', `setpts=PTS/${sp.toFixed(4)},fps=${FPS},${crop},scale=${W}:${H}:flags=lanczos,${grade},format=yuv420p,trim=duration=${c.L.toFixed(3)}`,
    '-c:v', 'h264_nvenc', '-gpu', K4 ? '0' : '1', '-preset', 'p6', '-cq', K4 ? '18' : K1 ? '19' : '20', '-b:v', '0', '-g', String(FPS), f]);
  writeFileSync(kf, k); log('cảnh', c.so, c.L.toFixed(2) + 's', 'tốc', sp.toFixed(2));
});
// ---------- 5. PHỤ ĐỀ .ass ----------
const P = D.phu_de, fs = Math.round(P.co * W / 1080), y = Math.round(H * P.tren_xuong), mg = Math.round(110 * W / 1080);
const ts = (s) => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = (s % 60).toFixed(2).padStart(5, '0'); return `${h}:${String(m).padStart(2, '0')}:${x}`; };
let ass = `[Script Info]\nScriptType: v4.00+\nPlayResX: ${W}\nPlayResY: ${H}\nWrapStyle: 0\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n` +
  `Style: L,${P.font},${fs},&H00FFFFFF,&H00FFFFFF,&H${P.vien_mau || '70'}000000,&H${P.bong_mau || '50'}000000,0,0,0,0,100,100,${(fs * 0.04).toFixed(1)},0,1,${(fs / 16 * (P.vien || 1)).toFixed(1)},${Math.max(2, Math.round(fs / 16 * (P.bong || 1)))},5,${mg},${mg},0,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n`;
if (WM) ass = ass.replace('\n\n[Events]', `\nStyle: Kenh,${P.font},${Math.round(34 * W / 1080)},&H9EFFFFFF,&H9EFFFFFF,&H80000000,&H00000000,-1,0,0,0,100,100,${(34 * W / 1080 * 0.06).toFixed(1)},0,1,1,0,8,0,0,0,1\n\n[Events]`) + `Dialogue: 1,0:00:00.00,${ts(TONG + 5)},Kenh,,0,0,0,,{\\an8\\pos(${W / 2},${Math.round(115 * W / 1080)})}${WM}\n`;
for (const c of D.cau) ass += `Dialogue: 0,${ts(c.bd - 0.15)},${ts(c.bd + c.len + Math.min(c.nghi, 0.9))},L,,0,0,0,,{\\an5\\pos(${W / 2},${y})\\fad(${P.mo},${P.mo})\\blur${P.mo_vien ?? 4}}${c.loi}\n`;
writeFileSync(`build/phude-${RES}.ass`, ass);
// ---------- 6. ÂM THANH: giọng + vang + nhạc + chuông ----------
const ak = hash({ c: D.cau.map((c) => [c.file, c.len, c.bd, readFileSync(`giong/${c.id}.key`, 'utf8')]), n: D.nhac, ch: D.chuong, v: G.vang, T: TONG, ts: D.tan_so, ep: D.nen_ep, b: 3 });
if (!(existsSync('build/am.wav') && existsSync('build/am.key') && readFileSync('build/am.key', 'utf8') === ak)) {
  const ins = D.cau.flatMap((c) => ['-i', c.file]);
  const fc = D.cau.map((c, i) => `[${i}]adelay=${Math.round(c.bd * 1000)}:all=1[a${i}]`).join(';') + ';' + D.cau.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${D.cau.length}:normalize=0,apad=whole_dur=${TONG.toFixed(2)},aecho=0.8:0.85:${Math.round(70)}|${Math.round(140)}|${Math.round(260)}:${G.vang}|${(G.vang * 0.7).toFixed(2)}|${(G.vang * 0.45).toFixed(2)},acompressor=threshold=-20dB:ratio=2.5:attack=15:release=250,loudnorm=I=-16:TP=-2:LRA=9[v]`;
  ff([...ins, '-filter_complex', fc, '-map', '[v]', '-ar', '48000', '-ac', '2', 'build/giong.wav']);
  ff(['-ss', String(D.nhac.bat_dau), '-t', TONG.toFixed(2), '-i', D.nhac.file, '-af', `afade=t=in:d=3,afade=t=out:st=${(TONG - 4).toFixed(2)}:d=4,loudnorm=I=${D.nhac.lufs}:TP=-6`, '-ar', '48000', '-ac', '2', 'build/nhac.wav']);
  const C = D.chuong, tc = C.tai_doan.map((id) => D.doan.find((d) => d.id === id).bd);
  ff(['-ss', String(C.tu), '-t', String(C.dai), '-i', C.file, '-af', `afade=t=out:st=${C.dai - 4}:d=4,loudnorm=I=${C.lufs}:TP=-6`, '-ar', '48000', '-ac', '2', 'build/chuong1.wav']);
  // lớp tần số (tuỳ chọn): sine êm, nhịp binaural nếu có (tai phải = hz + nhip), lắc rất chậm, lọc hẹp
  const TS = D.tan_so;
  if (TS) ff(['-f', 'lavfi', '-i', `aevalsrc=0.5*sin(2*PI*${TS.hz}*t)|0.5*sin(2*PI*${TS.hz + (TS.nhip || 0)}*t):s=48000:d=${TONG.toFixed(2)}`, '-af',
    `tremolo=f=0.1:d=0.3,highpass=f=${Math.round(TS.hz * 0.7)},lowpass=f=${Math.round(TS.hz * 1.4)},afade=t=in:d=3,afade=t=out:st=${(TONG - 3).toFixed(2)}:d=3,loudnorm=I=${TS.lufs}:TP=-8`, '-ar', '48000', '-ac', '2', 'build/tanso.wav']);
  const bowl = tc.map((x, i) => `[s${i}]adelay=${Math.round(x * 1000)}:all=1[b${i}]`).join(';');
  // nền = nhạc (+ tần số); ép nhẹ nền khi có lời nếu D.nen_ep (sidechain theo giọng)
  const nen = (TS ? '[1][3]amix=inputs=2:normalize=0:duration=first' : '[1]anull') + (D.nen_ep ? '[nen0];[nen0][sc]sidechaincompress=threshold=0.04:ratio=2.5:attack=200:release=1400[nen]' : '[nen]');
  ff(['-i', 'build/giong.wav', '-i', 'build/nhac.wav', '-i', 'build/chuong1.wav', ...(TS ? ['-i', 'build/tanso.wav'] : []), '-filter_complex',
    `[0]asplit=2[vo][sc];${D.nen_ep ? '' : '[sc]anullsink;'}${nen};[2]asplit=${tc.length}${tc.map((_, i) => `[s${i}]`).join('')};${bowl};[vo][nen]${tc.map((_, i) => `[b${i}]`).join('')}amix=inputs=${2 + tc.length}:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11[o]`, '-map', '[o]', '-ar', '48000', 'build/am.wav']);
  writeFileSync('build/am.key', ak); log('âm thanh xong');
}
// ---------- 7. GHÉP: hoà tan 0,6 s + phụ đề + mở/đóng đen ----------
const vin = cs.flatMap((c) => ['-i', c.out]);
let fc = '', last = '[0:v]', off = 0;
cs.slice(1).forEach((c, i) => { off += cs[i].D; fc += `${last}[${i + 1}:v]xfade=transition=fade:duration=${X}:offset=${off.toFixed(3)}[x${i}];`; last = `[x${i}]`; });
fc += `${last}fade=t=in:d=1.2,fade=t=out:st=${(TONG - 2.6).toFixed(2)}:d=2.6,ass=build/phude-${RES}.ass:fontsdir=fonts,format=yuv420p[v]`;
const out = `xuat/${D.ten}-${RES}${D.hau_to || ''}${WM ? '-songkhoe' : ''}.mp4`;
ff([...vin, '-i', 'build/am.wav', '-filter_complex', fc, '-map', '[v]', '-map', `${cs.length}:a`, '-c:v', K4 ? 'hevc_nvenc' : 'h264_nvenc', '-gpu', '0', '-preset', 'p6', '-cq', K4 ? '19' : K1 ? '20' : '25', '-b:v', '0', ...(K4 ? ['-tag:v', 'hvc1'] : K1 ? ['-maxrate', '14M', '-bufsize', '28M', '-profile:v', 'high'] : ['-maxrate', '1.9M', '-bufsize', '4M']), '-c:a', 'aac', '-b:a', K4 ? '256k' : K1 ? '192k' : '128k', '-t', TONG.toFixed(2), '-movflags', '+faststart', out]);
writeFileSync(`build/moc-${RES}.json`, JSON.stringify({ tong: TONG, doan: D.doan.map((d) => ({ id: d.id, bd: +d.bd.toFixed(2), dai: +d.dai.toFixed(2) })), cau: D.cau.map((c) => ({ id: c.id, bd: +c.bd.toFixed(2), dai: +c.len.toFixed(2), loi: c.loi })), canh: cs.map((c) => ({ so: c.so, dai: +c.D.toFixed(2), toc: +c.sp.toFixed(2) })) }, null, 1));
log('XONG', out, TONG.toFixed(1) + 's');
