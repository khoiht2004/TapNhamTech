# BF-08: Quản trị catalog

**Code:** `backend/src/modules/admin/{products,categories,brands,uploads}`, `lib/cloudinary.ts`, trang `/admin/products`, `/admin/products/[id]`, `/admin/products/new`
**Người dùng:** nhân viên, admin

## Sơ đồ
```mermaid
flowchart TD
  L[Danh sách sản phẩm<br/>tìm FULLTEXT/SKU, lọc danh mục, trạng thái,<br/>Sắp hết / Hết hàng, phân trang] --> E[Tạo / sửa sản phẩm]
  E --> E1[Thông tin: tên, danh mục, thương hiệu, mô tả]
  E --> E2[Thông số kỹ thuật: sheet bên phải<br/>gợi ý nhãn theo danh mục]
  E --> E3[Phiên bản: SKU, giá, giá KM, tồn từng chi nhánh, bật/tắt]
  E --> E4[Ảnh: chọn → upload Cloudinary ngay<br/>chọn ảnh đại diện]
  E --> E5[Trạng thái: Đang bán / Nháp / Ẩn<br/>Lý do điều chỉnh kho]
  E1 & E2 & E3 & E4 & E5 --> S{Lưu: kiểm tra Zod<br/>SKU trùng? giá KM < giá gốc?}
  S -- Lỗi --> S1[422 / 409, mở đúng phần lỗi]
  S -- OK --> S2[Transaction: lưu, ghi lịch sử kho]
  S2 --> S3[Xóa ảnh cũ khỏi Cloudinary sau khi lưu]
  C[Danh mục: cây cha-con, ảnh, ẩn/hiện] --> S3
  B[Thương hiệu: tên duy nhất, logo, ẩn/hiện] --> S3
  E --> H[Lịch sử kho: lọc phiên bản, 20/trang]
```

## Quy tắc
- Không xóa sản phẩm, danh mục, thương hiệu. Chỉ đổi trạng thái hoặc ẩn.
- Upload: `POST /admin/uploads/{products|categories|brands}`. URL ảnh chỉ nhận https từ `res.cloudinary.com` hoặc `cdn2.cellphones.com.vn`.
- Ảnh cũ bị thay hoặc gỡ được xóa khỏi Cloudinary **sau** khi lưu thành công. Ảnh đã upload mà không lưu sẽ thành rác trên Cloudinary (đã chấp nhận).
- Slug tự sinh, không trùng. Tên thương hiệu trùng (không phân biệt hoa thường) → 409.
- CHECK DB: `price > 0`, `sale_price <= price`, `stock >= 0`.

## Cần kiểm tra
- [ ] Tạo sản phẩm có nhiều phiên bản và tồn theo 2 chi nhánh.
- [ ] SKU trùng, giá KM >= giá gốc, thông số có giá trị mà thiếu nhãn → lỗi và mở đúng chỗ.
- [ ] 2 người cùng sửa tồn: người lưu sau chỉ áp phần chênh lệch.
- [ ] Ẩn danh mục cha thì sản phẩm danh mục con có còn hiện ở trang khách không (**cần xác minh**).
- [ ] Thay ảnh: ảnh cũ biến mất khỏi Cloudinary sau khi lưu.
- [ ] Lọc Sắp hết / Hết hàng khớp với KPI ở trang Tổng quan.
- [ ] 35 thương hiệu chưa có logo.
