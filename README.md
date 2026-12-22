# Cube Master Pro (Giai đoạn 1 và 2)

## Lấy file APK (không cần cài gì trên máy)
1. Tạo tài khoản và một repository trên github.com.
2. Add file > Upload files: tải lên `cube-master-pro.zip`.
3. Add file > Create new file: đặt tên `.github/workflows/apk.yml`, dán nội dung file apk.yml, bấm Commit.
4. Vào tab Actions, chờ job `apk` xong (thường 10-20 phút).
5. Mở lần chạy đó, tải `cube-master-pro-apk` ở mục Artifacts, giải nén, mở file .apk trên điện thoại và cho phép cài từ nguồn này.

APK này ký bằng khóa debug mặc định: dùng để cài thử, không đăng lên CH Play được.

## Chạy thử bằng Expo Go
Trong cube-app chạy `bash setup.sh` (chép setup.sh vào đó), rồi `npx expo start`.

Kiểm thử logic: `node --test tests/core.test.mjs`

## Đã hoàn thành
- Timer giữ-thả, inspection (+2/DNF, rung giây 8 và 12), giữ màn hình sáng
- Scramble 3x3, lưu lịch sử bằng SQLite, +2/DNF/xóa/nhập tay
- Ao5/12/50/100, best, worst, mean, median, độ lệch chuẩn, xuất CSV
- Cài đặt inspection
- Thư viện 57 OLL và 21 PLL: hình, tìm kiếm, yêu thích, sao chép
- Rubik 3D: vuốt xoay, hai ngón phóng to, quay tầng, phát/dừng/tiến/lùi, tốc độ, nhập công thức, mở từ thư viện
- Trainer OLL/PLL: 4 đáp án, đo thời gian nhận diện, độ chính xác, ưu tiên ca hay sai

- Resolver Kociemba (cubejs): nhập màu hoặc ký hiệu, kiểm tra hợp lệ, phát lời giải trên 3D
- Nhiều session (3x3, 2x2 đến 7x7, OH, BLD, FMC), biểu đồ tiến bộ và phân bố
- Sao lưu và khôi phục; bộ 2-Look

## Kiểm tra trên máy
- [ ] Timer: chạm, giữ đến xanh, thả, chạm để dừng; thử cả khi tắt inspection
- [ ] Chờ quá 15 giây ra +2, quá 17 giây ra DNF
- [ ] Đóng hẳn app, mở lại: lịch sử, yêu thích, kết quả luyện vẫn còn
- [ ] Nhập tay, xóa, xuất CSV; giữ scramble để sao chép
- [ ] Công thức: chuyển OLL/PLL, tìm "sune" hoặc "R U2", bấm sao
- [ ] 3D: vuốt, phóng to, bấm R U R' U', Lùi, nạp công thức, bấm nút 3D trong thư viện
- [ ] Luyện: trả lời đúng và sai, bật "Chỉ ca từng sai"

- [ ] Giải: bấm Lấy từ scramble, bấm Giải, phát đến hết; thử tô sai một ô
- [ ] Tạo session 4x4, đổi qua lại; sao lưu, xóa một solve, khôi phục

## Chưa làm
F2L, COLL, WV, ZBLL, CLL, EG, finger tricks; trainer F2L/Cross; ghi chú; lọc theo ngày và so sánh giai đoạn; thời gian từng chặng, TPS; Pyraminx, Megaminx, Skewb, Square-1, Clock; scramble random-state; âm thanh, bàn phím, tiếng Anh, giao diện sáng, đổi màu cube.

## Kiến trúc
screens → store/data (Zustand, SQLite) → core (logic thuần: cube, công thức, scramble, thống kê, trainer).
Mô hình cube 54 ô dùng chung cho 3D và solver sau này.
