# SuperMario Reborn

Game đi cảnh 2D dùng React, TypeScript, Vite và HTML Canvas. Sáu vùng đất có địa hình riêng, năm kiểu nhân vật, xu, khối thưởng và âm thanh 8-bit tổng hợp bằng Web Audio.

## Chạy bản web

1. Cài Node.js 22.12 trở lên và chạy `npm ci`.
2. Chạy `npm run dev` rồi mở địa chỉ Vite hiển thị.
3. Kiểm tra bằng `npm run lint`, `npm test` và `npm run build`.

## Tạo APK hoặc AAB

1. Cài Android Studio, JDK 21, Android SDK Platform 36 và Build Tools 36.0.0. Đặt `JAVA_HOME` và `ANDROID_HOME` nếu dùng dòng lệnh.
2. Chạy `npm ci` và `npm run android:sync`.
3. Mở thư mục `android` trong Android Studio, đồng bộ Gradle, chọn thiết bị và bấm Run. Để phân phối, dùng **Build > Generate Signed Bundle / APK**, chọn khóa ký và định dạng APK hoặc AAB.
4. Trên Windows chạy `cd android` rồi `.\gradlew.bat assembleDebug`. APK nằm trong `android/app/build/outputs/apk/debug/`. Dùng `.\gradlew.bat bundleRelease` để tạo AAB sau khi cấu hình ký. Trên macOS/Linux dùng `./gradlew`.

Workflow `.github/workflows/android-build.yml` tạo APK debug trong Artifacts khi push hoặc chạy thủ công. Tên gói Android là `com.ducquanghuy51.supermarioreborn`.

## Điều khiển

Dùng phím mũi tên hoặc A/D để di chuyển, Space, W hoặc mũi tên lên để nhảy. Trên màn hình cảm ứng, giữ nút trái/phải và chạm Nhảy bằng ngón khác. Bản Android khóa hướng ngang, với nút di chuyển bên trái và nút nhảy bên phải. Nút tạm dừng và nút Back Android điều khiển trạng thái chơi. Ứng dụng lưu màn, nhân vật, âm thanh, điểm cao và các màn đã hoàn thành trên thiết bị. Game chạy ngoại tuyến.

## Điều hướng và kỷ lục

Thanh đầu gồm Màn đấu, Nhân vật, Hướng dẫn và Kỷ lục. Chạm Màn đấu để chọn màn, hoặc Ván mới để bắt đầu một lượt mới. Trong Hướng dẫn, chọn **Xem màn chơi và quy luật** để xem địa hình và cách qua từng màn. Kỷ lục lưu tối đa 10 lượt điểm cao nhất khi qua màn hoặc thua, kèm màn, số xu và ngày. Điểm cao cũ vẫn được giữ khi cập nhật.

Trên Android, chạm tên SuperMario Reborn ở góc đầu thanh để mở PokéConnect nếu đã cài. Hai trò chơi lưu thành tích riêng trên thiết bị. Khi chuyển ứng dụng, trò chơi đang chạy sẽ tạm dừng.

## Giao diện dùng chung

`src/ui/GameChrome.tsx` và `src/ui/gameChrome.css` quy định thanh đầu, cửa sổ, màu sắc, kích thước nút và các hàng kỷ lục. PokéConnect dùng bản sao của hai file này để mỗi dự án vẫn build độc lập. Khi chỉnh giao diện chung, cập nhật cả hai dự án.

Chạm Màn đấu hoặc Ván mới để xem trước và chọn màn. Chơi lại đặt lại màn hiện tại. Thanh trạng thái có thời gian đã chơi, âm thanh và tạm dừng. Đồng hồ dừng khi mở cửa sổ hoặc chuyển ứng dụng. Thanh xanh biểu thị giây trong phút hiện tại, không đặt giới hạn thời gian cho màn.

Cửa sổ Tạm dừng có nút Tiếp tục và Ván mới. Đóng bảng chọn màn sẽ trở về trạng thái trước đó.

Khi thua, cửa sổ Kết thúc ván hiển thị nguyên nhân, điểm, xu và số Goomba đã hạ. Chơi lại đặt lại màn hiện tại. Ván mới mở bộ chọn màn.

Hình ảnh và tên nhân vật thuộc chủ sở hữu tương ứng. Kiểm tra quyền sử dụng trước khi phân phối công khai.
