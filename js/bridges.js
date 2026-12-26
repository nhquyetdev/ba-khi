// v2.41.0 — the bridges are no longer empty: each has its own two foes (one of them an elite) and its own level.
// A bridge is named by its link 'zoneA-zoneB' (see hvnSegs). The landings belong to the islands, so fights start out on the span.
'use strict';
/* v2.48 at(t): the level along the span, t = 0 at the first zone. A bridge never throws you from Lv 400 to Lv 900000 in one step */
const HV_BRIDGE = {
  '1-2': { lv: 640000, at: t => t < 0.5 ? 150 : 640000,   mob: 'hm_rootling', elite: 'he_strangler' },   /* roots: Threshold ↔ World Tree garden */
  '1-3': { lv: 95,   mob: 'hm_milestone', elite: 'he_tollkeeper' }, /* marble road: Threshold ↔ Holy City */
  '1-6': { lv: 900000, at: t => Math.round(400*Math.pow(2250, Math.min(1, Math.max(0, t)*1.08))),   mob: 'hm_stairmote', elite: 'he_steplion' },   /* stairs of light: Threshold ↔ Gate */
  '2-4': { lv: 220000, at: t => t < 0.5 ? 220000 : 48000, mob: 'hm_chainwraith', elite: 'he_stormvulture' }, /* storm stones: garden ↔ Olympus */
  '3-5': { lv: 5000, mob: 'hm_courier', elite: 'he_censor' },       /* loose pages: Holy City ↔ Library */
  '4-5': { lv: 35000, mob: 'hm_candlereader', elite: 'he_bookwyrm' },/* long scroll: Olympus ↔ Library back yard */
};
const foePair2 = b => ({ mob: [b.mob], elite: [b.elite] });
Object.assign(HV_MOBS, {
  hm_rootling: { id: 'hm_rootling', en: 'Rootling', vi: 'Mầm Rễ Tinh', hue: 110, el: 'water', s: [1.1, 0.9, 1.1, 0] },
  he_strangler: { id: 'he_strangler', en: 'Strangler Vine', vi: 'Dây Siết Cổ', hue: 130, el: 'dark', elite: 1, s: [1.2, 1.05, 0.95, 0.02] },
  hm_milestone: { id: 'hm_milestone', en: 'Walking Milestone', vi: 'Cột Mốc Biết Đi', hue: 40, el: 'light', s: [1.3, 0.8, 1.15, 0] },
  he_tollkeeper: { id: 'he_tollkeeper', en: 'Tollkeeper Angel', vi: 'Thiên Sứ Thu Phí', hue: 48, el: 'light', elite: 1, s: [1.05, 1.1, 1, 0.03] },
  hm_stairmote: { id: 'hm_stairmote', en: 'Stair Glimmer', vi: 'Đốm Sáng Bậc Thang', hue: 52, el: 'light', s: [0.75, 1.2, 0.9, 0.12] },
  he_steplion: { id: 'he_steplion', en: 'Lion of the Steps', vi: 'Sư Tử Giữ Thềm', hue: 35, el: 'fire', elite: 1, s: [1.2, 1.1, 1, 0] },
  hm_chainwraith: { id: 'hm_chainwraith', en: 'Chain Wraith', vi: 'Oan Hồn Xích Sắt', hue: 220, el: 'dark', s: [1, 1.05, 1.05, 0.04] },
  he_stormvulture: { id: 'he_stormvulture', en: 'Storm Vulture', vi: 'Kền Kền Bão', hue: 210, el: 'thunder', elite: 1, s: [0.95, 1.18, 0.92, 0.1] },
  hm_courier: { id: 'hm_courier', en: 'Lost Courier', vi: 'Người Đưa Thư Lạc', hue: 20, el: 'fire', s: [0.9, 1.1, 0.95, 0.1] },
  he_censor: { id: 'he_censor', en: 'Censor Knight', vi: 'Kỵ Sĩ Kiểm Duyệt', hue: 350, el: 'dark', elite: 1, s: [1.25, 1, 1.15, 0] },
  hm_candlereader: { id: 'hm_candlereader', en: 'Candle Reader', vi: 'Kẻ Đọc Dưới Nến', hue: 38, el: 'fire', s: [1, 1.05, 1, 0.05] },
  he_bookwyrm: { id: 'he_bookwyrm', en: 'Bookmark Wyrm', vi: 'Mãng Xà Đánh Dấu', hue: 5, el: 'thunder', elite: 1, s: [1.15, 1.12, 0.92, 0.06] },
});
