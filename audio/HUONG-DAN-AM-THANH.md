# Thư mục âm thanh / Audio folder

Game có sẵn nhạc chill tự tạo cho từng cảnh giới + âm hào quang. Muốn dùng nhạc/âm của bạn,
chỉ cần bỏ file **.mp3** vào đúng tên dưới đây. File nào không có thì game dùng âm có sẵn.

The game has built-in generated chill music. Drop **.mp3** files with these exact names to replace any of them.

## Nhạc nền / Background music — `audio/bgm/`
| File | Khi nào phát / When |
|---|---|
| `lobby.mp3` | Màn hình sảnh / lobby |
| `tier1.mp3` … `tier13.mp3` | Theo cảnh giới 1–13 (Khởi Nguyên … Danh Xưng Tối Hậu) |
| `unlimited.mp3` | Cõi Vượt GodK (danh hiệu 251+) |
| `default.mp3` | Dùng cho mọi cảnh giới chưa có file riêng |
| `fight.mp3` | Đánh boss / Cổng Hoang / Tà Ảnh |
| `pvp.mp3` | Đấu PvP (không có thì dùng fight.mp3) |

## Hiệu ứng / Sound effects — `audio/sfx/`
| File | |
|---|---|
| `aura.mp3` | Âm hào quang lặp (game tự đổi cao độ theo cảnh giới) |
| `aura_tier1.mp3` … `aura_tier13.mp3` | Âm hào quang riêng từng cảnh giới (ưu tiên hơn aura.mp3) |
| `levelup.mp3`, `title.mp3`, `rebirth.mp3` | Lên cấp, danh hiệu mới, tái sinh |
| `hit.mp3`, `hurt.mp3`, `transform.mp3` | Đánh trúng, bị đánh, boss biến hình |
| `win.mp3`, `lose.mp3` | Thắng / thua |
| `event.mp3`, `find.mp3` | Vào cổng sự kiện ×5, tìm thấy bí mật |

Nhạc nền và âm hào quang nên là file lặp được (loop). Chỉnh âm lượng trong Cài Đặt.

## Định dạng khác (.ogg/.wav/.m4a)
Tạo file `audio/files.json` liệt kê tên file, ví dụ:
```json
["bgm/tier1.ogg", "bgm/fight.wav", "sfx/aura.m4a"]
```
Khi có files.json, game chỉ dùng danh sách trong đó.

Lưu ý: chỉ hoạt động khi game chạy qua web (GitHub Pages / server), không chạy khi mở file trực tiếp.
