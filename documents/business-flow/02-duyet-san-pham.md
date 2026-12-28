# BF-02: Duyệt sản phẩm và tìm kiếm

**Code:** `backend/src/modules/catalog`, `frontend/src/app/(public)`, `components/layouts/header/header-search.tsx`
**Người dùng:** mọi người, không cần đăng nhập

## Sơ đồ
```mermaid
flowchart TD
  H[Trang chủ GET /home] --> C[Danh mục GET /categories/:slug]
  H --> S[Ô tìm kiếm header]
  S --> S1{Từ khóa >= 2 ký tự?}
  S1 -- Không --> S0[Không gọi API]
  S1 -- Có, sau 300ms --> S2[GET /products?q=&limit=6<br/>FULLTEXT ngram]
  S2 --> S3[Dropdown gợi ý → chọn → trang chi tiết]
  C --> F[Lọc: thương hiệu, giá, sắp xếp, phân trang]
  F --> D[Chi tiết GET /products/:slug]
  S3 --> D
  D --> D1[Chọn phiên bản: giá, flash sale, tình trạng hàng]
  D1 --> D2{Tồn có thể bán}
  D2 -- 0 --> D3[Tạm hết hàng, khóa nút mua]
  D2 -- 1–9 --> D4[Chỉ còn N sản phẩm]
  D2 -- ">= 10" --> D5[Còn hàng]
  D --> D6[Sản phẩm tương tự, đánh giá]
  D4 --> B[Thêm giỏ / Mua ngay → BF-03, BF-04]
  D5 --> B
```

## Quy tắc
- Chỉ hiện sản phẩm `ACTIVE` thuộc danh mục và thương hiệu đang mở.
- Giá hiển thị qua `resolvePrice`: flash sale đang chạy > giá khuyến mãi > giá gốc.
- API công khai chỉ trả `stock` tối đa 10 (`CLIENT_LOW_STOCK_THRESHOLD`) để không lộ số tồn thật.
- Điểm đánh giá đọc từ cột cache `ratingAvg` / `ratingCount`.
- Tìm kiếm bỏ ký tự đặc biệt của boolean mode, từ khóa được tham số hóa.

## Cần kiểm tra
- [ ] Sản phẩm ẩn/nháp, danh mục ẩn không xuất hiện ở trang chủ, danh mục, tìm kiếm, link trực tiếp.
- [ ] Tìm kiếm tiếng Việt có dấu/không dấu, ký tự đặc biệt (`+-"*()`) không gây lỗi 500.
- [ ] Gõ nhanh chỉ gọi 1 request. Dropdown dùng được bằng bàn phím (lên/xuống/Enter/Esc).
- [ ] Phiên bản còn 3 hiện "Chỉ còn 3", còn 50 hiện "Còn hàng". Response không có số tồn thật.
- [ ] Giá flash sale đúng khung giờ, hết giờ trở về giá thường.
- [ ] Phân trang và bộ lọc giữ trên URL.
