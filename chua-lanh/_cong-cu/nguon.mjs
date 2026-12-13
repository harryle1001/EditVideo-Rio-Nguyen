// node nguon.mjs <thư mục clip> [--so] : ghi nguon-footage.md; --so thì thêm dòng vào sổ footage-used.md
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
const dir = process.argv[2]; process.chdir(dir);
const D = JSON.parse(readFileSync('du-an.json', 'utf8'));
const tong = JSON.parse(readFileSync('build/moc-720p.json', 'utf8')).tong;
const md = [`# ${D.tieu_de || D.ten} — nguồn`, '', `Độ dài bản 720p: ${Math.floor(tong / 60)} phút ${Math.round(tong % 60)} giây (${tong.toFixed(1)} s).`, '',
  '| Cảnh | Pexels id | Tác giả | Gốc | Link |', '|---|---|---|---|---|',
  ...D.canh.map((c) => `| ${c.so} | ${c.pexels_id} | ${c.tac_gia} | ${c.goc} | ${c.nguon} |`), '',
  `- Nhạc: ${D.nhac.nguon} (Pixabay Content License).`, `- Chuông: ${D.chuong.nguon}.`,
  `- Giọng: VieNeu TTS "${D.giong.vieneu_giong}" (chạy trên máy), hậu kỳ vang + nén, -14 LUFS.`,
  '- Video: Pexels License, dùng miễn phí cả thương mại. Không có người, không dùng AI.', ''].join('\n');
writeFileSync('nguon-footage.md', md);
if (process.argv.includes('--so')) appendFileSync('E:/CLAUDE CODE/notes/footage-used.md', '\n' + D.canh.map((c) => `- ${c.nguon} | từ ${c.vao} s, chạy ≤0,8× | Chữa lành ${D.ten} cảnh ${c.so} (tác giả Pexels: ${c.tac_gia}, id ${c.pexels_id}) | 2026-12-13`).join('\n') + '\n');
console.log('ok', D.ten, tong.toFixed(1));
