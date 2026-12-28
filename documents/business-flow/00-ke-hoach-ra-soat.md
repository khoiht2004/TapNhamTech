# Kế hoạch kiểm tra và rà soát Business Flow

## Mục tiêu

1. Xác nhận từng luồng chạy đúng như mô tả trong BF-01 đến BF-10, end-to-end trên API và giao diện.
2. Tìm lỗi ở chỗ giao nhau giữa các luồng: đặt hàng ↔ kho ↔ khuyến mãi ↔ hủy/hoàn.
3. Chốt các điểm đang đánh dấu **cần xác minh** / **cần quyết định**.
4. Kết quả của mỗi đợt ghi vào `.claude/reports/`.

## Ưu tiên

| Mức | Luồng              | Lý do                                          |
| ---- | ------------------- | ----------------------------------------------- |
| P0   | BF-04, BF-05, BF-06 | Dính tiền, tồn kho, tranh chấp đồng thời |
| P1   | BF-07, BF-01        | Ảnh hưởng số tiền và quyền truy cập     |
| P2   | BF-03, BF-08, BF-09 | Dữ liệu và vận hành hằng ngày            |
| P3   | BF-02, BF-10        | Hiển thị và hạ tầng                        |

## Các giai đoạn

### Giai đoạn 1: Rà soát code theo luồng (đọc, không sửa)

Với mỗi luồng:

- Đối chiếu sơ đồ trong tài liệu với code: các bước, điều kiện, mã lỗi.
- Liệt kê mọi chỗ ghi dữ liệu và kiểm tra có nằm trong transaction không.
- Với tồn kho, suất flash sale, lượt mã: kiểm tra UPDATE có điều kiện và thứ tự khóa dòng.
- Kiểm tra phân quyền: route có `authRequired` / `roleRequired` đúng chưa, có lọc theo `userId` khi khách xem dữ liệu của mình chưa.
- Kiểm tra Zod schema chặn đủ giá trị biên.

Đầu ra: danh sách lỗi hoặc điểm nghi ngờ, mỗi mục có file:dòng và mức độ.

### Giai đoạn 2: Unit test cho logic thuần

Chạy bằng `npm test` (Node test runner), đặt trong `backend/tests/unit/`.

- Đã có: schema đổi trạng thái đơn, `nextStatuses`, schema tồn theo chi nhánh.
- Thêm:
  - `resolvePrice`: thứ tự flash sale > giá KM > giá gốc, ngoài khung giờ;
  - lý do mã giảm giá không dùng được (`coupon-wallet`);
  - cách tính phí ship và tổng tiền (tách công thức khỏi `quote` nếu cần);
  - các schema đặt hàng, địa chỉ, đăng ký.

### Giai đoạn 3: Test E2E trên API thật

Script Node gọi API với tài khoản seed. Mỗi script tự dọn dữ liệu: hủy đơn test, trả tồn về như cũ.

| Script           | Phủ                                                                                     | Trạng thái                                                           |
| ---------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `branch-e2e`   | BF-04/05/06: giữ hàng, xác nhận theo chi nhánh, hủy/hoàn, song song               | ✅ có, 41 ca                                                          |
| `invariant`    | Bất biến tồn kho toàn DB                                                             | ✅ có                                                                 |
| `checkout-e2e` | BF-04: phí ship, đổi giá → 409, bấm đúp, Mua ngay vs giỏ, giành món cuối     | ✅ có, 19 ca (báo cáo `.claude/reports/2026-12-25-ra-soat-p0.md`) |
| `promo-e2e`    | BF-07: mọi lý do lỗi mã, tranh lượt cuối, flash sale hết suất, hủy trả lượt | ⏳                                                                     |
| `auth-e2e`     | BF-01: OTP, khóa tài khoản, refresh, thu hồi token                                   | ⏳                                                                     |
| `rbac-e2e`     | Khách / nhân viên / admin gọi mọi route admin                                       | ⏳                                                                     |

### Giai đoạn 4: Test giao diện (headless Chrome)

- Mỗi luồng P0/P1 có một kịch bản bấm thật ở 1440 và 390.
- Kiểm tra: không tràn ngang, console sạch, dùng được bằng bàn phím, focus quay lại sau khi đóng dialog.
- Chụp màn hình lưu cùng báo cáo.

### Giai đoạn 5: Chốt điểm mở

| Điểm                                                      | Luồng   | Cần                          |
| ----------------------------------------------------------- | -------- | ----------------------------- |
| Đổi mật khẩu có thu hồi các phiên khác không      | BF-01    | Xác minh                     |
| Ẩn danh mục cha có ẩn sản phẩm của danh mục con     | BF-08    | Xác minh                     |
| Admin tự khóa / tự hạ quyền                            | BF-09    | Xác minh                     |
| Ẩn chi nhánh đang có tồn kho hoặc đơn STORE chờ    | BF-06/09 | Quyết định                 |
| Phiếu chuyển kho                                          | BF-06    | Quyết định có làm không |
| Bộ lọc chi nhánh ở danh sách sản phẩm (API đã có) | BF-06    | Quyết định có làm không |
| Job kẹt khi worker chết                                   | BF-10    | Xác minh                     |
| Mã `TNTDEAL500` ở thanh promo                           | BF-07    | Tạo mã hoặc sửa nội dung |
| Ẩn tài khoản demo ở trang đăng nhập                  | BF-01    | Làm trước khi deploy       |

## Tiêu chí hoàn thành

- Mọi ô "Cần kiểm tra" trong BF-01 đến BF-10 đã tick, hoặc có ghi chú lý do bỏ qua.
- Typecheck, lint, build sạch. `npm test` pass. Các script E2E pass.
- Script bất biến tồn kho ra 0 dòng lệch.
- Lỗi tìm thấy được sửa hoặc ghi vào danh sách tồn đọng, có mức độ rõ ràng.
- Có báo cáo tổng kết trong `.claude/reports/`.

## Thứ tự làm đề xuất

BF-04/05/06 (giai đoạn 1→4) → BF-07 → BF-01 + kiểm tra phân quyền → BF-03/08/09 → BF-02/10 → chốt điểm mở.
