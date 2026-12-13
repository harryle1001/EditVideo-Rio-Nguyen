// Tạo thư mục clip 05 "Tôi bình an" và 06 "Tôi đủ đầy" theo khuôn clip 04 (giọng mẫu B, tần số to)
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, cpSync } from 'node:fs';
const ROOT = 'E:/CLAUDE CODE/xuong-media/chua-lanh';
const A = JSON.parse(readFileSync(ROOT + '/_tim04/cand/all56.json', 'utf8'));
const T0 = [0, 8, 21, 42, 63, 76, 84, 89];
const SC = { d1: [[1, 8]], d2: [[2, 8], [3, 5]], d3: [[4, 8], [5, 5], [6, 8]], d4: [[7, 8], [8, 5], [9, 8]], d5: [[10, 8], [11, 5]], d6: [[12, 8]], d7: [[13, 5]] };
const M = 'E:/ai-cache/nhac/pixabay-tan-so/';
const CLIP = [
  { ten: 'binh-an-05', tieu_de: 'Tôi bình an', hz: 528, nhac: ['314732_Relaxing_Piano_on_528_Hz.mp3', 'Pixabay Music #314732 Relaxing Piano on 528 Hz'], k: 'e',
    pick: { 1: 6, 2: 2, 3: 3, 4: 10, 5: 0, 6: 5, 7: 5, 8: 8, 9: 7, 10: 11, 11: 9, 12: 4, 13: 7 },
    loi: ['Ngay lúc này… tôi đang bình an. — Tôi cho phép mình… dừng lại.',
      'Tôi biết ơn hơi thở vào. — Tôi biết ơn hơi thở ra. — Mỗi hơi thở… là một món quà.',
      'Tôi biết ơn cơ thể này. — Đôi chân đã đưa tôi đi rất xa. — Đôi tay đã làm bao điều. — Trái tim chưa từng nghỉ ngơi… dù chỉ một giây. — Cảm ơn… cơ thể của tôi.',
      'Những lo âu… tôi xin đặt xuống. — Như sóng đặt lại bọt trắng trên bờ. — Tôi không cần vội. — Không cần trở thành ai khác. — Tôi đã đủ… ngay khi là chính mình.',
      'Bình an không ở đâu xa. — Bình an… là ngôi nhà bên trong tôi.',
      'Tôi trở về nhà. — Tôi đã về đến nơi.',
      'Tôi biết ơn. — Tôi bình an.'] },
  { ten: 'du-day-06', tieu_de: 'Tôi đủ đầy', hz: 639, nhac: ['477349_Sunset_Glow_(639_Hz_Meditation).mp3', 'Pixabay Music #477349 Sunset Glow (639 Hz Meditation)'], k: 'f',
    pick: { 1: 6, 2: 0, 3: 1, 4: 14, 5: 0, 6: 4, 7: 9, 8: 0, 9: 2, 10: 7, 11: 0, 12: 0, 13: 5 },
    loi: ['Tôi không thiếu gì cả. — Mọi thứ tôi cần… đã ở trong tôi.',
      'Tôi biết ơn những ngày mưa. — Vì nhờ mưa… tôi biết quý ánh nắng. — Mọi điều đến với tôi… đều mang theo một bài học.',
      'Tôi đang lớn lên mỗi ngày. — Chậm thôi… nhưng chắc chắn. — Như cây rừng… không vội vàng… mà vẫn chạm tới bầu trời. — Tôi tin vào nhịp sống của chính mình.',
      'Tôi chấp nhận mọi phần của mình. — Cả những vết xước… những lần vấp ngã. — Chúng làm tôi mạnh mẽ hơn. — Như hoa dại… vẫn nở trên đá cứng. — Tôi tự hào về hành trình của tôi.',
      'Lòng tôi rộng như biển. — Nhẹ như mây trời.',
      'Tôi đủ đầy. — Tôi trọn vẹn.',
      'Cảm ơn… vì tôi là tôi.'] },
];
const base = JSON.parse(readFileSync(ROOT + '/biet-on-04/du-an.json', 'utf8'));
const tai = [];
for (const C of CLIP) {
  const dir = `${ROOT}/${C.ten}`;
  for (const s of ['src', 'xuat', 'build', 'vo']) mkdirSync(`${dir}/${s}`, { recursive: true });
  copyFileSync(ROOT + '/biet-on-04/dung.mjs', dir + '/dung.mjs');
  cpSync(ROOT + '/biet-on-04/fonts', dir + '/fonts', { recursive: true });
  const picks = Object.entries(C.pick).map(([n, i]) => { const c = A[C.k + n][i]; if (!c) throw new Error(`thiếu ${C.k}${n}/${i}`);
    return { n: +n, id: c.id, bwh: c.bwh, user: c.user, url: `https://www.pexels.com/video/${c.slug.split('~')[0]}-${c.id}/`, best: c.best }; });
  if (new Set(picks.map((p) => p.id)).size !== 13) throw new Error('trùng id');
  writeFileSync(dir + '/picks.json', JSON.stringify(picks, null, 1));
  const doan = C.loi.map((t, i) => ({ id: 'd' + (i + 1), t0: T0[i], t1: T0[i + 1], text: t }));
  const cau = [];
  for (const d of doan) {
    const parts = d.text.split(/\s*—\s*/).filter(Boolean);
    parts.forEach((p, pi) => p.split('…').map((x) => x.trim()).forEach((s, si, sub) => {
      if (!s) return; const last = si === sub.length - 1;
      const nghi = !last ? 1.2 : pi < parts.length - 1 ? 0.7 : 0.6;
      cau.push({ doan: d.id, loi: s + (nghi === 1.2 ? '…' : ''), nghi });
    }));
  }
  cau.forEach((c, i) => (c.id = 'c' + String(i + 1).padStart(2, '0')));
  const du = { ...base, ten: C.ten, tieu_de: C.tieu_de, hau_to: '',
    nhac: { file: M + C.nhac[0], bat_dau: 10, lufs: -33, nguon: C.nhac[1] },
    tan_so: { hz: C.hz, lufs: -31 },
    doan: doan.map(({ id, t0, t1 }) => ({ id, t0, t1 })), cau,
    canh: Object.entries(SC).flatMap(([d, arr]) => arr.map(([n, w]) => { const p = picks.find((x) => x.n === n);
      return { so: n, doan: d, nang: w, file: `src/c${n}.mp4`, vao: 0.5, toc: 0.8, giua_x: 0.5, nguon: p.url, tac_gia: p.user, pexels_id: p.id, goc: p.bwh }; })) };
  writeFileSync(dir + '/du-an.json', JSON.stringify(du, null, 1));
  picks.forEach((p) => tai.push(`${p.best}\t${dir}/src/c${p.n}.mp4`));
  console.log(C.ten, 'câu', cau.length, 'cảnh', du.canh.length, picks.map((p) => p.id + ':' + p.bwh).join(' '));
}
writeFileSync(ROOT + '/_tim04/tai56.txt', tai.join('\n'));
