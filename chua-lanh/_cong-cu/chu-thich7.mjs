// Chú thích FB/IG/TikTok + tiêu đề YouTube cho 14 clip lịch 14–20/12 (06:30 & 21:30 giờ VN)
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
const ROOT = 'E:/CLAUDE CODE/xuong-media/chua-lanh';
const SANG = 'Nghe vào buổi sáng để bắt đầu ngày mới thật nhẹ nhàng.';
const DEM = 'Nghe trước khi ngủ, tắt đèn và để giọng đọc dẫn bạn đi.';
const KET = (hz) => [`Đeo tai nghe để cảm nhận nhạc tần số ${hz} Hz.`, 'Lưu lại và nghe lại khi bạn cần. 🙏',
  'Nội dung thiền dẫn dắt để thư giãn, không phải lời khuyên y tế.', 'Giọng đọc: AI. Video: Pexels.'];
const C = [
  // ngày, giờ, thư mục, file 1080, tiêu đề, câu mở, buổi, hz, hashtag riêng
  ['14/12', '06:30', 'binh-an-05', 'binh-an-05-1080-songkhoe.mp4', 'Tôi bình an 🕊️', 'Vài phút để trở về với chính mình.', 0, 528, '#bìnhan #khẳngđịnh'],
  ['14/12', '21:30', 'lucid-dream-01', 'lucid-dream-01-1080-tan-so-songkhoe.mp4', 'Thiền dẫn vào giấc mơ tỉnh 🌙', 'Một hành trình nhẹ nhàng vào giấc mơ tỉnh (lucid dream).', 1, 432, '#luciddream #giấcmơtỉnh'],
  ['15/12', '06:30', 'du-day-06', 'du-day-06-1080-songkhoe.mp4', 'Tôi đủ đầy 🌿', 'Mọi thứ bạn cần… đã ở trong bạn.', 0, 639, '#đủđầy #khẳngđịnh'],
  ['15/12', '21:30', 'tien-kiep-02', 'tien-kiep-02-1080-tan-so-songkhoe.mp4', 'Cánh cửa tiền kiếp 🚪', 'Một chuyến đi trong tưởng tượng qua cánh cửa của thời gian.', 1, 417, '#tiềnkiếp #thiềndẫndắt'],
  ['16/12', '06:30', 'bam-re-k10', 'bam-re-k10-1080-songkhoe.mp4', 'Bám rễ — đứng vững như cây 🌳', 'Khi lòng chao đảo, hãy nhớ mình có rễ.', 0, 396, '#bámrễ #vữngvàng'],
  ['16/12', '21:30', 'vu-tru-03', 'vu-tru-03-1080-tan-so-songkhoe.mp4', 'Bạn là bụi sao ✨', 'Nhìn lên bầu trời đêm và nhớ rằng bạn được làm từ bụi sao.', 1, 963, '#vũtrụ #bụisao'],
  ['17/12', '06:30', 'ngon-nui-k14', 'ngon-nui-k14-1080-songkhoe.mp4', 'Thiền ngọn núi ⛰️', 'Ngồi vững như núi, nhẹ như mây.', 0, 432, '#thiềnngọnnúi #vữngvàng'],
  ['17/12', '21:30', 'hoi-tho-k04', 'hoi-tho-k04-1080-songkhoe.mp4', 'Hơi thở 4-7-8 trước giấc ngủ 😴', 'Hít vào 4, giữ 7, thở ra 8 — để cơ thể chìm dần vào giấc ngủ.', 1, 174, '#hơithở478 #dễngủ'],
  ['18/12', '06:30', 'quet-anh-sang-k05', 'quet-anh-sang-k05-1080-songkhoe.mp4', 'Quét ánh sáng toàn thân ☀️', 'Để một vầng sáng ấm đi qua từng phần cơ thể.', 0, 417, '#quétcơthể #bodyscan'],
  ['18/12', '21:30', 'biet-on-dem-k12', 'biet-on-dem-k12-1080-songkhoe.mp4', 'Biết ơn trước khi ngủ 🌕', 'Khép lại một ngày bằng lời cảm ơn.', 1, 432, '#biếtơn #ngủngon'],
  ['19/12', '06:30', 'la-thu-k15', 'la-thu-k15-1080-songkhoe.mp4', 'Lá thư từ bạn của tương lai ✉️', 'Gặp phiên bản bình thản hơn của chính mình.', 0, 852, '#tươnglai #thiềndẫndắt'],
  ['19/12', '21:30', 'chiec-la-k07', 'chiec-la-k07-1080-songkhoe.mp4', 'Thả suy nghĩ như chiếc lá trôi 🍂', 'Mỗi suy nghĩ chỉ là một chiếc lá trôi qua dòng suối.', 1, 417, '#buôngbỏ #chánhniệm'],
  ['20/12', '06:30', 'dua-tre-k06', 'dua-tre-k06-1080-songkhoe.mp4', 'Gặp lại đứa trẻ bên trong 🌼', 'Có một đứa trẻ vẫn đang chờ bạn quay về.', 0, 639, '#đứatrẻbêntrong #yêuthươngbảnthân'],
  ['20/12', '21:30', 'dai-duong-k13', 'dai-duong-k13-1080-songkhoe.mp4', 'Bạn là đại dương 🌊', 'Cảm xúc như sóng, còn bạn là đại dương.', 1, 396, '#đạidương #cảmxúc'],
];
const unix = (d, h) => { const [dd, mm] = d.split('/').map(Number); const [hh, mi] = h.split(':').map(Number); return Date.UTC(2026, mm - 1, dd, hh - 7, mi) / 1000; };
const lich = [];
for (const [ngay, gio, dir, file, td, mo, dem, hz, tag] of C) {
  const tags = `#thiền #tĩnhtâm #tầnsố${hz}hz ${tag} ${dem ? '#thiềnngủ' : '#thiềnbuổisáng'} #sốngkhoẻmỗingày`;
  const cap = [td, mo, dem ? DEM : SANG, ...KET(hz), tags].join('\n');
  if (/chữa|trị|thuốc/i.test(cap)) throw new Error('từ cấm: ' + dir);
  const yt = { title: `${td.replace(/\s*\p{Extended_Pictographic}.*$/u, '').trim()} | Thiền ${hz} Hz #shorts`.slice(0, 100),
    description: cap, tags: ['thiền', 'tĩnh tâm', `tần số ${hz}hz`, dem ? 'thiền ngủ' : 'thiền buổi sáng', 'sống khoẻ mỗi ngày'], synthetic: true, publishAt: new Date(unix(ngay, gio) * 1000).toISOString() };
  mkdirSync(`${ROOT}/${dir}/dang`, { recursive: true });
  writeFileSync(`${ROOT}/${dir}/dang/caption.txt`, cap + '\n');
  writeFileSync(`${ROOT}/${dir}/dang/yt.json`, JSON.stringify(yt, null, 1));
  const f = `${ROOT}/${dir}/xuat/${file}`;
  lich.push({ ngay, gio, unix: unix(ngay, gio), dir, file: f, co_file: existsSync(f), tieu_de: td });
}
writeFileSync(`${ROOT}/_tim7/lich7.json`, JSON.stringify(lich, null, 1));
console.table(lich.map((l) => ({ ngay: l.ngay, gio: l.gio, unix: l.unix, dir: l.dir, co_file: l.co_file })));
