// Tạo thư mục clip 04 "Tôi biết ơn, tôi giàu có" theo khuôn clip 01 (giọng mẫu B)
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, cpSync } from 'node:fs';
const ROOT = 'E:/CLAUDE CODE/xuong-media/chua-lanh', dir = ROOT + '/biet-on-04';
const A = { ...JSON.parse(readFileSync(ROOT + '/_tim04/cand/all1.json', 'utf8')), ...JSON.parse(readFileSync(ROOT + '/_tim04/cand/all2.json', 'utf8')) };
const T0 = [0, 8, 21, 42, 63, 76, 84, 89];
const SC = { d1: [[1, 8]], d2: [[2, 8], [3, 5]], d3: [[4, 8], [5, 5], [6, 8]], d4: [[7, 8], [8, 5], [9, 8]], d5: [[10, 8], [11, 5]], d6: [[12, 8]], d7: [[13, 5]] };
const pick = { 1: ['b1', 0], 2: ['c2b', 5], 3: ['b3', 1], 4: ['c4b', 1], 5: ['b5', 0], 6: ['c6', 0], 7: ['c7b', 1], 8: ['b8', 3], 9: ['b9', 0], 10: ['b10', 3], 11: ['b11', 2], 12: ['b12', 1], 13: ['b13', 4] };
const loi = [
  'Hôm nay… tôi thức dậy trong biết ơn. — Và tôi biết: tôi đang giàu có.',
  'Tôi biết ơn hơi thở này. — Biết ơn trái tim vẫn đập đều. — Biết ơn đôi mắt… được nhìn thấy một ngày mới.',
  'Sự giàu có… bắt đầu từ bên trong. — Tôi giàu sức khoẻ. — Tôi giàu tình thương. — Tôi giàu những người luôn ở bên tôi. — Mỗi điều tôi biết ơn… lại nở ra gấp bội.',
  'Tiền bạc đến với tôi… dễ dàng và tự nhiên. — Như dòng sông tìm về biển. — Tôi đón nhận nó với lòng biết ơn. — Tôi dùng nó để lo cho gia đình… và giúp đỡ người khác. — Càng cho đi… tôi càng nhận lại.',
  'Tôi xứng đáng với sự đủ đầy. — Tôi mở lòng… đón mọi điều tốt đẹp.',
  'Cảm ơn cuộc sống. — Cảm ơn chính tôi.',
  'Tôi biết ơn. — Tôi giàu có. — Và mọi thứ… đều đang đến.'];
for (const s of ['src', 'xuat', 'build', 'vo']) mkdirSync(`${dir}/${s}`, { recursive: true });
copyFileSync(ROOT + '/lucid-dream-01/dung.mjs', dir + '/dung.mjs');
cpSync(ROOT + '/lucid-dream-01/fonts', dir + '/fonts', { recursive: true });
const picks = Object.entries(pick).map(([n, [k, i]]) => { const c = A[k][i]; return { n: +n, id: c.id, bwh: c.bwh, user: c.user, url: `https://www.pexels.com/video/${c.slug}-${c.id}/`, best: c.best }; });
if (new Set(picks.map((p) => p.id)).size !== 13) throw new Error('trùng id');
writeFileSync(dir + '/picks.json', JSON.stringify(picks, null, 1));
const doan = loi.map((t, i) => ({ id: 'd' + (i + 1), t0: T0[i], t1: T0[i + 1], text: t }));
const cau = [];
for (const d of doan) {
  const parts = d.text.split(/\s*—\s*/).filter(Boolean);
  parts.forEach((p, pi) => p.split('…').map((x) => x.trim()).forEach((s, si, sub) => {
    if (!s) return; const last = si === sub.length - 1;
    const nghi = !last ? 1.2 : pi < parts.length - 1 ? 0.7 : 0.6; // nhịp nhanh hơn clip 01–03 (1,6 / 1 / 0,8)
    cau.push({ doan: d.id, loi: s + (nghi === 1.2 ? '…' : ''), nghi });
  }));
}
cau.forEach((c, i) => (c.id = 'c' + String(i + 1).padStart(2, '0')));
const base = JSON.parse(readFileSync(ROOT + '/lucid-dream-01/du-an.json', 'utf8'));
const du = { ...base, ten: 'biet-on-04', tieu_de: 'Tôi biết ơn, tôi giàu có',
  giong: { ...base.giong, vieneu_giong: 'Thiện Minh', cham: 0.95, ha_ban_cung: 0.5, vang: 0.14 },
  nhac: { file: 'E:/ai-cache/nhac/pixabay-tan-so/396253_Calm_Piano_528_Hz.mp3', bat_dau: 20, lufs: -33, nguon: 'Pixabay Music #396253 Calm Piano 528 Hz' },
  nen_ep: true,
  mau: { bao_hoa: 1.05, tuong_phan: 1.03, tim_toi: 0, am_sang: 0.05 },
  phu_de: { font: 'Be Vietnam Pro Medium', co: 84, tren_xuong: 0.618, mo: 340, vien: 2.2, bong: 2.4, vien_mau: '40', bong_mau: '30', mo_vien: 2 },
  doan: doan.map(({ id, t0, t1 }) => ({ id, t0, t1 })), cau,
  canh: Object.entries(SC).flatMap(([d, arr]) => arr.map(([n, w]) => { const p = picks.find((x) => x.n === n); return { so: n, doan: d, nang: w, file: `src/c${n}.mp4`, vao: 0.5, toc: 0.8, giua_x: 0.5, nguon: p.url, tac_gia: p.user, pexels_id: p.id, goc: p.bwh }; })) };
writeFileSync(dir + '/du-an.json', JSON.stringify(du, null, 1));
writeFileSync(dir + '/tai.txt', picks.map((p) => `${p.best}\t${dir}/src/c${p.n}.mp4`).join('\n'));
console.log('câu', cau.length, 'cảnh', du.canh.length);
