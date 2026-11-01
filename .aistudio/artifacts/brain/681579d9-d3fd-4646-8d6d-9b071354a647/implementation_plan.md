# Super Mario Bros. Retro 2D Platformer

Trò chơi hành động đi cảnh 2D (Side-Scrolling Platformer) lấy cảm hứng từ kinh điển Super Mario Bros., được xây dựng trên nền tảng HTML5 Canvas với đồ họa Pixel Art vẽ tay tỉ mỉ, hệ thống vật lý – va chạm chuẩn xác, âm thanh điện tử 8-bit tổng hợp trực tiếp (Web Audio API) và chuỗi nhiều màn chơi có độ khó tăng dần.

## User Review & Critical Decisions

> [!IMPORTANT]
> Dưới đây là các quyết định thiết kế đã được xác nhận dựa trên lựa chọn của bạn, cùng các thiết lập mặc định được tối ưu cho trải nghiệm chơi mượt mà nhất:

- **Camera & Quy mô bản đồ (Đã xác nhận)**: Thiết kế màn chơi dài kết hợp hệ thống Camera 2D cuộn ngang mượt mà bám theo vị trí của Mario, đi kèm hiệu ứng thị sai (Parallax) cho mây trời và đồi núi phía xa.
- **Phong cách đồ họa (Đã xác nhận)**: Đồ họa Pixel Art cổ điển sắc nét vẽ trực tiếp trên HTML5 Canvas thông qua ma trận điểm ảnh (Sprite Matrix Renderer), tái hiện hình ảnh Mario (đứng, chạy vung tay, nhảy), nấm độc Goomba bước đi lạch bạch, khối gạch nung, khối dấu hỏi (`?`) lấp lánh, đồng xu xoay tròn và cột cờ chiến thắng ở cuối màn.
- **Tính năng mở rộng (Đã xác nhận)**:
  - **Khối dấu hỏi (`?`) & Tiền xu**: Nhảy húc từ dưới lên vào khối `?` để nảy ra xu vàng (+50 điểm) hoặc ăn các đồng xu bố trí dọc đường nhảy.
  - **Hiệu ứng âm thanh 8-bit (Web Audio API)**: Bộ tổng hợp âm thanh (Chiptune Synthesizer) không cần file âm thanh ngoài, phát tiếng nhảy (`Jump`), ăn xu (`Coin`), húc khối gạch (`Bump`), đạp bẹp Goomba (`Stomp`), rơi xuống vực/chạm quái (`Game Over`) và nhạc hiệu kéo cờ chiến thắng (`You Win`).
  - **Hệ thống 3 màn chơi (Multi-Level Progression)**: Gồm 3 màn chơi từ dễ đến khó (World 1-1: Thảo nguyên nắng ấm, World 1-2: Thung lũng vực sâu, World 1-3: Pháo đài thử thách tốc độ) với lựa chọn chuyển màn tiếp theo hoặc chơi lại bất kỳ lúc nào.

---

## 1. Overview & Core Concept

- **What It Does**: Cung cấp một trò chơi 2D Platformer hoàn chỉnh ngay trên trình duyệt. Người chơi điều khiển Mario vượt qua các địa hình khối gạch, nhảy qua vực sâu, thu thập tiền xu từ khối dấu hỏi, tiêu diệt kẻ thù Goomba bằng cú nhảy giẫm lên đầu (+100 điểm) và chạm vào Cán cờ / Khối vàng ở cuối bản đồ để giành chiến thắng.
- **Target Audience / Persona**: Người yêu thích dòng game arcade/retro platformer cổ điển muốn trải nghiệm cảm giác điều khiển nhạy bén (tight platforming controls) trên cả máy tính (bàn phím) lẫn thiết bị cảm ứng.
- **Key Value**: Tốc độ khung hình 60 FPS ổn định, phản hồi điều khiển tức thì ($\le 16\text{ms}$), thuật toán tách trục va chạm AABB (Axis-Aligned Bounding Box) ngăn chặn triệt để lỗi xuyên gạch, cùng âm thanh 8-bit sống động.

---

## 2. User Experience & Visual Design

### Key User Flows
1. **Màn hình Bắt đầu & Chọn Màn (Title & Level Select)**: Khi vào ứng dụng hoặc nhấn chọn màn, người chơi thấy khung Canvas hiển thị cảnh nền trực quan cùng bảng hướng dẫn phím bấm (`←` `→` hoặc `A` `D` để di chuyển, `Space` / `↑` / `W` để nhảy) và nút bắt đầu chơi ngay.
2. **Trải nghiệm Chơi chính (Active Gameplay)**:
   - Di chuyển qua địa hình khối gạch, bậc thang nhảy và né tránh các vực thẳm.
   - Nhảy húc đáy khối `?` để bật đồng xu bay lên kèm hiệu ứng chữ nổi (`+50`).
   - Canh nhịp nhảy rơi từ trên xuống trúng đỉnh đầu Goomba: Goomba bị ép dẹp, biến mất, Mario nảy nhẹ lên không trung và cộng `+100` điểm.
3. **Trạng thái Thua cuộc (Game Over)**: Nếu Mario rơi xuống dưới đáy vực sâu hoặc va chạm ngang hông với Goomba, âm thanh 8-bit báo thua vang lên, màn hình hiển thị thông báo **"Game Over"** rõ ràng kèm điểm số đạt được và nút **"Chơi lại"** để hồi sinh ngay lập tức.
4. **Trạng thái Chiến thắng (You Win)**: Khi Mario chạm vào Cán cờ / Khối vàng ở cuối bản đồ, lá cờ trượt xuống, nhạc hiệu chiến thắng vang lên và hộp thoại **"You Win"** xuất hiện cùng tổng kết điểm số, số xu thu thập, nút **"Chơi lại"** và nút **"Màn tiếp theo"**.

### Visual Identity & Theme
- **Aesthetic Direction**: Arcade Retro Cabinet kết hợp khung giao diện điều khiển tối giản hiện đại (Clean Dark Arcade Frame).
- **Color Palette & Mood (Quy tắc 60-30-10)**:
  - **60% Dominant Arena & Sky Canvas**: Khung bao ngoài màu tối tinh tế (`#0F172A` Slate-900) giúp làm nổi bật tuyệt đối khung hình Canvas trò chơi với bầu trời xanh nhạt đặc trưng (`#5C94FC` Classic Overworld Sky Blue).
  - **30% Structural Surfaces & Terrain**: Mặt đất và bậc gạch nung màu nâu đỏ ấm (`#C84C0C` / `#E45C10`), ống nước và đồi cỏ xanh lá (`#00A800`), thanh HUD trên cùng nền tối sắc nét (`#1E293B`).
  - **10% Focal Accent & Interactive Cues**: Khối dấu hỏi và đồng xu vàng rực (`#F8B800`), trang phục đỏ Mario (`#E52521`), cùng nút hành động chính nổi bật.
- **Typography & Hierarchy (Quy tắc 2+1 Font)**:
  - *Display / Arcade Headers*: `Outfit` (Bold 700, cân đối bằng `text-wrap: balance`) cho tiêu đề trò chơi và bảng thông báo "You Win" / "Game Over".
  - *Body & Instructions*: `Plus Jakarta Sans` (Regular 400 / Medium 500) cho hướng dẫn điều khiển và thông tin màn chơi.
  - *HUD Telemetry & Scoreboard*: `JetBrains Mono` với thuộc tính `tabular-nums` giúp các con số Điểm (`SCORE`), Tiền xu (`COINS`), Màn chơi (`WORLD 1-1`) và Thời gian không bị giật ngang khi tăng liên tục.
- **Top Bar & HUD Discipline**:
  - Thanh điều hướng trên cùng tuân thủ nghiêm ngặt bố cục 1 hàng 3 vùng (`gap-8`): Tên thương hiệu trò chơi ở bên trái — các liên kết chuyển nhanh màn chơi (`Màn 1-1`, `Màn 1-2`, `Màn 1-3`, `Hướng dẫn`) ở giữa — và nút bật/tắt âm thanh / Chơi lại ở bên phải.
  - Chỉ số trong game (Điểm số, Số xu, Màn hiện tại) được đặt gọn gàng trên thanh HUD phía trên khung vẽ Canvas, tuyệt đối không che khuất tầm nhìn hay vùng nhảy của nhân vật.
  - Mọi thông tin phụ hiển thị dưới dạng văn bản thuần ngăn cách bằng dấu `·`, không lạm dụng khung viên thuốc (Zero-Pill Discipline).

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1: Tách trục va chạm X và Y (Separated Axis AABB Collision) + Phân tích vận tốc rơi**
  - *Chosen Approach*: Cập nhật vị trí ngang (`x += vx`), kiểm tra và đẩy lùi va chạm ngang với khối gạch trước; sau đó mới cập nhật trọng lực & vị trí dọc (`vy += gravity`, `y += vy`) và kiểm tra va chạm dọc. Khi xét va chạm với Goomba, kiểm tra điều kiện Mario đang rơi xuống (`vy > 0`) và đáy chân Mario ở khung hình trước nằm cao hơn tâm của Goomba.
  - *Why*: Đảm bảo Mario đứng vững hoàn toàn trên các khối gạch mà không bị kẹt vào mép tường khi vừa chạy vừa nhảy, đồng thời phân biệt chính xác 100% giữa cú nhảy đạp đầu quái và việc chạm vào hông quái.
  - *Alternatives Considered*: Kiểm tra giao nhau hình chữ nhật đơn thuần (dễ gây lỗi nhân vật bị đẩy nhầm xuống vực khi nhảy sượt mép gạch).
- **Decision 2: Vẽ Sprite Pixel Art bằng mã nguồn (Procedural Pixel Matrix) & Web Audio API**
  - *Chosen Approach*: Định nghĩa bảng màu và lưới pixel 16x16 cho Mario, Goomba, gạch, khối dấu hỏi, xu, cán cờ ngay trong bộ dựng Canvas kết hợp tạo âm thanh bằng sóng vuông/tam giác (`OscillatorNode`).
  - *Why*: Tải tức thì 0ms, không phụ thuộc tài nguyên ảnh hay file âm thanh bên ngoài có nguy cơ lỗi đường dẫn, cho phép phóng đại sắc nét (`imageSmoothingEnabled = false`) và hoạt ảnh chân thực.

---

## 4. Technical Architecture & Data Strategy

### Architecture & Component Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                       APP SHELL & TOP NAVIGATION                        │
│  [Brand: Super Mario 2D] ── [Level 1-1 · 1-2 · 1-3 · Luật chơi] ── [Âm] │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                     GAME HUD BAR (Tabular Numerals)                     │
│       SCORE: 000450   ·   COINS: 03   ·   WORLD: 1-1   ·   STATUS       │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
       ┌────────────────────────────┼────────────────────────────┐
       ▼                            ▼                            ▼
┌──────────────────┐     ┌──────────────────────┐     ┌───────────────────┐
│  INPUT MANAGER   │     │  HTML5 CANVAS ENGINE │     │  WEB AUDIO SYNTH  │
│  - ArrowLeft / A │────▶│  - 60FPS rAF Loop    │────▶│  - Jump / Stomp   │
│  - ArrowRight/ D │     │  - Physics & Gravity │     │  - Coin / Bump    │
│  - Space / Up / W│     │  - AABB Collision    │     │  - Win / GameOver │
│  - Touch Buttons │     │  - Camera Scroll X   │     └───────────────────┘
└──────────────────┘     └──────────┬───────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                  STATE OVERLAYS & MODAL CONTROLLERS                     │
│  - Title / Help Modal  │  - "Game Over" + Chơi lại  │  - "You Win" Modal│
└─────────────────────────────────────────────────────────────────────────┘
```

### Data Model & State
- **`GameState`**: `'READY' | 'PLAYING' | 'GAME_OVER' | 'YOU_WIN'`
- **`Player (Mario)`**: Tọa độ `(x, y)`, kích thước `(width, height)`, vận tốc `(vx, vy)`, trạng thái chạm đất `isGrounded`, hướng nhìn `facing: 'left' | 'right'`, bộ đếm khung hình chạy `animFrame`.
- **`Enemy (Goomba)`**: Tọa độ `(x, y)`, vận tốc tuần tra `vx`, phạm vi tuần tra hoặc tự động đổi hướng khi chạm chướng ngại vật/mép vực, trạng thái `state: 'walking' | 'squashed'`, bộ đếm thời gian biến mất `squashTimer`.
- **`Block / Tile`**: Loại khối (`'ground' | 'brick' | 'question' | 'empty' | 'gold_block'`), tọa độ `(x, y, width, height)`, hiệu ứng nảy `bounceOffset` khi Mario húc từ dưới lên.
- **`Goal (Flagpole & Gold Block)`**: Tọa độ cuối bản đồ `x`, chiều cao cột cờ, vị trí lá cờ hạ xuống khi chiến thắng và khối vàng đích.
- **`FloatingText & Particle`**: Điểm số bay lên (`+100`, `+50`) và mảnh vỡ/đồng xu nảy lên khi tương tác.

### Interactive Component & State Mapping
- **Điều khiển di chuyển (`ArrowLeft` / `ArrowRight`)**: Cập nhật vận tốc ngang `vx` có gia tốc và ma sát mượt mà; ngăn nhân vật đi lùi ra ngoài rìa trái của camera.
- **Điều khiển nhảy (`Space` / `ArrowUp`)**: Khi `isGrounded === true`, gán vận tốc dọc `vy = -JUMP_FORCE`, đặt `isGrounded = false` và kích hoạt âm thanh nhảy 8-bit.
- **Xử lý rơi xuống vực**: Trong mỗi khung hình, nếu `player.y > CANVAS_HEIGHT + 40`, chuyển ngay `GameState` sang `'GAME_OVER'`, dừng vòng lặp chuyển động và phát nhạc thua cuộc.
- **Xử lý va chạm Goomba**:
  - *Từ trên xuống (`player.vy > 0` và đáy Mario vượt qua đỉnh Goomba)*: Đổi trạng thái Goomba sang `'squashed'`, cộng `100` điểm vào `score`, tạo hiệu ứng chữ nổi `+100`, cho Mario nảy lên (`player.vy = -JUMP_FORCE * 0.65`) và phát âm thanh `Stomp`.
  - *Từ bên hông*: Chuyển ngay `GameState` sang `'GAME_OVER'` và phát âm thanh báo thua.
- **Xử lý chạm Đích (Cán cờ / Khối vàng)**: Khi hộp giới hạn của Mario chạm vào vùng Cán cờ hoặc Khối vàng ở cuối bản đồ, cộng điểm thưởng hoàn thành màn, phát nhạc chiến thắng và hiển thị màn hình **"You Win"** cùng nút **"Chơi lại"** (reset toàn bộ vị trí, điểm màn hoặc chơi lại từ đầu mà không cần tải lại trang).
