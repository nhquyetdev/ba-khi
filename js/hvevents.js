// ===================== v2.27 — Heaven house events (one per house per run, never the same twice in a run) =====================
// v2.33: each one sparks on a real object in the house, has its own story (HV_STORY), and the door stays locked until
// you have chosen. Seen tales are kept in S.hvTales for the collection tab.
// An event: [id, [name EN, VI], [line EN, VI], choices, rarity]. A choice: [label EN, VI, cost, ...outcomes]. cost = meters, or 'B' (give up one blessing).
// An outcome: [weight, effects, result EN, VI]. Effects (space separated):
//   m+80 / m-50 meters · +might (blessing, lasts the run) · ~frail (curse, 3 fights) · +any / ~any random · charm (next defeat costs no meters)
//   clear (lift curses) · purge (lose a blessing) · shuffle (swap blessings) · ambush (a monster waits outside) · calm (encounter bar to 0)
//   f1.2e (a fight at 1.2 × your Heaven level, e = elite) · w:<effect> (only if you win) · w:x3 (that kill gives 3× EXP)
// Events never give Heaven levels directly: levels only come from beating monsters, elites and bosses.

const HV_BOON = {   // name, value per stack, cap. good = blessing (run) · else curse (3 fights)
  might:   { n: ['Might', 'Sức Mạnh'], v: 0.12, cap: 0.36, good: 1 },
  ward:    { n: ['Ward', 'Hộ Thể'], v: 0.10, cap: 0.30, good: 1 },
  vigor:   { n: ['Vigor', 'Sinh Lực'], v: 0.15, cap: 0.45, good: 1 },
  keen:    { n: ['Keen Eye', 'Nhãn Lực'], v: 0.08, cap: 0.24, good: 1 },
  insight: { n: ['Insight', 'Ngộ Tính'], v: 0.25, cap: 0.75, good: 1 },
  feet:    { n: ['Light Feet', 'Khinh Công'], v: 0.20, cap: 0.40, good: 1 },
  quiet:   { n: ['Quiet Steps', 'Ẩn Tức'], v: 0.35, cap: 0.70, good: 1 },
  lure:    { n: ['Beacon', 'Dẫn Dụ'], v: 0.50, cap: 1.50, good: 1 },
  toll:    { n: ['Toll Bird', 'Chim Lộc'], v: 30, cap: 60, good: 1 },   // meters back after beating an elite or a boss
  luck:    { n: ['Fortune', 'Vận May'], v: 0.35, cap: 0.70, good: 1 },  // chance to reroll a bad result once
  frail:   { n: ['Frail', 'Suy Nhược'], v: 0.20, cap: 0.40 },
  hunted:  { n: ['Hunted', 'Bị Săn Đuổi'], v: 0.25, cap: 0.50 },
  heavy:   { n: ['Heavy Legs', 'Chân Nặng'], v: 0.50, cap: 1.00 },
  dull:    { n: ['Dull Mind', 'Trí Đoạ'], v: 0.50, cap: 0.75 },
  thin:    { n: ['Thin Blood', 'Huyết Hư'], v: 0.20, cap: 0.40 },
};
const HV_CURSE_N = 3;

const HV_EV = (() => {
  const leave = Object.assign([ "Leave it be", "Để yên đó", 0, [7, "", "You touch nothing. The lock clicks open.", "Bạn không đụng vào gì. Ổ khoá bật mở."], [2, "m-15", "Something trips you on the way.", "Có thứ ngáng chân bạn."], [1, "m+15", "A coin by the door, left for the polite.", "Đồng xu nơi cửa, dành cho người lịch sự."] ], { skip: 1 });   /* skip = not one of the tale's endings in the collection */
  return [
['nap', ["Napping Angel", "Thiên Thần Ngủ Gật"], ["She is asleep in the only chair.", "Nàng ngủ gục trên chiếc ghế duy nhất."], [
  ["Cover her", "Đắp chăn", 0, [7, "m+25", "She mumbles a thank-you.", "Nàng lẩm bẩm cảm ơn."], [3, "+ward", "Her wing shields you.", "Cánh nàng che chở bạn."]],
  ["Borrow her halo", "Mượn vòng sáng", 0, [5, "+might", "It fits perfectly.", "Vừa như in."], [5, "~hunted", "She reports it stolen.", "Nàng báo mất trộm."]], leave]],
['kettle', ["Talking Kettle", "Ấm Trà Biết Nói"], ["It insists you stay for tea.", "Nó nhất quyết mời bạn uống trà."], [
  ["Drink", "Uống", 0, [5, "m+25", "Warm all the way down.", "Ấm cả bụng."], [3, "+insight", "Your mind clears.", "Đầu óc sáng ra."], [2, "~heavy", "Sleepy tea...", "Trà an thần..."]],
  ["Refuse politely", "Từ chối khéo", 0, [1, "calm", "It sulks, quietly.", "Nó giận dỗi im lặng."]]]],
['well', ["Indoor Well", "Giếng Giữa Nhà"], ["Someone dug a well in the living room.", "Ai đó đào giếng ngay phòng khách."], [
  ["Toss something in", "Ném lộ phí", 20, [4, "m+55", "Lights pour back up.", "Ánh sáng trào ngược lên."], [3, "+luck", "The water winks.", "Mặt nước nháy mắt."], [3, "", "Only an echo.", "Chỉ có tiếng vọng."]],
  ["Shout into it", "Hét xuống", 0, [5, "m+10", "The echo pays a little.", "Tiếng vọng trả công chút ít."], [5, "ambush", "Something heard you.", "Có thứ đã nghe thấy."]], leave]],
['dice', ["Dice Cherub", "Tiểu Sứ Xúc Xắc"], ["“Double or nothing,” it grins.", "“Được ăn cả,” nó cười."], [
  ["Small bet", "Cược nhỏ", 15, [5, "m+35", "Lucky!", "May quá!"], [5, "", "It pockets your stake.", "Nó đút túi ngay."]],
  ["Big bet", "Cược lớn", 40, [45, "m+95", "Jackpot!", "Trúng lớn!"], [55, "", "Loaded dice. Surely.", "Xúc xắc gian, chắc luôn."]],
  ["Flip the table", "Lật bàn", 0, [1, "f1.0e w:m+45", "It calls its big brother.", "Nó gọi anh nó ra."]], leave]],
['mirror', ["Waving Mirror", "Gương Vẫy Tay"], ["Your reflection waves first.", "Bóng trong gương vẫy trước."], [
  ["Wave back", "Vẫy lại", 0, [5, "+keen", "You see sharper.", "Mắt bạn tinh hơn."], [5, "~frail", "It takes a little of you.", "Nó lấy đi chút khí lực."]],
  ["Break it", "Đập vỡ", 0, [1, "f1.1e w:+might w:+keen", "The reflection steps out.", "Cái bóng bước ra."]], leave]],
['lamb', ["Lost Lamb", "Cừu Non Lạc"], ["A lamb with tiny wings cries.", "Một chú cừu cánh nhỏ đang khóc."], [
  ["Carry it home", "Bế về nhà", 50, [1, "+ward +luck", "The flock blesses you.", "Cả đàn ban phúc."]],
  ["Point the way", "Chỉ đường", 0, [6, "", "It walks the wrong way.", "Nó đi nhầm hướng."], [4, "m+35", "Its mother tips you.", "Mẹ nó hậu tạ."]]]],
['smith', ["Smith's Ghost", "Hồn Thợ Rèn"], ["His hammer still rings.", "Tiếng búa vẫn vang."], [
  ["Sharpen", "Mài bén", 60, [1, "+might", "Sharp.", "Bén ngót."]],
  ["Reforge", "Rèn giáp", 60, [1, "+vigor", "Sturdy.", "Chắc nịch."]],
  ["Ask for a lesson", "Xin chỉ giáo", 0, [1, "f1.2e w:+might w:+keen", "“Show me first.”", "“Đánh thử ta xem.”"]], leave]],
['bun', ["Cloud Buns", "Bánh Bao Mây"], ["Still warm. Suspiciously free.", "Còn nóng. Miễn phí đáng ngờ."], [
  ["Eat one", "Ăn một cái", 0, [7, "m+20", "Delicious.", "Ngon tuyệt."], [3, "~heavy", "Far too filling.", "No quá mức."]],
  ["Eat them all", "Ăn hết", 0, [4, "m+60 ~heavy", "Worth it.", "Đáng lắm."], [3, "+vigor ~heavy", "You feel enormous.", "Người to hẳn ra."], [3, "~heavy ~frail", "Regret.", "Hối hận."]], leave]],
['contract', ["Long Contract", "Khế Ước Dài Ngoằng"], ["The salesman has horns under his halo.", "Gã chào hàng có sừng dưới vòng sáng."], [
  ["Sign", "Ký", 0, [1, "m+80 ~frail ~hunted", "Paid in full. For now.", "Nhận đủ. Tạm thời."]],
  ["Read it all", "Đọc cho kỹ", 0, [5, "+insight", "You learn to spot traps.", "Bạn biết nhìn ra bẫy."], [5, "", "Still on page two.", "Đọc mãi vẫn trang hai."]],
  ["Tear it up", "Xé bỏ", 0, [1, "f1.2e w:m+60 w:clear", "Breach of contract!", "Vi phạm khế ước!"]]]],
['choir', ["Choir Practice", "Dàn Hợp Xướng"], ["They are one voice short.", "Họ đang thiếu một giọng."], [
  ["Sing", "Hát", 0, [6, "+insight", "A hidden verse sinks in.", "Một câu kinh ngấm vào."], [4, "ambush", "Off-key. Things are coming.", "Lạc tông. Có thứ đang tới."]],
  ["Just listen", "Đứng nghe", 0, [1, "calm m+10", "Peaceful.", "Yên bình."]]]],
['cart', ["Unshelved Books", "Xe Sách Trả"], ["Nobody ever put them back.", "Chẳng ai xếp chúng lại."], [
  ["Read the thick one", "Đọc cuốn dày", 0, [5, "+insight", "It all makes sense.", "Thông suốt hết."], [2, "+keen", "A chapter on weak points.", "Chương nói về tử huyệt."], [3, "~dull", "You nod off.", "Bạn ngủ gật."]],
  ["Shelve them", "Xếp lại giúp", 40, [1, "+insight +luck", "The librarian smiles.", "Thủ thư mỉm cười."]], leave]],
['cat', ["Shelf Cat", "Mèo Trên Kệ"], ["It stares. It judges.", "Nó nhìn. Nó phán xét."], [
  ["Pet it", "Vuốt ve", 0, [6, "+luck", "It allows this.", "Nó cho phép."], [4, "m-15", "Scratch!", "Cào!"]],
  ["Offer fish", "Cho cá", 30, [1, "+luck charm", "A loyal friend, for now.", "Bạn trung thành, tạm thời."]], leave]],
['bed', ["Featherbed", "Giường Lông Vũ"], ["Softer than any cloud.", "Êm hơn mọi áng mây."], [
  ["Nap", "Chợp mắt", 0, [65, "m+40", "You wake refreshed.", "Tỉnh dậy sảng khoái."], [35, "f1.1e w:m+40", "A nightmare crawls out.", "Ác mộng bò ra."]],
  ["Sleep deeply", "Ngủ say", 0, [5, "m+65 ~dull", "You overslept.", "Ngủ quá giấc."], [5, "charm", "A kind dream.", "Giấc mơ lành."]], leave]],
['veteran', ["Old Sentinel", "Lão Vệ Binh"], ["“Show me your stance.”", "“Cho ta xem thế đứng.”"], [
  ["Spar", "Tỉ thí", 0, [1, "f1.1e w:+ward w:m+20", "“Good. Come!”", "“Tốt. Lên!”"]],
  ["Hear his stories", "Nghe kể chuyện", 30, [1, "+ward", "Three wars in one sitting.", "Ba cuộc chiến một lượt ngồi."]],
  ["Excuse yourself", "Xin phép đi", 0, [7, "", "He is still talking.", "Lão vẫn đang nói."], [3, "m+15", "He slips you rations.", "Lão dúi cho lương khô."]]]],
['tax', ["Heaven Tax", "Thiên Thuế"], ["The collector opens a ledger.", "Viên thu thuế mở sổ."], [
  ["Pay", "Nộp", 80, [1, "charm", "Your receipt protects you.", "Biên lai hộ thân."]],
  ["Argue", "Cãi", 0, [4, "m+20", "They owed you, actually.", "Hoá ra họ nợ bạn."], [6, "m-30", "Late fee.", "Phạt chậm nộp."]],
  ["Hide", "Trốn", 0, [7, "", "He gives up.", "Hắn bỏ cuộc."], [3, "f1.2e w:m+55", "Found you.", "Tìm thấy rồi."]]]],
['music', ["Music Box", "Hộp Nhạc"], ["It is already half wound.", "Cót đã lên một nửa."], [
  ["Wind it", "Lên cót", 0, [4, "+quiet", "A lullaby follows you.", "Khúc ru theo chân."], [3, "+lure", "The tune carries far.", "Giai điệu vang xa."], [3, "~frail", "A sad song.", "Khúc nhạc buồn."]],
  ["Close it", "Đóng lại", 0, [1, "calm", "Silence.", "Im lặng."]]]],
['jar', ["Firefly Jar", "Lọ Đom Đóm"], ["They tap on the glass.", "Chúng gõ vào thành lọ."], [
  ["Set them free", "Thả ra", 0, [5, "+feet", "They light your way.", "Chúng soi đường cho bạn."], [5, "calm", "They just leave.", "Chúng bay mất."]],
  ["Keep them", "Giữ lại", 0, [5, "+keen", "Light to aim by.", "Có ánh sáng để ngắm."], [5, "~hunted", "Their queen notices.", "Nữ chúa để ý rồi."]], leave]],
['lantern', ["Wheel Lantern", "Đèn Kéo Quân"], ["Four pictures. One will stop.", "Bốn hình. Một hình sẽ dừng."], [
  ["Spin", "Quay", 0, [1, "m+65", "The Feast.", "Ô Yến Tiệc."], [1, "+might", "The Warrior.", "Ô Chiến Binh."], [1, "~hunted", "The Hunter.", "Ô Thợ Săn."], [1, "m-45", "The Thief.", "Ô Kẻ Trộm."]], leave]],
['candle', ["Prayer Candle", "Nến Cầu Nguyện"], ["One wick is still unlit.", "Còn một ngọn chưa thắp."], [
  ["Light it", "Thắp lên", 50, [1, "clear charm", "A warm answer.", "Có lời đáp ấm áp."]],
  ["Blow out the rest", "Thổi tắt hết", 0, [1, "m+35 ~dull ~frail", "Stolen wishes.", "Lời ước bị đánh cắp."]],
  ["Bow and leave", "Vái rồi đi", 0, [8, "", "The flames sway.", "Ánh nến lay."], [2, "+luck", "Someone noticed.", "Có người chứng giám."]]]],
['halo', ["Halo Workshop", "Xưởng Vòng Sáng"], ["Cracked halos everywhere.", "Vòng sáng nứt khắp nơi."], [
  ["Repair one", "Sửa một cái", 70, [7, "+vigor", "Good as new.", "Như mới."], [3, "+vigor +ward", "A masterpiece.", "Tuyệt tác."]],
  ["Wear a broken one", "Đội cái nứt", 0, [5, "+might ~thin", "It leaks both ways.", "Sức mạnh rò cả hai chiều."], [5, "~thin", "It only cuts your scalp.", "Chỉ cứa rách da đầu."]], leave]],
['chest', ["Honest Chest", "Rương Thật Thà"], ["“Not a mimic,” says the sign.", "Bảng ghi: “Không phải rương ma.”"], [
  ["Open it", "Mở", 0, [5, "m+50", "It told the truth.", "Nó nói thật."], [5, "f1.2e w:m+75 w:+might", "It lied.", "Nó nói dối."]],
  ["Kick it first", "Đá trước", 0, [8, "f1.0 w:m+30", "Definitely a mimic.", "Đúng là rương ma."], [2, "", "Just a chest. Now broken.", "Rương thường. Giờ hỏng rồi."]], leave]],
['boots', ["Pilgrim's Boots", "Giày Hành Hương"], ["Worn thin, still warm.", "Mòn đế, còn hơi ấm."], [
  ["Put them on", "Xỏ vào", 0, [5, "+feet", "Light as air.", "Nhẹ như không."], [5, "~heavy", "Two sizes too big.", "Rộng tận hai cỡ."]],
  ["Buy a proper pair", "Mua đôi vừa chân", 70, [1, "+feet", "A fair trade.", "Đáng đồng tiền."]], leave]],
['doors', ["Two Doors", "Hai Cánh Cửa"], ["Neither was here yesterday.", "Hôm qua chưa có cửa nào."], [
  ["Left", "Cửa trái", 0, [1, "m+50", "A pantry.", "Kho lương."], [1, "~any", "A cold draft.", "Gió lạnh buốt."]],
  ["Right", "Cửa phải", 0, [1, "+any", "A tiny shrine.", "Một miếu nhỏ."], [1, "f1.1e w:m+35", "Someone's bedroom. Angry.", "Phòng ngủ của kẻ đang cáu."]],
  ["Neither", "Không chọn", 0, [1, "", "Both vanish.", "Cả hai biến mất."]]]],
['painter', ["Grumpy Painter", "Hoạ Sĩ Cáu Kỉnh"], ["“Hold still!”", "“Đứng yên!”"], [
  ["Pose", "Làm mẫu", 0, [6, "m+20 +luck", "He pays generously.", "Ông trả công hậu."], [4, "~heavy", "You held it too long.", "Đứng tê cả chân."]],
  ["Paint him instead", "Vẽ lại ông", 0, [5, "+insight", "He weeps with joy.", "Ông khóc vì xúc động."], [5, "f1.0e w:m+30", "He hates it.", "Ông ghét bức vẽ."]]]],
['hourglass', ["Hourglass Keeper", "Người Giữ Cát"], ["“Borrow or break?”", "“Mượn hay đập?”"], [
  ["Borrow time", "Mượn giờ", 60, [1, "+insight +quiet", "The world slows.", "Thế gian chậm lại."]],
  ["Break it", "Đập vỡ", 0, [1, "m+50 ~hunted ~dull", "Time spills. Wardens notice.", "Thời gian đổ ra. Lính canh biết."]], leave]],
['bell', ["Dinner Bell", "Chuông Cơm"], ["The rope begs to be pulled.", "Sợi dây mời gọi."], [
  ["Pull hard", "Kéo mạnh", 0, [1, "ambush +insight", "Guests arrive. Hungry ones.", "Khách tới. Khách đói."]],
  ["Ring softly", "Rung nhẹ", 0, [5, "m+20", "Someone brings soup.", "Có người mang canh tới."], [5, "", "No answer.", "Không ai đáp."]],
  ["Leave it be", "Kệ nó", 0, [1, "calm", "Very disciplined.", "Kỷ luật ghê."]]]],
['soup', ["Granny's Soup", "Canh Của Bà"], ["“You're too thin, child.”", "“Con gầy quá.”"], [
  ["One bowl", "Một bát", 0, [1, "m+20", "Tastes like home.", "Như cơm nhà."]],
  ["Seconds", "Thêm bát nữa", 0, [5, "+vigor", "Strength returns.", "Khí lực dồi dào."], [5, "~heavy", "She keeps pouring.", "Bà cứ múc mãi."]],
  ["No, thanks", "Con no rồi", 0, [7, "m-10", "Her look haunts you.", "Ánh mắt bà làm bạn áy náy."], [3, "m+15", "She packs it anyway.", "Bà vẫn gói cho."]]]],
['star', ["Star in the Hearth", "Sao Trong Lò Sưởi"], ["It fell down the chimney.", "Nó rơi qua ống khói."], [
  ["Grab it", "Chộp lấy", 0, [5, "+might", "Yours now.", "Của bạn rồi."], [5, "m-30 ~thin", "Too hot!", "Bỏng tay!"]],
  ["Let it cool", "Chờ nguội", 0, [1, "m+10", "A pocket warmer.", "Thành túi sưởi."]]]],
['surgeon', ["Wing Doctor", "Lang Y Chữa Cánh"], ["His tools are very shiny.", "Đồ nghề sáng loáng."], [
  ["Get enhanced", "Cường hoá", 0, [1, "+might +keen ~thin ~thin", "It will heal. Probably.", "Sẽ lành. Chắc vậy."]],
  ["Check-up", "Khám", 40, [1, "clear", "Clean bill of health.", "Khoẻ re."]],
  ["Run", "Chạy", 0, [1, "", "He looks hurt.", "Ông tủi thân."]]]],
['peddler', ["Wind Peddler", "Lái Buôn Gió"], ["He sells things you can't hold.", "Hắn bán thứ không cầm được."], [
  ["Buy a tailwind", "Mua gió xuôi", 70, [1, "+feet", "It pushes from behind.", "Gió đẩy sau lưng."]],
  ["Buy silence", "Mua tĩnh lặng", 40, [1, "+quiet", "Your steps vanish.", "Bước chân im bặt."]],
  ["Haggle", "Trả giá", 0, [4, "+quiet", "He folds.", "Hắn chịu thua."], [6, "ambush", "He whistles for friends.", "Hắn huýt sáo gọi đồng bọn."]], leave]],
['harp', ["Untuned Harp", "Đàn Hạc Lạc Dây"], ["One string hangs loose.", "Một dây chùng."], [
  ["Tune it", "Lên dây", 0, [5, "+insight", "A perfect note.", "Một nốt hoàn hảo."], [5, "ambush", "It snaps. Loudly.", "Đứt dây. Rất to."]],
  ["Strum hard", "Gảy thật mạnh", 0, [1, "+lure m+15", "It echoes down the street.", "Vang khắp phố."]], leave]],
['diary', ["Locked Diary", "Nhật Ký Khoá"], ["The key is right beside it.", "Chìa nằm ngay bên cạnh."], [
  ["Peek", "Đọc trộm", 0, [5, "+keen", "Secrets about the guards.", "Bí mật của lính canh."], [5, "~hunted", "The owner knows.", "Chủ nhân biết rồi."]],
  ["Return it", "Đem trả", 60, [1, "+toll", "A grateful neighbour lends a bird.", "Hàng xóm biết ơn cho mượn chim."]], leave]],
['bottle', ["Bottled Cloud", "Mây Trong Chai"], ["Label: shake before regret.", "Nhãn: lắc trước khi hối hận."], [
  ["Shake", "Lắc", 0, [1, "+any", "It glows.", "Nó phát sáng."], [1, "~any", "It hisses.", "Nó xì khói."], [1, "m+20", "It rains candy.", "Mưa ra kẹo."]],
  ["Uncork", "Mở nút", 0, [6, "calm +quiet", "A fog hides you.", "Sương che giấu bạn."], [4, "m-15", "It rains indoors.", "Mưa trong nhà."]], leave]],
['duelist', ["Table Duelist", "Kẻ Thách Đấu"], ["Tiny. Extremely serious.", "Bé tí. Cực kỳ nghiêm túc."], [
  ["Accept", "Nhận lời", 0, [1, "f1.25e w:x3 w:m+30", "“En garde!”", "“Xem chiêu!”"]],
  ["Let him win", "Nhường hắn", 0, [1, "m+15 ~dull", "He tips the loser.", "Hắn thưởng kẻ thua."]],
  ["Decline", "Từ chối", 0, [8, "", "“Coward!”", "“Đồ nhát!”"], [2, "~hunted", "He tells everyone.", "Hắn đồn khắp nơi."]]]],
['post', ["Training Post", "Cọc Tập"], ["Deep scratches all over it.", "Đầy vết cào sâu."], [
  ["Train hard", "Khổ luyện", 70, [1, "+might", "Arms like iron.", "Tay như sắt."]],
  ["Train loudly", "Tập ầm ĩ", 0, [5, "+might ambush", "Everyone heard that.", "Cả phố nghe thấy."], [5, "ambush", "Noise, no progress.", "Ồn mà chẳng tiến bộ."]],
  ["Stretch", "Giãn cơ", 0, [1, "m+10", "Loose and easy.", "Thư giãn gân cốt."]]]],
['altar', ["Hungry Altar", "Bàn Thờ Đói"], ["It wants something you earned.", "Nó đòi thứ bạn đã có."], [
  ["Offer a blessing", "Dâng một phúc", 'B', [1, "m+75 clear", "It is pleased.", "Bàn thờ hài lòng."]],
  ["Offer distance", "Dâng lộ phí", 90, [6, "+any +any", "Twice repaid.", "Trả gấp đôi."], [4, "+any", "Fair enough.", "Cũng được."]], leave]],
['twins', ["Quarrelling Twins", "Song Sinh Cãi Nhau"], ["“Tell her I'm right!”", "“Bảo nó là tôi đúng!”"], [
  ["Side with the elder", "Bênh cô chị", 0, [1, "+might ~dull", "The younger pouts.", "Cô em phụng phịu."]],
  ["Side with the younger", "Bênh cô em", 0, [1, "+ward ~heavy", "The elder trips you.", "Cô chị ngáng chân."]],
  ["Side with neither", "Không bênh ai", 0, [5, "f1.3e w:+might w:+ward w:x2", "Now they agree. On you.", "Giờ họ hoà, để đánh bạn."], [5, "", "They forget you.", "Họ quên bạn luôn."]]]],
['ophan', ["Snoring Wheel", "Luân Nhãn Ngủ"], ["A wheel of eyes, snoring.", "Một vòng mắt đang ngáy."], [
  ["Tiptoe past", "Nhón chân qua", 0, [8, "m+15", "You pocket its change.", "Bạn lượm tiền lẻ."], [2, "f1.2e w:m+40", "One eye opens.", "Một con mắt mở."]],
  ["Poke an eye", "Chọc một mắt", 0, [1, "f1.15e w:+keen w:x2", "All the eyes open.", "Mọi con mắt mở."]], leave]],
['booth', ["Confession Booth", "Buồng Xưng Tội"], ["The curtain is drawn.", "Rèm đã buông."], [
  ["Confess", "Xưng tội", 30, [1, "clear", "Lighter.", "Nhẹ nhõm."]],
  ["Play the priest", "Giả làm cha xứ", 0, [5, "+insight", "Useful gossip.", "Hóng được chuyện hay."], [5, "~any", "Their guilt sticks.", "Nghiệp dính sang."]], leave]],
['candy', ["Candy Bowl", "Bát Kẹo"], ["“Take one.” Nobody is watching.", "“Lấy một cái.” Không ai nhìn."], [
  ["Take one", "Lấy một", 0, [1, "m+10", "Sweet.", "Ngọt."]],
  ["Take the bowl", "Bưng cả bát", 0, [5, "m+50", "Nobody saw.", "Không ai thấy."], [5, "~frail ~heavy", "The bowl saw.", "Cái bát thấy."]]]],
['moth', ["Moth Trail", "Đường Bướm Đêm"], ["They all fly the same way.", "Chúng bay về một phía."], [
  ["Follow", "Đi theo", 0, [1, "+lure +insight", "They lead to prey.", "Chúng dẫn tới con mồi."]],
  ["Swat them", "Xua đi", 0, [5, "calm", "Gone.", "Tan hết."], [5, "~hunted", "Their dust clings.", "Phấn bám theo người."]], leave]],
['letter', ["Wrong Address", "Thư Gửi Nhầm"], ["Sealed with gold wax.", "Niêm sáp vàng."], [
  ["Deliver it", "Đi giao giúp", 20, [6, "m+60", "A generous reply.", "Được hậu tạ."], [4, "", "Nobody home.", "Nhà vắng."]],
  ["Open it", "Bóc ra xem", 0, [5, "+keen", "Battle plans.", "Kế hoạch tác chiến."], [5, "~hunted", "A warrant. Yours now.", "Lệnh truy nã, giờ ghi tên bạn."]], leave]],
['barber', ["Halo Barber", "Thợ Cạo Thiên Đình"], ["The razor hums a hymn.", "Dao cạo ngân thánh ca."], [
  ["A trim", "Tỉa gọn", 50, [1, "+keen", "You can see now.", "Nhìn rõ hẳn."]],
  ["Surprise me", "Tuỳ bác", 0, [4, "+might", "Intimidating.", "Trông dữ dằn."], [2, "+luck", "Charming.", "Duyên hẳn."], [4, "~dull", "You can't stop checking it.", "Cứ soi gương mãi."]], leave]],
['portrait', ["Watching Portrait", "Chân Dung Dõi Theo"], ["Its eyes follow you.", "Đôi mắt dõi theo bạn."], [
  ["Stare back", "Trừng lại", 0, [1, "f1.1e w:+keen w:m+20", "It climbs out.", "Nó trèo ra."]],
  ["Turn it around", "Quay vào tường", 0, [1, "calm", "Much better.", "Dễ chịu hơn."]],
  ["Bow politely", "Cúi chào", 0, [6, "m+15", "It nods back.", "Nó gật đầu."], [4, "", "Nothing. Creepy.", "Im lìm. Rợn người."]]]],
['shares', ["Cloud Shares", "Cổ Phần Mây"], ["“Guaranteed returns.”", "“Cam kết sinh lời.”"], [
  ["Invest", "Đầu tư", 50, [35, "m+120", "Up to the moon.", "Lên tận cung trăng."], [35, "m+55", "Modest gains.", "Lãi nhẹ."], [30, "", "The office is empty.", "Văn phòng trống trơn."]],
  ["Report him", "Đi tố cáo", 0, [4, "+ward", "The guards thank you.", "Vệ binh cảm tạ."], [6, "f1.1e w:m+45", "He has friends.", "Hắn có đồng bọn."]], leave]],
['bath', ["Holy Bath", "Bồn Nước Thánh"], ["Steam and faint singing.", "Hơi nước và tiếng hát."], [
  ["Soak", "Ngâm mình", 0, [7, "clear m+15", "It all washes off.", "Gột sạch mọi thứ."], [3, "~thin", "Too long. Too hot.", "Ngâm lâu quá."]],
  ["Drink it", "Uống thử", 0, [5, "+vigor", "Surprisingly potent.", "Bổ bất ngờ."], [5, "~frail", "That was bathwater.", "Đó là nước tắm."]], leave]],
['rug', ["Odd Rug", "Tấm Thảm Lạ"], ["One corner twitches.", "Một góc thảm động đậy."], [
  ["Step on it", "Dẫm lên", 0, [5, "+feet", "It carries you along.", "Thảm đỡ bạn lướt đi."], [5, "~heavy", "It grips your ankles.", "Thảm quấn cổ chân."]],
  ["Look under", "Lật lên", 0, [4, "m+30", "A stash!", "Có của giấu!"], [3, "f1.0e w:m+30", "A tenant!", "Có kẻ ở trọ!"], [3, "", "Dust.", "Toàn bụi."]],
  ["Walk around", "Đi vòng", 0, [1, "", "Probably wise.", "Chắc là khôn."]]]],
['wrestle', ["Arm Wrestling", "Vật Tay"], ["The champion cracks his knuckles.", "Nhà vô địch bẻ khớp tay."], [
  ["Try", "Thử sức", 0, [5, "+might", "You pinned him.", "Bạn đè được hắn."], [5, "m-15", "Your arm aches.", "Tay mỏi nhừ."]],
  ["Cheat", "Ăn gian", 0, [4, "+might m+25", "Nobody noticed.", "Không ai biết."], [6, "f1.2e w:m+40", "They noticed.", "Bị phát hiện."]],
  ["Watch", "Đứng xem", 0, [1, "", "Good match.", "Trận hay."]]]],
['collector', ["Blessing Collector", "Người Sưu Phúc"], ["Jars line every wall.", "Lọ xếp kín tường."], [
  ["Sell one", "Bán một phúc", 'B', [1, "m+70", "Carefully bottled.", "Đóng lọ cẩn thận."]],
  ["Buy one", "Mua một phúc", 80, [1, "+any", "Pick blind.", "Chọn mù."]],
  ["Swap them all", "Đổi hết", 0, [7, "shuffle", "Same count, new luck.", "Vẫn số đó, vận mới."], [3, "purge", "One goes missing.", "Thất lạc một cái."]], leave]],
['lender', ["Moon Lender", "Tiệm Cầm Nguyệt"], ["The counter is very high.", "Quầy cao chót vót."], [
  ["Borrow", "Vay", 0, [1, "m+70 ~dull ~frail", "Steep interest.", "Lãi cắt cổ."]],
  ["Lend instead", "Cho vay lại", 30, [6, "m+60", "Paid back double.", "Trả gấp đôi."], [4, "", "He moved away.", "Hắn dọn đi rồi."]], leave]],
['warhorn', ["War Horn", "Tù Và Trận"], ["Dusty, but proud.", "Bụi phủ mà vẫn oai."], [
  ["Blow it", "Thổi", 0, [1, "ambush +lure", "The hunt begins.", "Cuộc săn bắt đầu."]],
  ["Polish it", "Lau chùi", 0, [4, "+ward", "Its old owner approves.", "Chủ cũ hài lòng."], [6, "", "Shiny.", "Bóng loáng."]], leave]],
['baku', ["Dream Eater", "Thú Ăn Mộng"], ["It yawns with two mouths.", "Nó ngáp bằng hai miệng."], [
  ["Feed it nightmares", "Cho ăn ác mộng", 20, [1, "clear", "Delicious, apparently.", "Có vẻ ngon."]],
  ["Feed it a blessing", "Cho ăn phúc", 'B', [1, "m+45 charm", "It purrs.", "Nó gừ gừ."]],
  ["Pet it", "Xoa đầu", 0, [5, "+quiet", "You feel hushed.", "Người lặng đi."], [5, "~dull", "It nibbled a thought.", "Nó gặm mất ý nghĩ."]]]],
['wardrobe', ["Deep Wardrobe", "Tủ Áo Không Đáy"], ["A breeze comes from inside.", "Có gió thổi từ bên trong."], [
  ["Step in", "Bước vào", 0, [1, "m+75", "A shortcut!", "Lối tắt!"], [1, "f1.2e w:m+60", "Something lives here.", "Có thứ sống trong này."], [1, "~heavy", "Coats. So many coats.", "Áo. Toàn là áo."]],
  ["Borrow a coat", "Mượn cái áo", 0, [4, "+ward", "Warm and tough.", "Ấm và bền."], [6, "", "Moth-eaten.", "Bị nhậy cắn."]], leave]],
['egg', ["Warm Egg", "Quả Trứng Ấm"], ["It wobbles on the table.", "Nó lắc lư trên bàn."], [
  ["Keep it warm", "Ủ ấm", 25, [6, "+toll", "A lucky bird hatches.", "Nở ra chim lộc."], [4, "f1.0e w:m+45", "It hatches. It bites.", "Nở ra. Cắn."]],
  ["Cook it", "Đem luộc", 0, [7, "m+25", "Breakfast.", "Bữa sáng."], [3, "~hunted", "Mother is home.", "Mẹ nó về."]], leave]],
['scales', ["Soul Scale", "Cân Linh Hồn"], ["It waits, perfectly still.", "Cân đứng im chờ."], [
  ["Step on", "Bước lên", 0, [5, "+ward", "Light of heart.", "Tâm nhẹ."], [5, "~heavy", "Heavy with deeds.", "Nặng nghiệp."]],
  ["Press your thumb", "Gian lận", 0, [4, "m+60", "It pays the worthy.", "Cân thưởng người hiền."], [6, "~hunted ~frail", "It saw that.", "Cân thấy hết."]], leave]],
['cricket', ["Cricket Fight", "Chọi Dế"], ["Two champions in a bowl.", "Hai đấu sĩ trong tô."], [
  ["Back green", "Theo dế xanh", 20, [5, "m+45", "Green wins!", "Xanh thắng!"], [5, "", "Green naps.", "Dế xanh ngủ mất."]],
  ["Back red", "Theo dế đỏ", 20, [3, "m+70", "What an upset!", "Lật kèo!"], [7, "", "Red flees.", "Dế đỏ bỏ chạy."]],
  ["Free them", "Thả cả hai", 0, [8, "", "They hop away.", "Chúng nhảy mất."], [2, "+luck", "One chirps a blessing.", "Một con gáy ban phúc."]]]],
['wishbox', ["Wish Box", "Hòm Điều Ước"], ["One wish per visitor.", "Mỗi khách một điều."], [
  ["Wish for strength", "Ước sức mạnh", 0, [1, "+might", "Granted.", "Được ban."], [1, "~frail", "Read backwards.", "Bị đọc ngược."]],
  ["Wish for rest", "Ước được nghỉ", 0, [1, "m+40", "Granted.", "Được ban."], [1, "~heavy", "Rest... very heavily.", "Nghỉ... nặng cả chân."]],
  ["Wish for wisdom", "Ước trí tuệ", 0, [1, "+insight", "Granted.", "Được ban."], [1, "~dull", "Read backwards.", "Bị đọc ngược."]]]],
['fog', ["Indoor Fog", "Sương Trong Nhà"], ["You can't see the far wall.", "Không thấy bức tường đối diện."], [
  ["Walk through", "Đi xuyên qua", 0, [4, "m+40", "You come out far ahead.", "Ra ngoài đã đi rất xa."], [3, "m-30", "You walk in circles.", "Đi lòng vòng."], [3, "f1.1e w:m+40", "You are not alone.", "Bạn không một mình."]],
  ["Wait it out", "Chờ tan", 0, [1, "calm", "It thins.", "Sương tan."]]]],
['shrine', ["Thumb Shrine", "Miếu Tí Hon"], ["No taller than your shoe.", "Cao chưa bằng chiếc giày."], [
  ["Make an offering", "Cúng lễ", 60, [1, "+any", "Small shrine, real power.", "Miếu nhỏ mà thiêng."]],
  ["Kick it", "Đá đổ", 0, [3, "m+55", "Coins everywhere.", "Tiền văng khắp nơi."], [7, "~any ~any", "That was a mistake.", "Sai lầm rồi."]], leave]],
['golden', ["Golden Guest", "Vị Khách Vàng Kim"], ["Light spills from under the hood.", "Ánh sáng tràn ra dưới mũ trùm."], [
  ["Pour tea", "Mời trà", 40, [1, "+any +any +any", "A true Seraph.", "Đúng là Sí Thiên Sứ."]],
  ["Ask for luck", "Xin lộc", 0, [5, "m+65", "Granted.", "Được ban."], [5, "charm", "Carry this.", "Cầm lấy."]],
  ["Challenge", "Thách đấu", 0, [1, "f1.5e w:x5 w:+might w:+ward w:+vigor", "The hood falls.", "Mũ trùm rơi xuống."]]], 0.3],
// v2.33 tales that can go three ways. "owner" = the one who comes to fight you is the owner of the house.
['warmfood', ["A Table Still Set", "Mâm Cơm Còn Nóng"], ["The food is still warm. Do you want to eat?", "Thức ăn vẫn còn nóng. Bạn có muốn ăn không?"], [
  ["Eat", "Ăn", 0, [4, "+might +vigor m+40", "The best meal since you arrived. Your whole body hums.", "Bữa ngon nhất từ khi bạn đến đây. Cả người rạo rực."], [3, "~heavy ~thin", "Your stomach turns. That was never meant for mortals.", "Bụng quặn lên. Món này vốn không dành cho người phàm."], [3, "f1.3e owner w:+might w:+ward w:m+60", "The owner walks in, ladle in hand. “That was MY supper.”", "Chủ nhà bước vào, tay cầm muôi: “Đó là bữa tối CỦA TA.”"]],
  ["Just a small bite", "Nếm một miếng", 0, [6, "m+20", "Careful, and still delicious.", "Ăn dè mà vẫn ngon."], [3, "", "Salty. So very salty.", "Mặn. Mặn chát."], [1, "+luck", "You bite a lucky bean.", "Bạn cắn trúng hạt đậu may."]], leave], 2],
['wine', ["Poured Wine", "Chén Rượu Rót Sẵn"], ["Two cups. Only one chair was pushed back.", "Hai chén. Chỉ một chiếc ghế được kéo ra."], [
  ["Drink to your host", "Uống mừng chủ nhà", 0, [4, "+keen +luck", "Warm as noon. The world sharpens.", "Ấm như nắng trưa. Mọi thứ rõ nét."], [3, "~dull", "The room spins twice, then keeps spinning.", "Phòng quay hai vòng, rồi quay mãi."], [3, "f1.25e owner w:+keen w:m+50", "The one expected arrives. You are in his seat.", "Người được chờ đã tới. Bạn đang ngồi chỗ của hắn."]],
  ["Pour it for the absent", "Rưới cho người vắng mặt", 0, [5, "clear", "The air grows light. Something old lets go.", "Không khí nhẹ hẳn. Điều gì cũ kỹ đã buông."], [5, "calm", "The candle dips, as if bowing.", "Ngọn nến cúi xuống như vái."]], leave], 2],
['coins', ["Spilled Coins", "Tiền Rơi Đầy Sàn"], ["A torn purse, and not a soul in sight.", "Túi rách miệng, bốn bề vắng lặng."], [
  ["Pocket them", "Đút túi", 0, [4, "m+60", "Heavy pockets, light steps.", "Túi nặng, chân nhẹ."], [3, "~hunted ~dull", "The eye on every coin opens.", "Con mắt trên từng đồng xu mở ra."], [3, "f1.2e owner w:m+70", "The owner comes back for the rest.", "Chủ nhân quay lại lấy phần còn lại."]],
  ["Gather them for the owner", "Gom lại giúp chủ", 25, [6, "+toll", "A bird drops by to say thank you.", "Một con chim ghé qua cảm ơn."], [4, "+luck +insight", "A note: “For whoever did not take them.”", "Mẩu giấy ghi: “Cho người không lấy.”"]], leave], 2],
['sword', ["Sword Above the Hearth", "Kiếm Treo Trên Lò"], ["It is humming. Swords should not hum.", "Nó đang ngân. Kiếm đâu biết ngân."], [
  ["Draw it", "Rút kiếm", 0, [4, "+might +keen", "It accepts your grip.", "Nó chấp nhận tay bạn."], [3, "~frail ~thin", "It drinks from you first.", "Nó uống khí lực của bạn trước."], [3, "f1.35e w:+might w:+might w:+keen", "Its last master steps out of the steel.", "Chủ cũ bước ra từ lưỡi thép."]],
  ["Tie the ribbon tighter", "Buộc chặt dải bùa", 0, [7, "+ward", "The humming stops, gratefully.", "Tiếng ngân tắt, như biết ơn."], [3, "calm", "Silence falls over the whole street.", "Cả con phố lặng đi."]], leave], 2],
['knock', ["Knock, Knock", "Cốc, Cốc"], ["Something behind the cupboard knocks politely.", "Sau tủ có thứ đang gõ rất lịch sự."], [
  ["Knock back", "Gõ đáp lại", 0, [4, "+insight +quiet", "It teaches you a rhythm of silence.", "Nó dạy bạn nhịp của tĩnh lặng."], [3, "~hunted", "Now it knows your knock.", "Giờ nó nhớ tiếng gõ của bạn."], [3, "f1.2e w:clear w:m+50", "The wall swings open from inside.", "Bức tường bật mở từ bên trong."]],
  ["Open it", "Mở ra", 0, [3, "+any +any", "A tired little spirit pays its rent at last.", "Tiểu linh mệt mỏi cuối cùng cũng trả tiền trọ."], [3, "m-35", "It runs off with your rations.", "Nó ôm lương khô của bạn chạy mất."], [4, "f1.3e w:+any w:m+50", "That is not a little spirit.", "Đó không phải tiểu linh."]], leave], 2],
['cradle', ["Rocking Cradle", "Chiếc Nôi Tự Đưa"], ["It rocks by itself, slower each time.", "Nôi tự đưa, mỗi lúc một chậm."], [
  ["Rock it and hum", "Đưa nôi, ngân nga", 0, [5, "+quiet +insight", "You remember a song you never learned.", "Bạn nhớ ra khúc hát chưa từng học."], [3, "ambush", "He wakes and yells for his uncles.", "Bé tỉnh giấc, gọi cả đám chú bác."], [2, "+luck +luck", "He grips your finger and smiles.", "Bé nắm ngón tay bạn rồi cười."]],
  ["Wait for his mother", "Chờ mẹ bé về", 40, [7, "+vigor +ward", "She feeds you before you can refuse.", "Nàng dọn cơm trước khi bạn kịp từ chối."], [3, "f1.2e owner w:+ward w:m+60", "She takes you for a thief.", "Nàng tưởng bạn là kẻ trộm."]], leave], 2],
['map', ["Half a Map", "Nửa Tấm Bản Đồ"], ["Someone tore it in a hurry.", "Ai đó đã xé rất vội."], [
  ["Dig at the cross", "Đào chỗ đánh dấu", 30, [5, "m+80", "A traveller's stash, wrapped in a wing.", "Hũ lộ phí của lữ khách, bọc trong chiếc cánh."], [3, "f1.2e w:+keen w:m+60", "The cross was a warning.", "Dấu gạch chéo là lời cảnh báo."], [2, "~heavy", "You dig a very fine hole. Nothing else.", "Bạn đào được cái hố rất đẹp. Hết."]],
  ["Study the route", "Xem đường đi", 0, [6, "+feet", "You find a shorter way through.", "Bạn tìm ra lối đi tắt."], [4, "+lure", "You see where they gather.", "Bạn biết nơi chúng tụ tập."]], leave], 2],
  ];
})();

/* v2.33 the object each tale sparks on, per kind of house: [x, y from the room's doorstep, height of the spark].
   A tale only turns up in a house that has its object. */
const HV_SPOTS = {
  house:  { table: [120, -405, 92],  rest: [-430, -740, 90], fire: [0, -840, 110],     shelf: [490, -820, 210],  box: [520, -420, 105], floor: [-300, -250, 0] },
  town1:  { table: [-150, -480, 104],                        fire: [-40, -940, 110],   shelf: [-380, -900, 215], box: [600, -420, 130], floor: [280, -250, 0] },
  villa:  { table: [-450, -620, 95], rest: [-450, -880, 100], fire: [-450, -1240, 110], shelf: [-860, -1220, 215], box: [650, -1000, 190], floor: [0, -300, 0] },
  tower1: { table: [-200, -560, 95], rest: [-200, -800, 100],                          shelf: [-560, -860, 215], box: [-500, -520, 90], floor: [220, -260, 0] },
};
const HV_AT = (() => { const o = {}, on = (spot, ids) => { for (const id of ids.split(' ')) o[id] = spot; };
  on('table', 'kettle dice bun contract tax music candle halo hourglass surgeon duelist candy letter shares wrestle lender egg scales cricket warmfood wine map');
  on('rest', 'nap bed baku');
  on('fire', 'smith bell soup star sword');
  on('shelf', 'mirror cart cat jar lantern diary bottle altar portrait collector warhorn wardrobe shrine knock');
  on('box', 'chest wishbox');
  on('floor', 'well lamb choir veteran boots doors painter peddler harp post twins ophan booth moth barber bath rug fog golden coins cradle');
  return o; })();
const hvSpot = (kind, id) => { const S_ = HV_SPOTS[kind]; return S_ && (S_[HV_AT[id]] || S_.floor); };
const HV_STORY = {
nap: ['Feathers are everywhere, and the tea beside her went cold hours ago. A sword leans on the wall within her reach. Her halo sits slightly crooked.', 'Lông vũ rơi khắp sàn, chén trà bên cạnh đã nguội từ lâu. Thanh kiếm dựa tường, vừa tầm tay nàng. Vòng sáng đội hơi lệch.'],
kettle: ['The kettle clears its spout the moment you come in. It has set out one cup, then a second, then pushed the second toward you.', 'Bạn vừa bước vào, ấm trà đã hắng giọng. Nó bày một chén, rồi chén thứ hai, rồi đẩy chén thứ hai về phía bạn.'],
well: ['The floorboards end in a neat stone ring. Far below, something glitters like a second sky. A worn rope hangs there with no bucket.', 'Sàn gỗ dừng lại quanh một miệng đá tròn trịa. Sâu dưới kia lấp lánh như một bầu trời khác. Dây thừng sờn treo đó, không có gàu.'],
dice: ['A cherub sits cross-legged on the table, counting coins that keep returning to his pile. The dice rattle before he touches them.', 'Một tiểu sứ ngồi xếp bằng trên bàn, đếm những đồng xu cứ tự chạy về đống của nó. Xúc xắc lạch cạch trước cả khi nó chạm vào.'],
mirror: ['The frame is silver and very clean. Your reflection stands a little too straight, wearing a smile you are not wearing.', 'Khung bạc sáng bóng. Bóng trong gương đứng thẳng hơi quá, mang một nụ cười mà bạn không hề cười.'],
lamb: ['It has crumbs on its nose and a tiny bell with a name scratched off. Outside, someone far away keeps calling.', 'Mũi nó dính vụn bánh, cổ đeo chuông nhỏ đã cạo mất tên. Ngoài xa, có ai đó gọi mãi.'],
smith: ['The fire has been out for a century, yet the anvil is warm. He does not look up from a blade only he can see.', 'Lò đã tắt cả trăm năm, vậy mà đe vẫn ấm. Ông không ngẩng lên khỏi lưỡi kiếm chỉ mình ông thấy.'],
bun: ['A tray of white buns, each one stamped with a little cloud. A card says TAKE ONE. The word ONE has been crossed out, then written again.', 'Một mâm bánh trắng, mỗi chiếc in một áng mây. Tấm thiệp ghi LẤY MỘT CÁI. Chữ MỘT bị gạch đi, rồi viết lại.'],
contract: ['The scroll rolls off the table, across the floor and under the door. The ink is still moving.', 'Cuộn giấy tuột khỏi bàn, chạy ngang sàn rồi chui qua khe cửa. Mực vẫn còn đang bò.'],
choir: ['Six little singers stand in two rows with one gap between them. Their conductor looks at you, then at the gap.', 'Sáu ca viên nhỏ đứng hai hàng, chừa đúng một chỗ trống. Người chỉ huy nhìn bạn, rồi nhìn chỗ trống.'],
cart: ['A cart overflows with books returned long after closing. Some are chained shut. One is breathing very slowly.', 'Xe đầy ắp sách trả sau giờ đóng cửa đã lâu. Vài cuốn bị xích lại. Một cuốn đang thở rất chậm.'],
cat: ['The cat has pushed everything off the shelf except itself. Its tail swings like a clock that disagrees with you.', 'Con mèo đã gạt mọi thứ khỏi kệ, trừ nó. Đuôi nó đung đưa như chiếc đồng hồ đang phản đối bạn.'],
bed: ['The covers are turned down, a warm stone at the foot. Whoever made this bed expected someone tired.', 'Chăn đã lật sẵn, hòn đá ủ ấm đặt cuối giường. Người dọn giường này đang đợi một kẻ mệt mỏi.'],
veteran: ['His armour is dented in places no armour should reach. He taps the floor with his spear and waits.', 'Giáp ông móp ở những chỗ giáp không thể bị móp. Ông gõ cán giáo xuống sàn và chờ.'],
tax: ['A thin man with very thick glasses has set up office at the table. He already has your name written down.', 'Một người gầy đeo kính rất dày đã mở bàn làm việc ngay đây. Tên bạn đã nằm sẵn trong sổ.'],
music: ['Under the lid, a tiny dancer waits with one foot raised. The key is still trembling.', 'Dưới nắp hộp, vũ công tí hon đang chờ, một chân giơ sẵn. Chìa cót vẫn còn run.'],
jar: ['The jar lights the whole shelf. Someone punched holes in the lid, then tied it very, very tight.', 'Lọ đom đóm soi sáng cả kệ. Ai đó đã đục lỗ trên nắp, rồi buộc thật chặt, rất chặt.'],
lantern: ['Paper horses chase each other round a candle. Each time they pass, a different picture lingers on the wall.', 'Ngựa giấy đuổi nhau quanh ngọn nến. Mỗi vòng qua, trên tường lại đọng một bức hình khác.'],
candle: ['A row of small flames, each with a name beside it. The last wick is clean, and its name card is blank.', 'Một hàng lửa nhỏ, cạnh mỗi ngọn có đề một cái tên. Ngọn cuối còn mới, thẻ tên bỏ trống.'],
halo: ['Tongs, gold wire and a small furnace. The maker left in the middle of a repair, with the light still leaking.', 'Kìm, dây vàng và một lò nung nhỏ. Người thợ bỏ đi giữa chừng, ánh sáng vẫn đang rỉ ra.'],
chest: ['It is a fine chest with a fine sign. The sign has been repainted more than once, over what look like tooth marks.', 'Một chiếc rương đẹp với tấm bảng đẹp. Bảng đã sơn lại nhiều lần, đè lên thứ trông như dấu răng.'],
boots: ['They stand by themselves, toes to the door. The dust around them shows someone walked a very long way to get here.', 'Đôi giày tự đứng, mũi quay ra cửa. Bụi quanh đó cho thấy ai đã đi một chặng rất xa mới tới.'],
doors: ['They stand in the middle of the room with no wall behind them. Warm air leaks under one, cold under the other. Which one changes.', 'Hai cánh cửa đứng giữa phòng, phía sau không có tường. Khe này thổi hơi ấm, khe kia hơi lạnh. Khe nào thì cứ đổi.'],
painter: ['Canvases are stacked to the ceiling, all of them unfinished faces. He squints at you over his thumb.', 'Toan vẽ chất tới trần, toàn những gương mặt dang dở. Ông nheo mắt ngắm bạn qua ngón cái.'],
hourglass: ['The sand falls upward. The keeper has not blinked since you came in.', 'Cát chảy ngược lên trên. Người giữ cát chưa chớp mắt lần nào từ lúc bạn vào.'],
bell: ['A brass bell hangs by the fire. The floor under it is scuffed by many hurried feet.', 'Chiếc chuông đồng treo cạnh lò sưởi. Sàn bên dưới trầy xước vì bao bước chân vội.'],
soup: ['She is already ladling before you have closed the door. The pot is small and has never once been empty.', 'Cửa chưa kịp khép, bà đã múc canh. Cái nồi bé xíu mà chưa bao giờ cạn.'],
star: ['It sits in the ashes, sizzling softly and looking a bit embarrassed. The whole room smells of rain.', 'Nó nằm trong tro, xèo xèo, trông hơi ngượng. Cả căn phòng thơm mùi mưa.'],
surgeon: ['Charts of wings cover the walls, some with red crosses. He snaps his tongs twice and smiles.', 'Tranh giải phẫu cánh dán kín tường, vài tấm gạch chéo đỏ. Ông bập kìm hai cái rồi cười.'],
peddler: ['His pack is full of knotted bags that strain like sails. He lowers his voice although you are alone.', 'Gùi hắn đầy những túi buộc nút, căng phồng như buồm. Hắn hạ giọng dù chỉ có hai người.'],
harp: ['It is taller than you and faces the window. When the wind comes in, it plays everything but that one note.', 'Cây đàn cao hơn người, quay mặt ra cửa sổ. Gió lùa vào, nó ngân đủ mọi nốt trừ nốt ấy.'],
diary: ['A ribbon marks the last page written. The lock is shiny from being opened and shut, opened and shut.', 'Dải lụa kẹp ở trang viết cuối. Ổ khoá bóng lên vì mở ra đóng vào không biết bao lần.'],
bottle: ['A small grey cloud presses against the glass. Now and then it flashes, as though thinking.', 'Đám mây xám nhỏ áp mặt vào thành chai. Thỉnh thoảng nó loé sáng như đang suy nghĩ.'],
duelist: ['He stands on the table with a needle for a sword, and bows. You are expected to bow back.', 'Hắn đứng trên bàn, lấy kim làm kiếm, cúi chào. Bạn phải chào lại cho phải phép.'],
post: ['The wood is split and patched with iron bands. Someone carved a tally into it and stopped at ninety-nine.', 'Thân gỗ nứt toác, đai sắt chằng lại. Ai đó khắc vạch đếm lên cọc, dừng ở chín mươi chín.'],
altar: ['The stone bowl is licked clean. When you lean close, you hear something swallow.', 'Bát đá sạch bóng như bị liếm. Ghé sát vào, bạn nghe tiếng nuốt.'],
twins: ['They have drawn a chalk line down the middle of the room. You are standing on it.', 'Họ kẻ một vạch phấn chia đôi căn phòng. Bạn đang đứng ngay trên vạch.'],
ophan: ['Its rings turn slowly as it breathes. Every eye is shut, but the lids keep twitching.', 'Các vành quay chậm theo nhịp thở. Mắt nào cũng nhắm, nhưng mi cứ giật.'],
booth: ['Dark wood, a red curtain, a small grille. Someone on the other side is waiting politely.', 'Gỗ sẫm, rèm đỏ, ô lưới nhỏ. Bên kia có người đang lịch sự chờ.'],
candy: ['The bowl is heaped high and perfectly arranged. One wrapper on the floor says somebody else was tempted.', 'Bát kẹo đầy ngọn, xếp ngay ngắn. Một vỏ kẹo dưới sàn cho thấy đã có người không kìm được.'],
moth: ['Hundreds of pale moths pour out through a crack in the wall, all in one quiet line.', 'Hàng trăm con bướm đêm trắng nhạt tuôn qua khe tường, lặng lẽ nối thành một hàng.'],
letter: ['It was pushed under the wrong door. The address is across town, and URGENT is underlined three times.', 'Thư bị nhét nhầm cửa. Địa chỉ ở tận bên kia phố, chữ KHẨN gạch chân ba lần.'],
barber: ['One chair, one mirror, and a floor covered in golden curls. He is already shaking out the cloth.', 'Một ghế, một gương, sàn đầy tóc xoăn vàng óng. Bác đã giũ khăn choàng sẵn.'],
portrait: ['A stern lady in a gilt frame. The paint on her eyes is fresher than the rest.', 'Một quý bà nghiêm nghị trong khung mạ vàng. Lớp sơn nơi đôi mắt mới hơn phần còn lại.'],
shares: ['A cheerful man has spread charts over the table. Every line goes up, including one that is a drawing of a bird.', 'Một gã vui vẻ trải biểu đồ kín bàn. Đường nào cũng đi lên, kể cả đường vốn là hình vẽ con chim.'],
bath: ['The tub is carved from one white stone. Petals drift in water that never cools.', 'Bồn tắm tạc từ một khối đá trắng. Cánh hoa trôi trên làn nước không bao giờ nguội.'],
rug: ['A handsome rug, woven with birds. You could swear there were more birds a moment ago.', 'Tấm thảm đẹp dệt hình chim. Bạn thề là vừa nãy có nhiều chim hơn.'],
wrestle: ['The table is cracked down the middle and ringed with cheering cups. His elbow is already planted.', 'Mặt bàn nứt dọc, quanh đó toàn chén đang reo hò. Khuỷu tay hắn đã chống sẵn.'],
collector: ['Each jar holds a small light and a paper label with a stranger\'s name. A few are still warm.', 'Mỗi lọ nhốt một đốm sáng, dán nhãn tên một người lạ. Vài lọ còn ấm.'],
lender: ['A lamp, an abacus and a drawer full of keys. A voice from above asks what you need.', 'Một ngọn đèn, một bàn tính, một ngăn đầy chìa khoá. Giọng nói từ trên cao hỏi bạn cần gì.'],
warhorn: ['It rests on two pegs above a faded banner. The mouthpiece is polished from use.', 'Nó gác trên hai chốt gỗ, phía trên lá cờ bạc màu. Miệng thổi nhẵn bóng vì dùng nhiều.'],
baku: ['It has curled up where a person would sleep. The pillow under it is damp with other people\'s dreams.', 'Nó cuộn tròn ở chỗ người ta nằm ngủ. Gối bên dưới ướt đẫm giấc mơ của người khác.'],
wardrobe: ['The coats sway as if someone just walked through them. Behind them there is no back panel.', 'Đám áo đung đưa như vừa có người lách qua. Phía sau không hề có vách tủ.'],
egg: ['It sits in a nest of napkins in the middle of the table. Something inside taps back when you tap.', 'Nó nằm trong ổ khăn ăn giữa bàn. Bạn gõ vỏ, bên trong gõ lại.'],
scales: ['Two silver pans, one holding a single white feather. The other is empty and clearly meant for you.', 'Hai đĩa bạc, một bên đặt một chiếc lông trắng. Bên kia để trống, rõ là dành cho bạn.'],
cricket: ['Someone left in the middle of a match. The stakes are still on the table and both champions are glaring.', 'Ai đó bỏ đi giữa trận. Tiền cược còn trên bàn, hai đấu sĩ đang trừng nhau.'],
wishbox: ['A slot in the lid, a pencil on a string. The hinges have teeth.', 'Trên nắp có khe bỏ giấy, cây bút chì buộc dây. Bản lề thì có răng.'],
fog: ['It rolls ankle-deep from no window and no door. Somewhere inside it, footsteps copy yours.', 'Sương ngập cổ chân, chẳng từ cửa sổ hay cửa nào. Trong đó có bước chân bắt chước bạn.'],
shrine: ['Three grains of rice, a thimble of wine and a very small cushion. Someone still looks after it.', 'Ba hạt gạo, một đê rượu và chiếc gối bé xíu. Vẫn có người chăm nom.'],
golden: ['The guest has not touched a thing, yet the whole room leans toward that chair. Even the dust has stopped to listen.', 'Vị khách chưa chạm vào thứ gì, vậy mà cả căn phòng nghiêng về phía ấy. Đến bụi cũng dừng lại lắng nghe.'],
warmfood: ['Rice still steaming, a bowl of broth, a plate of something that glows faintly at the edges. One pair of chopsticks, laid across. The chair is pulled out, and a kitchen door creaks somewhere at the back.', 'Cơm còn bốc khói, bát canh nóng, một đĩa thức ăn viền toả sáng mờ. Một đôi đũa gác ngang. Ghế đã kéo sẵn, và đâu đó phía sau có tiếng cửa bếp kẽo kẹt.'],
wine: ['Golden wine, not yet a ripple on it. Somebody poured for a guest and waited. Judging by the candle wax, they waited a very long time.', 'Rượu vàng óng, chưa gợn một nét. Có người rót mời khách rồi ngồi chờ. Nhìn sáp nến thì họ đã chờ rất lâu.'],
coins: ['The coins run in a trail from the purse to the back window, as if someone left in a great hurry. Each is stamped with a closed eye.', 'Tiền rơi thành vệt từ túi tới cửa sổ sau, như có người bỏ đi rất vội. Đồng nào cũng in một con mắt nhắm.'],
sword: ['The blade is older than the house. Its sheath is tied with a prayer ribbon, and the ribbon is trying very hard to stay tied.', 'Lưỡi kiếm già hơn cả căn nhà. Vỏ kiếm buộc dải bùa, và dải bùa đang gắng hết sức để khỏi tuột.'],
knock: ['Three knocks, a pause, three knocks. A chalk line on the wood reads DO NOT ANSWER. Under it, in another hand: please.', 'Ba tiếng gõ, ngừng, rồi ba tiếng. Trên gỗ có dòng phấn: ĐỪNG TRẢ LỜI. Bên dưới, nét chữ khác: làm ơn.'],
cradle: ['A cherub no bigger than a loaf of bread sleeps inside. If the cradle stops, he will wake. Nobody else is home.', 'Trong nôi là một tiểu sứ bé bằng ổ bánh đang ngủ. Nôi dừng là bé thức. Trong nhà không còn ai.'],
map: ['The ink is still wet. It shows this street, this house, this room, and a small cross very close to your feet.', 'Mực còn ướt. Trên đó có con phố này, căn nhà này, căn phòng này, và một dấu gạch chéo rất gần chân bạn.'],
};

Object.assign(I18N.en, { hvEvLbl: 'Look closer', hvLocked: 'The door is locked.', hvLockShut: 'The door clicks shut behind you.', hvOwner: 'The Homeowner', hvOwnerHit: 'The owner wants a word!', bTabMon: 'Monsters', bTabTales: 'Tales', tlFound: 'Tales {a} / {b} · Endings {c} / {d}', tlEnds: 'endings', hvEvFight: 'Fight', hvEvCharm: 'Second Wind', hvEvClear: 'Curses lifted', hvEvLost: 'Lost: {n}', hvEvSwap: 'Blessings changed', hvEvAmbush: 'Something waits outside', hvEvCalm: 'All is quiet', hvEvTurns: '{n} fights', hvEvXp: '×{n} EXP', hvEvNoBoon: 'no blessing', hvEvSaved: 'Second Wind: no distance lost' });
Object.assign(I18N.vi, { hvEvLbl: 'Xem thử', hvLocked: 'Cửa đã khoá.', hvLockShut: 'Cửa đóng sập lại sau lưng bạn.', hvOwner: 'Chủ Nhà', hvOwnerHit: 'Chủ nhà muốn nói chuyện!', bTabMon: 'Quái', bTabTales: 'Kỳ Sự', tlFound: 'Kỳ sự {a} / {b} · Kết cục {c} / {d}', tlEnds: 'kết cục', hvEvFight: 'Chiến đấu', hvEvCharm: 'Hồi Sinh Khí', hvEvClear: 'Giải hết lời nguyền', hvEvLost: 'Mất: {n}', hvEvSwap: 'Phúc đã đổi', hvEvAmbush: 'Có thứ đang chờ ngoài cửa', hvEvCalm: 'Yên ắng', hvEvTurns: '{n} trận', hvEvXp: '×{n} EXP', hvEvNoBoon: 'chưa có phúc', hvEvSaved: 'Hồi Sinh Khí: không mất quãng đường' });

// v2.33 a little spark on the thing that holds the tale, a small one over a door you have not opened this run, and the
// padlock on the door while you are still inside
(() => {
  const TAU = Math.PI*2;
  const star = (ctx, x, y, r) => { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r*0.72, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r*0.72, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill(); };
  const spark = (ctx, x, y, k, time, seed) => { ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = R.art.glowSprite('255,214,110'), gr = 62*k; ctx.globalAlpha = 0.55 + 0.25*Math.sin(time*2.6 + seed); ctx.drawImage(g, x - gr, y - gr*0.8, gr*2, gr*1.6);
    for (let i = 0; i < 5; i++) { const p = (time*0.55 + i*0.21 + seed) % 1, a = i*2.4 + seed; ctx.globalAlpha = Math.sin(p*Math.PI); ctx.fillStyle = i % 2 ? '#fff6c8' : '#ffd25a'; star(ctx, x + Math.cos(a)*(16 + i*7)*k, y + Math.sin(a*1.7)*14*k - p*34*k, (8 + 12*Math.sin(p*Math.PI))*k); }
    ctx.globalAlpha = 0.9; ctx.fillStyle = '#ffffff'; star(ctx, x, y, (17 + 7*Math.sin(time*5 + seed))*k); ctx.restore(); };
  R.hvEvMark = (ctx, x, y, z, time, h) => spark(ctx, x, y - (h || 14)*z, Math.max(0.55, z)*1.1, time, 0.3);
  R.hvEvDoor = (ctx, x, y, z, time) => spark(ctx, x, y, Math.max(0.32, z*0.62), time, (x % 97)/97);
  R.hvLock = (ctx, x, y, z, time) => { const k = Math.max(0.5, z), cy = y + Math.sin(time*2)*3*k; ctx.save(); ctx.lineCap = 'round';
    ctx.globalAlpha = 0.6; ctx.drawImage(R.art.glowSprite('255,120,90'), x - 46*k, cy - 46*k, 92*k, 92*k); ctx.globalAlpha = 1;
    ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 11*k; ctx.beginPath(); ctx.arc(x, cy - 10*k, 13*k, Math.PI, TAU); ctx.lineTo(x + 13*k, cy); ctx.moveTo(x - 13*k, cy - 10*k); ctx.lineTo(x - 13*k, cy); ctx.stroke(); ctx.strokeStyle = '#d8dce8'; ctx.lineWidth = 5*k; ctx.stroke();
    ctx.fillStyle = '#e2b04a'; ctx.strokeStyle = '#3a2410'; ctx.lineWidth = 3*k; ctx.beginPath(); ctx.roundRect(x - 23*k, cy - 4*k, 46*k, 34*k, 7*k); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3a2410'; ctx.beginPath(); ctx.arc(x, cy + 9*k, 5*k, 0, TAU); ctx.fill(); ctx.fillRect(x - 2.5*k, cy + 11*k, 5*k, 10*k); ctx.restore(); };
})();
