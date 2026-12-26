// ===================== v3.0 — after Deus: attack effects, the weapon slot, Heaven falls =====================
/* what opens once Deus has fallen for the first time: S.hvnFall (kept forever). S.akx = the chosen attack effect, S.wpn = the weapon carried. Both are looks only. */
const ATK_FX = [
  { id: 'bolt',   en: 'Lightning',        vi: 'Tia Sét' },
  { id: 'moon',   en: 'Crescent Cut',     vi: 'Trảm Nguyệt' },
  { id: 'swords', en: 'Ten Thousand Swords', vi: 'Vạn Kiếm Quy Tông' },
  { id: 'stars',  en: 'Falling Stars',    vi: 'Tinh Vẫn' },
  { id: 'dragon', en: 'Rising Dragon',    vi: 'Thăng Long' },
  { id: 'palm',   en: 'Palm of Heaven',   vi: 'Thiên Chưởng' },
  { id: 'petal',  en: 'Petal Storm',      vi: 'Vũ Hoa' },
  { id: 'ink',    en: 'One Stroke',       vi: 'Nhất Bút' },
  { id: 'void',   en: 'Black Star',       vi: 'Hắc Tinh' },
  { id: 'light',  en: 'The First Light',  vi: 'Ánh Sáng Đầu Tiên' } ];
/* b: the boss of Heaven it belonged to */
const WEAPONS = [
  { id: 'order',   b: 'h_commander', en: "Commander's Order", vi: 'Quân Lệnh' },
  { id: 'wheel',   b: 'h_ophanim',   en: 'Wheel of Eyes',     vi: 'Luân Nhãn' },
  { id: 'fallen',  b: 'h_lucifer',   en: 'Morningfall',       vi: 'Thần Tinh Rơi' },
  { id: 'bow',     b: 'h_yggdrasil', en: 'First Branch',      vi: 'Cành Đầu Tiên' },
  { id: 'flame',   b: 'h_seraphim',  en: 'Sixfold Flame',     vi: 'Lục Dực Hỏa' },
  { id: 'word',    b: 'h_deus',      en: 'The First Word',    vi: 'Lời Đầu Tiên' },
  { id: 'lantern', b: 'h_pilgrim',   en: 'The Last Lantern',  vi: 'Ngọn Đèn Cuối' },
  { id: 'sickle',  b: 'h_veiled',    en: 'Bound Sickle',      vi: 'Liềm Xiềng' },
  { id: 'quill',   b: 'h_unwritten', en: 'Nameless Quill',    vi: 'Bút Vô Danh' },
  { id: 'bident',  b: 'h_hades',     en: 'Unseen Bident',     vi: 'Song Xỉ Vô Hình' },
  { id: 'scythe',  b: 'h_skollhati', en: 'Scythe of the Hour', vi: 'Lưỡi Hái Giao Thời' } ];
/* v3.0.1 what Deus leaves you: these two. The rest is painted and waits, locked */
const CROWN = { atk: ['bolt', 'light'], wpn: ['word'] };
const crownAll = S => !!(typeof window !== 'undefined' && window.GODK_TESTER && S.crownAll);   /* tester: see all of them */
const crowned = S => !!(S && S.hvnFall);
const wpnGot = (S, id) => { const w = WEAPONS.find(w => w.id === id); return !!(w && crowned(S) && (CROWN.wpn.includes(id) || crownAll(S))); };
const akxGot = (S, id) => crowned(S) && (CROWN.atk.includes(id) || crownAll(S));
const wpnOf = S => S.wpn && wpnGot(S, S.wpn) ? S.wpn : '';
const akxOf = S => ATK_FX.some(a => a.id === S.akx) && akxGot(S, S.akx) ? S.akx : 'bolt';
Object.assign(I18N.en, { tabAtk: 'Attack', tabWpn: 'Weapon', wpnNone: 'Empty hands', lockedS: 'Locked', crownGot: 'Wardrobe: Attack · Weapon', fallA: 'And on the last day, there was no one left to hold it up.', fallB: 'Heaven has fallen.',
  hvPick: 'Where to?', hvWhole: 'Heaven', hvBroken: 'Heaven — Collapsed', hvBrokenS: 'Next update' });
Object.assign(I18N.vi, { tabAtk: 'Đòn đánh', tabWpn: 'Vũ khí', wpnNone: 'Tay không', lockedS: 'Đang khóa', crownGot: 'Tủ đồ: Đòn đánh · Vũ khí', fallA: 'Và ngày cuối cùng, không còn ai nâng đỡ nó nữa.', fallB: 'Thiên giới đã sụp đổ.',
  hvPick: 'Bay tới đâu?', hvWhole: 'Thiên Giới', hvBroken: 'Thiên Giới — Sụp Đổ', hvBrokenS: 'Bản cập nhật sau' });
