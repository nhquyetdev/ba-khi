// v2.48.0 — the five hidden ones. One lives in every region, each one's fall wakes the next, and all of them stand between the World Tree and the Seraphim.
// start zone (a lantern to follow) → City (the Broken Bridge) → Library (the key) → Olympus (the bowl) → Wood (the rainbow).
// This file: the lantern trail, levels, traits, words. Drawing: render71.js.
'use strict';

/* where the lantern may stand (zone-local). A run picks five of them, always far apart */
const PIL_SPOTS = [[-2700, 1500], [2800, 1350], [-3300, -1500], [3300, -1400], [-6500, 700], [-7450, 1950], [6150, 80], [5350, -2480], [7850, -1780], [7150, 1700], [-700, -5650], [700, -5900], [0, 3500]];
const PIL_N = 5, PIL_AT = [0, 5050];
const pilWay = s => { const out = []; let n = 0, last = [0, 0]; while (out.length < PIL_N && n < 400) { const i = Math.floor(woodH(s*0.0137 + 5, n++)*PIL_SPOTS.length), p = PIL_SPOTS[i]; if (!p || out.includes(i) || (out.length && Math.hypot(p[0] - last[0], p[1] - last[1]) < 3600)) continue; out.push(i); last = p; } return out.map(i => PIL_SPOTS[i]); };
const pilRun = S => (S && S.hv && S.hv.pil) || null;
const pilDone = S => { const p = pilRun(S); return !!p && p.n >= PIL_N; };
/* the lantern that burns now, in world units (null: none) */
const pilNow = S => { const p = pilRun(S); return p && p.n < PIL_N && !hvDown(S, 'h_pilgrim') ? hvnPt(HVN.zones[0], ...pilWay(p.s)[p.n]) : null; };

HVN.zones[0].boss.push(['h_pilgrim', ...PIL_AT]);
Object.assign(HV_SECRET, { h_pilgrim: S => pilDone(S) || hvDown(S, 'h_pilgrim') });
HV_TRAIT.h_pilgrim = [['rebirth'], ['regen'], 0.66];

/* what is whispered when one falls: where the next one stirs. No names, no numbers */
const HV_STIR = { h_yggdrasil: 'stir1', h_pilgrim: 'stir2', h_veiled: 'stir3', h_unwritten: 'stir4', h_hades: 'stir5', h_skollhati: 'stir6', h_seraphim: 'stir7' };
Object.assign(I18N.en, { pilOut: 'The lantern goes out. Another one is lit.', pilLast: 'Where you first woke, someone has been waiting.',
  stir1: 'Far below, where you first woke, someone has lit a lantern.', stir2: 'Somewhere, a road that ended in the sky remembers where it was going.', stir3: 'Among the silent shelves, a page turns by itself.', stir4: 'Under the mountain, someone nobody sees lifts his head.', stir5: 'In the wood, the great wheels grow slow.', stir6: 'The six wings have opened.', stir7: 'Behind him, the door is no longer locked.' });
Object.assign(I18N.vi, { pilOut: 'Đèn lồng vụt tắt. Một ngọn khác vừa sáng lên.', pilLast: 'Nơi bạn tỉnh dậy lần đầu, có người vẫn đang đợi.',
  stir1: 'Xa phía dưới, nơi bạn tỉnh dậy lần đầu, ai đó vừa thắp một ngọn đèn lồng.', stir2: 'Đâu đó, con đường cụt giữa trời đã nhớ ra nơi nó từng dẫn đến.', stir3: 'Giữa những kệ sách lặng im, một trang giấy tự lật.', stir4: 'Dưới lòng núi, kẻ không ai nhìn thấy vừa ngẩng đầu.', stir5: 'Trong rừng, những bánh xe lớn quay chậm dần.', stir6: 'Sáu cánh đã mở ra.', stir7: 'Sau lưng ngài, cánh cửa không còn khóa nữa.' });
