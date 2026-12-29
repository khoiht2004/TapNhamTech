# Business Flow — Tạp Nham Tech

Tài liệu mô tả các luồng nghiệp vụ chính của dự án và kế hoạch kiểm tra, rà soát từng luồng.
Cập nhật: 2026-12-29. Nguồn: code hiện tại của `backend/src/modules` và `frontend/src/app`.

> Sơ đồ viết bằng Mermaid. Xem trong VS Code bằng extension **Markdown Preview Mermaid Support** (`bierner.markdown-mermaid`), rồi bấm `Ctrl+Shift+V`. GitHub hiển thị được trực tiếp.

## Vai trò
| Vai trò | Mô tả | Quyền chính |
|---|---|---|
| Khách vãng lai | Chưa đăng nhập | Xem sản phẩm, danh mục, tìm kiếm, xem cửa hàng |
| Khách hàng (`CUSTOMER`) | Đã đăng ký và xác thực email | Giỏ hàng, đặt hàng, hủy đơn chờ, sổ địa chỉ, ví mã giảm giá, hồ sơ |
| Nhân viên (`STAFF`) | Tài khoản nội bộ | Khu admin: chuông thông báo, đơn hàng, sản phẩm, danh mục, thương hiệu, flash sale, coupon, tra cứu nhanh |
| Quản trị (`ADMIN`) | Toàn quyền | Như nhân viên, cộng thêm quản lý người dùng, thông tin cửa hàng, chi nhánh, hàng đợi job, nhật ký thao tác |

## Danh sách luồng
| # | Luồng | File |
|---|---|---|
| BF-01 | Đăng ký, xác thực email, đăng nhập, phiên, đổi mật khẩu | [01-xac-thuc.md](01-xac-thuc.md) |
| BF-02 | Duyệt sản phẩm, tìm kiếm, xem chi tiết | [02-duyet-san-pham.md](02-duyet-san-pham.md) |
| BF-03 | Giỏ hàng | [03-gio-hang.md](03-gio-hang.md) |
| BF-04 | Thanh toán và đặt hàng | [04-dat-hang.md](04-dat-hang.md) |
| BF-05 | Vòng đời đơn hàng (khách và admin) | [05-vong-doi-don-hang.md](05-vong-doi-don-hang.md) |
| BF-06 | Tồn kho theo chi nhánh | [06-ton-kho-chi-nhanh.md](06-ton-kho-chi-nhanh.md) |
| BF-07 | Khuyến mãi: mã giảm giá và flash sale | [07-khuyen-mai.md](07-khuyen-mai.md) |
| BF-08 | Quản trị catalog: sản phẩm, danh mục, thương hiệu, ảnh | [08-quan-tri-catalog.md](08-quan-tri-catalog.md) |
| BF-09 | Hồ sơ, sổ địa chỉ, người dùng, cửa hàng | [09-nguoi-dung-cua-hang.md](09-nguoi-dung-cua-hang.md) |
| BF-10 | Tác vụ nền: gửi mail, thử lại tự động, quản lý queue, dọn dữ liệu | [10-tac-vu-nen.md](10-tac-vu-nen.md) |
| BF-11 | Thông báo admin (chuông) và nhật ký thao tác | [11-thong-bao-audit.md](11-thong-bao-audit.md) |

Kế hoạch kiểm tra và rà soát tổng: [00-ke-hoach-ra-soat.md](00-ke-hoach-ra-soat.md).

## Sơ đồ tổng
```mermaid
flowchart LR
  V[Khách vãng lai] -->|BF-02| P[Xem & tìm sản phẩm]
  V -->|BF-01| A[Đăng ký / Đăng nhập]
  A --> C[Khách hàng]
  C -->|BF-03| G[Giỏ hàng]
  C -->|BF-07| W[Ví mã giảm giá]
  G -->|BF-04| O[Đặt hàng · giữ hàng]
  W --> O
  O -->|BF-05| AD[Admin xử lý đơn]
  AD -->|BF-06| K[Xuất kho chi nhánh]
  AD --> D[Giao / Nhận tại cửa hàng]
  D --> X([Hoàn tất / Hoàn hàng])
  S[Nhân viên / Admin] -->|BF-08| P
  S -->|BF-07| W
  S -->|BF-09| U[Người dùng & cửa hàng]
  A -.->|BF-10| M[Hàng đợi gửi mail]
  AD -.->|BF-10| M
  O -.->|BF-11| N[Chuông admin]
  S -.->|BF-11| L[Nhật ký thao tác]
```

## Quy ước chung (áp dụng mọi luồng)
- Phản hồi API có dạng `{status, data}`. Lỗi nghiệp vụ trả 4xx kèm `message` tiếng Việt: 400 sai dữ liệu, 401 chưa đăng nhập, 403 không có quyền, 404 không tìm thấy, 409 xung đột trạng thái/tồn kho, 422 không qua kiểm tra dữ liệu.
- Không xóa dữ liệu nghiệp vụ, chỉ ẩn hoặc khóa (`isActive`).
- Mọi thay đổi tồn kho đi kèm một dòng lịch sử `stock_movements`.
- Thao tác dễ tranh chấp (trừ kho, dùng mã, đổi trạng thái đơn) dùng UPDATE có điều kiện trong transaction.
