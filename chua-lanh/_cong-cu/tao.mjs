// Tạo thư mục clip 02 + 03 theo khuôn clip 01: picks, loi, du-an.json, chép dung.mjs + font
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, cpSync, existsSync } from 'node:fs';
const ROOT = 'E:/CLAUDE CODE/xuong-media/chua-lanh';
const all = JSON.parse(readFileSync(ROOT + '/_tim23/cand/all.json', 'utf8'));
const M = 'E:/ai-cache/nhac/pixabay-tan-so/';
const T0 = [0, 8, 21, 42, 63, 76, 84, 89];
const SC = { d1: [[1, 8]], d2: [[2, 8], [3, 5]], d3: [[4, 8], [5, 5], [6, 8]], d4: [[7, 8], [8, 5], [9, 8]], d5: [[10, 8], [11, 5]], d6: [[12, 8]], d7: [[13, 5]] };
const CLIPS = [
 { ten: 'tien-kiep-02', tieu_de: 'Cánh cửa tiền kiếp',
   nhac: { file: M + '373820_Soft_Piano_Healing_Ambient_-_Reincarnati.mp3', bat_dau: 30, lufs: -40, nguon: 'Pixabay Music #373820 Soft Piano Healing Ambient - Reincarnation' },
   pick: { 1: ['t1', 0], 2: ['t2', 0], 3: ['t3', 1], 4: ['t4', 2], 5: ['t5', 1], 6: ['t6', 0], 7: ['t7', 1], 8: ['t8', 0], 9: ['t9', 1], 10: ['t10', 0], 11: ['t11', 6], 12: ['t12', 2], 13: ['t13', 0] },
   loi: [
    'Có những ký ức… không thuộc về kiếp này. — Đêm nay… ta sẽ mở cánh cửa ấy.',
    'Thở vào… như sóng dâng lên. — Thở ra… như sóng rút về biển. — Mỗi hơi thở… đưa bạn lùi xa hơn… về phía sau thời gian.',
    'Hãy hình dung một con đường mòn… dẫn vào màn sương. — Bạn bước đi… chậm rãi. — Mỗi bước… là một năm trôi ngược. — Mười năm… một trăm năm… một nghìn năm. — Đến cuối con đường… có một cánh cửa đang chờ bạn.',
    'Mở cửa ra. — Nhìn xuống đôi chân bạn… bạn đang đứng ở đâu? — Ánh sáng thế nào… không khí ra sao? — Đừng cố nghĩ ra câu trả lời. — Hãy để hình ảnh đầu tiên… tự đến với bạn.',
    'Người ấy… cũng là bạn. — Họ đã yêu, đã mất, đã học. — Hãy hỏi họ… điều bạn cần nhớ lại hôm nay.',
    'Cảm ơn họ. — Mang theo bài học ấy… và để lại nỗi đau ở lại phía sau.',
    'Bước qua cửa… trở về đây. — Nhẹ hơn… và trọn vẹn hơn.'] },
 { ten: 'vu-tru-03', tieu_de: 'Bạn là bụi sao',
   nhac: { file: M + '294576_Theta_Sleep_Meditation_-_Dreamy_Stars.mp3', bat_dau: 30, lufs: -40, nguon: 'Pixabay Music #294576 Theta Sleep Meditation - Dreamy Stars' },
   pick: { 1: ['v1', 2], 2: ['v5', 5], 3: ['v3', 1], 4: ['v4', 0], 5: ['v5', 0], 6: ['v6', 1], 7: ['v7', 4], 8: ['v9', 0], 9: ['v9', 7], 10: ['v10', 4], 11: ['v11', 1], 12: ['v12', 0], 13: ['v13', 0] },
   loi: [
    'Mỗi nguyên tử trong cơ thể bạn… từng ở trong lòng một vì sao.',
    'Hãy nằm yên. — Cảm nhận sức nặng cơ thể… trao trọn cho mặt đất. — Đất đang giữ bạn. — Bạn không cần giữ gì nữa cả.',
    'Giờ… hãy để ý thức bay lên. — Qua mái nhà… qua những tầng mây. — Trái Đất nhỏ dần dưới chân bạn. — Xanh… lặng lẽ… và đẹp đến nao lòng. — Bạn vẫn thở… chậm… và đều.',
    'Ở đây… không còn trên hay dưới. — Không còn hôm qua… hay ngày mai. — Chỉ có ánh sáng… và khoảng lặng giữa các vì sao. — Hãy nghe… khoảng lặng ấy. — Đó cũng là tiếng nói… bên trong bạn.',
    'Mọi thứ đều nối với nhau. — Thuỷ triều nghe theo mặt trăng. — Và trái tim bạn… nghe theo vũ trụ.',
    'Bạn chưa bao giờ cô đơn. — Bạn là một phần của tất cả.',
    'Hãy trở về… mang theo ánh sao trong mình.'] },
];
const base = JSON.parse(readFileSync(ROOT + '/lucid-dream-01/du-an.json', 'utf8'));
for (const C of CLIPS) {
  const dir = `${ROOT}/${C.ten}`;
  for (const s of ['src', 'tools', 'xuat', 'build', 'vo']) mkdirSync(`${dir}/${s}`, { recursive: true });
  copyFileSync(ROOT + '/lucid-dream-01/dung.mjs', dir + '/dung.mjs');
  if (!existsSync(dir + '/fonts')) cpSync(ROOT + '/lucid-dream-01/fonts', dir + '/fonts', { recursive: true });
  const picks = Object.entries(C.pick).map(([n, [k, i]]) => { const c = all[k][i]; return { n: +n, id: c.id, wh: c.wh, bwh: c.bwh, user: c.user, slug: c.slug, url: `https://www.pexels.com/video/${c.slug}-${c.id}/`, best: c.best }; });
  const ids = picks.map((p) => p.id); if (new Set(ids).size !== 13) throw new Error('trùng id trong ' + C.ten);
  writeFileSync(dir + '/picks.json', JSON.stringify(picks, null, 1));
  const doan = C.loi.map((t, i) => ({ id: 'd' + (i + 1), t0: T0[i], t1: T0[i + 1], text: t }));
  writeFileSync(dir + '/loi.json', JSON.stringify(doan, null, 1));
  const cau = [];
  for (const d of doan) {
    const parts = d.text.split(/\s*—\s*/).filter(Boolean);
    parts.forEach((p, pi) => {
      const sub = p.split('…').map((x) => x.trim());
      sub.forEach((s, si) => {
        if (!s) return;
        const last = si === sub.length - 1;
        const nghi = !last ? 1.6 : pi < parts.length - 1 ? 1 : 0.8;
        cau.push({ doan: d.id, loi: s + (nghi === 1.6 ? '…' : ''), nghi });
      });
    });
  }
  cau.forEach((c, i) => (c.id = 'c' + String(i + 1).padStart(2, '0')));
  const du = { ...base, ten: C.ten, tieu_de: C.tieu_de, nhac: C.nhac,
    doan: doan.map(({ id, t0, t1 }) => ({ id, t0, t1 })),
    cau: cau.map(({ id, doan, loi, nghi }) => ({ id, doan, loi, nghi })),
    canh: Object.entries(SC).flatMap(([d, arr]) => arr.map(([n, w]) => { const p = picks.find((x) => x.n === n); return { so: n, doan: d, nang: w, file: `src/c${n}.mp4`, vao: 0.5, toc: 0.8, giua_x: 0.5, nguon: p.url, tac_gia: p.user, pexels_id: p.id, goc: p.bwh }; })) };
  writeFileSync(dir + '/du-an.json', JSON.stringify(du, null, 1));
  writeFileSync(dir + '/tai.txt', picks.map((p) => `${p.best}\t${dir}/src/c${p.n}.mp4`).join('\n'));
  console.log(C.ten, 'câu', cau.length, 'cảnh', du.canh.length);
}
