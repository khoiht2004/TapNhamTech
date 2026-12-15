---
name: "TNH Tech Commerce"
description: "Hệ thống thiết kế dành cho sàn thương mại điện tử công nghệ Tạp Nham Hóa (TNH), kết hợp sắc xanh ngọc lục bảo kỹ thuật, điểm nhấn hổ phách Flash Sale và bo góc 12px đồng bộ."
---

## Overview

Tạp Nham Tech (TNT) là sàn thương mại điện tử chuyên biệt về thiết bị công nghệ, linh kiện PC, laptop, điện thoại và phụ kiện chính hãng tại Việt Nam. Giao diện mang phong cách **Hiện đại & Kỹ thuật (Modern Technical)** — sạch sẽ, có cấu trúc lưới rõ ràng, thông số kỹ thuật minh bạch và phân cấp thông tin trực diện để người dùng vừa dễ dàng săn deal công nghệ, vừa thao tác nhanh trên bảng điều khiển quản trị.

- **Tính cách thương hiệu:** Thực tế, minh bạch, nhanh nhạy và đáng tin cậy.
- **Đối tượng mục tiêu:** Người dùng yêu công nghệ, game thủ tự build PC, dân văn phòng mua sắm laptop/điện thoại, và đội ngũ vận hành sàn (Admin/Seller).
- **Trải nghiệm cốt lõi:** Tập trung vào hình ảnh sản phẩm sắc nét, giá bán VNĐ rõ ràng (dùng `tabular-nums`), breadcrumb điều hướng xuyên suốt và các thẻ bo góc `12px` thân thiện.

## Colors

Bảng màu sử dụng nền sáng trung tính pha ánh xanh mát (`#F7FAF8`) để làm nổi bật ảnh sản phẩm công nghệ và các khối thẻ trắng (`#FFFFFF`). Màu chủ đạo **Deep Emerald** (`#005D42` / `#047857`) tạo cảm giác tin cậy, chuyên nghiệp cho các nút hành động chính, kết hợp với **Amber Signal** (`#D97707` / `#904D00`) dành riêng cho nhãn Flash Sale, giảm giá và trạng thái nổi bật.

- **Primary:** Dùng cho CTA chính ("Thêm vào giỏ", "Thanh toán", "Lưu sản phẩm"), tab đang chọn và nhận diện thương hiệu TNH.
- **Secondary / Accent:** Dùng cho badge Flash Sale, đếm ngược khuyến mãi và điểm nhấn ưu đãi.
- **Surface & Containers:** Phân tầng độ sâu bằng các mức xám xanh nhẹ từ `#FFFFFF` (card nổi) đến `#F7FAF8` (nền trang) và `#EBEFED` (vùng phụ).
- **Semantic Status:** `success`, `warning`, `error` chỉ dùng cho trạng thái đơn hàng, tồn kho và xử lý khiếu nại.

```yaml
colors:
  primary: "#005D42"
  on-primary: "#FFFFFF"
  primary-container: "#047857"
  on-primary-container: "#FFFFFF"
  secondary: "#904D00"
  on-secondary: "#FFFFFF"
  secondary-container: "#FFEDE3"
  on-secondary-container: "#6E3900"
  accent: "#D97707"
  on-accent: "#2A2A2A"
  tertiary: "#863933"
  on-tertiary: "#FFFFFF"
  tertiary-container: "#FFDAD6"
  on-tertiary-container: "#5B1916"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FFDAD6"
  on-error-container: "#93000A"
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  background: "#F7FAF8"
  on-background: "#181C1C"
  surface: "#F7FAF8"
  surface-dim: "#D7DBD9"
  surface-bright: "#FFFFFF"
  surface-container-lowest: "#FFFFFF"
  surface-container-low: "#F1F4F2"
  surface-container: "#EBEFED"
  surface-container-high: "#E6E9E7"
  surface-container-highest: "#E0E3E1"
  on-surface: "#181C1C"
  surface-variant: "#D9E5DD"
  on-surface-variant: "#3E4943"
  outline: "#6E7A73"
  outline-variant: "#BDC9C1"
  inverse-surface: "#2D3130"
  inverse-on-surface: "#EEF1EF"
  inverse-primary: "#7BD8B1"
```

## Typography

Hệ thống chữ tối ưu hiển thị dấu tiếng Việt sắc nét ở cả kích thước nhỏ (thông số kỹ thuật, giá tiền) lẫn tiêu đề lớn:

- **Plus Jakarta Sans** cho tiêu đề (`headline`, `display`, `title`): hình khối hiện đại, cân đối.
- **Rubik** cho nội dung (`body`, `label`): thân thiện, dễ đọc trong bảng thông số và mô tả.
- **Source Code Pro** cho mã SKU, mã đơn hàng, thông số kỹ thuật (`mono`).

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 40px
    fontWeight: 800
    lineHeight: 48px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.15px
  headline-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  body-lg:
    fontFamily: "Rubik"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Rubik"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Rubik"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Rubik"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Rubik"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Rubik"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.25px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Giao diện Desktop sử dụng hệ lưới **12 cột linh hoạt (Fluid/Max-width 1280px)** với khoảng lề trang `24px` và rãnh lưới `16px`–`24px`. Nhịp khoảng cách tuân theo bước cơ sở `4px` / `8px`. Khu vực Admin sử dụng sidebar cố định `256px` bên trái kết hợp vùng nội dung rộng thoáng bên phải.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 24px
```

## Elevation & Depth

Ưu tiên **phân tầng bề mặt (Tonal Layering)** kết hợp **viền mảnh 1px (`outline-variant`)** thay vì đổ bóng nặng. Thẻ sản phẩm, bảng quản trị và khối nhập liệu dùng nền `surface-container-lowest` (`#FFFFFF`) đặt trên nền trang `surface` (`#F7FAF8`). Chỉ các lớp nổi như **Popup giỏ hàng**, **Dropdown danh mục** hoặc **Modal** mới sử dụng bóng mờ nhẹ để tách biệt khỏi nội dung bên dưới.

## Shapes

Toàn bộ hệ thống theo định hướng **bo góc chủ đạo `12px`** (`rounded-md` / `rounded-DEFAULT`) cho thẻ sản phẩm, banner quảng cáo, khung bảng, nút bấm và ô nhập liệu. Các phần tử nhỏ lồng bên trong (như badge giảm giá, nút tăng giảm số lượng) giảm nhẹ xuống `8px` (`rounded-sm`), còn các thẻ pill lọc nhanh dùng `9999px` (`rounded-full`).

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Chuyển động nhanh, dứt khoát và không phô trương. Phản hồi hover trên thẻ sản phẩm hoặc nút bấm diễn ra trong `120ms`, trong khi popup giỏ hàng hoặc chuyển tab mở trong `220ms` với đường cong giảm tốc mượt mà. Tôn trọng `prefers-reduced-motion` và chỉ animate `transform`, `opacity`, màu sắc.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Giọng văn:** Rành mạch, thực tế, thân thiện đúng chất dân công nghệ Việt. Không dùng từ ngữ sáo rỗng.
- **Viết hoa:** Viết hoa đầu câu (Sentence case) cho tiêu đề, nút bấm và nhãn điều hướng; giữ nguyên viết hoa chuẩn cho tên linh kiện (RTX, DDR5, NVMe, USB-C).
- **Nhãn hành động:** Dùng động từ cụ thể ("Thêm vào giỏ hàng", "Đặt hàng ngay", "Thêm sản phẩm mới", "Xử lý khiếu nại") thay vì "OK" hay "Gửi".
- **Định dạng số & tiền tệ:** Giá tiền dùng định dạng Việt Nam kèm đơn vị `₫` (ví dụ `24.990.000₫`), phần trăm giảm giá (`-15%`), ngày giờ `DD/MM/YYYY` và luôn áp dụng `tabular-nums`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Breadcrumb** → `@components/breadcrumb.html` — `breadcrumb-standard`, `breadcrumb-with-icon`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
