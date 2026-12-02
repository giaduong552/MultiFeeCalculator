# Multi Fee Calculator - Bee Tools

**Multi Fee Calculator - Bee Tools** là tiện ích mở rộng trình duyệt (Chrome Extension) xây dựng theo chuẩn **Manifest V3**, hoạt động trực tiếp trên **Chrome Side Panel**. Tiện ích tích hợp 4 công cụ tính phí độc lập trong cùng một giao diện thống nhất, cho phép chuyển đổi tức thì qua menu Dropdown mà không cần tải lại trang và được thiết kế sẵn các thuộc tính `data-testid` phục vụ kiểm thử tự động với **Playwright**.

---

## 1. Tính năng chính

Tiện ích cung cấp 4 công cụ tính phí độc lập bên trong Chrome Side Panel:

1. **Tính phí thuê xe (`rental`)**
   * Chọn loại xe: Xe số, Xe tay ga, Ô tô 4 chỗ, Ô tô 7 chỗ.
   * Nhập số ngày thuê (1 – 30 ngày), tự động cập nhật đơn giá theo ngày.
   * Dịch vụ bổ sung: Bảo hiểm xe, Giao xe tận nơi, Thuê tài xế (tự động vô hiệu hóa đối với xe máy).
   * Áp dụng mã giảm giá: `SALE10`, `SALE20`, `FIXED100` kèm kiểm tra điều kiện đơn thuê.
   * Hiển thị hóa đơn chi tiết và tự động ẩn hóa đơn cũ khi thay đổi dữ liệu đầu vào.

2. **Tính tiền vé xem phim (`cinema`)**
   * Chọn loại ghế: Ghế tiêu chuẩn, Ghế VIP, Ghế Sweetbox.
   * Nhập số lượng vé (1 – 10 vé), hiển thị đơn giá vé.
   * Dịch vụ bổ sung: Suất chiếu 3D / IMAX, Combo Bắp Nước Family, Ưu đãi HSSV U22 (không áp dụng cho ghế Sweetbox).
   * Áp dụng mã giảm giá: `CINE10`, `CINE20`, `FIXED50` kèm kiểm tra điều kiện đơn hàng.

3. **Tính phí gửi xe (`parking`)**
   * Chọn loại phương tiện: Xe máy, Ô tô 4 chỗ, Ô tô 7 chỗ.
   * Nhập ngày gửi, giờ vào, ngày lấy xe, giờ ra (hỗ trợ gửi qua đêm và nhiều ngày, tối đa 30 ngày).
   * Kiểm tra ràng buộc thời gian lấy xe phải lớn hơn thời gian gửi xe.
   * Tự động tính phí theo giờ, phí qua đêm, phụ phí quá giờ (> 8 giờ), khu vực có mái che và ưu đãi vé tháng (giảm 50%).

4. **Tính phí vận chuyển (`shipping`)**
   * Chọn loại dịch vụ: Tiêu chuẩn, Nhanh, Hỏa tốc.
   * Chọn khu vực gửi hàng: Nội thành, Ngoại thành, Liên tỉnh.
   * Nhập khối lượng hàng hóa (0.1 – 100 kg, miễn phụ phí ≤ 2 kg) và khoảng cách vận chuyển tùy chọn (0 – 2000 km, miễn phụ phí ≤ 10 km).
   * Dịch vụ bổ sung: Giao hàng tận nơi, Thu hộ COD, Bảo hiểm hàng hóa.

> **Lưu ý về dữ liệu giá:** Các mức phí trong công cụ **Tính phí gửi xe** và **Tính phí vận chuyển** là dữ liệu mẫu phục vụ xây dựng và kiểm thử phần mềm, được tách riêng trong từng file `constants.js` để dễ dàng chỉnh sửa.

---

## 2. Cấu trúc dự án

```text
Multi-Fee-Calculator/
├── manifest.json                 # Cấu hình Chrome Extension Manifest V3 (sidePanel)
├── background.js                 # Service Worker kích hoạt mở Side Panel khi nhấn icon
├── README.md                     # Tài liệu hướng dẫn cài đặt & sử dụng
├── BUG_REGISTRY.md               # Danh sách các bug logic cố ý cài đặt cho kiểm thử Playwright
│
├── assets/
│   └── icons/                    # Bộ icon SVG đồng bộ theo Design System Bee Tools
│       ├── icon.svg
│       ├── rental.svg
│       ├── cinema.svg
│       ├── parking.svg
│       └── shipping.svg
│
└── sidepanel/
    ├── sidepanel.html            # Giao diện Side Panel tích hợp Dropdown & 4 module
    ├── sidepanel.css             # Design System thống nhất (Bee Tools Light Theme)
    ├── sidepanel.js              # Bộ điều phối chuyển đổi module & nút Reset trên Header
    │
    └── modules/
        ├── rental/               # Module 1: Tính phí thuê xe
        │   ├── constants.js
        │   ├── validation.js
        │   ├── discount.js
        │   ├── calculator.js
        │   └── rental.js
        │
        ├── cinema/               # Module 2: Tính tiền vé xem phim
        │   ├── constants.js
        │   ├── validation.js
        │   ├── discount.js
        │   ├── calculator.js
        │   └── cinema.js
        │
        ├── parking/              # Module 3: Tính phí gửi xe
        │   ├── constants.js
        │   ├── validation.js
        │   ├── calculator.js
        │   └── parking.js
        │
        └── shipping/             # Module 4: Tính phí vận chuyển
            ├── constants.js
            ├── validation.js
            ├── calculator.js
            └── shipping.js
```

---

## 3. Kiến trúc kỹ thuật

* **Manifest V3 & Chrome Side Panel:** Không yêu cầu backend, không cần đăng nhập, không phụ thuộc API bên ngoài hay thư viện bên thứ ba.
* **Cô lập phạm vi (Namespace Isolation):** Toàn bộ 4 module được đóng gói theo mẫu IIFE + UMD dưới đối tượng chung `window.MFC` (`MFC.Rental*`, `MFC.Cinema*`, `MFC.Parking*`, `MFC.Shipping*`), tránh xung đột biến toàn cục và hỗ trợ nạp trực tiếp trong Node.js (`require`) để chạy Unit Test.
* **Chuyển đổi mượt mà:** Dropdown `#tool-selector` bật/tắt trạng thái hiển thị của từng panel mà không tải lại Side Panel, bảo toàn toàn bộ event listener và trạng thái độc lập giữa các công cụ.
* **Design System Bee Tools:** Giao diện sáng (`#f9fafb`), thẻ trắng bo góc `12px`, gradient chủ đạo `linear-gradient(135deg, #3b82f6, #9333ea)` và toggle switch thuần CSS đồng bộ trên cả 4 công cụ.

---

## 4. Hướng dẫn cài đặt trên Chrome (Load unpacked)

1. Mở trình duyệt **Google Chrome** và truy cập địa chỉ:
   ```text
   chrome://extensions/
   ```
2. Bật chế độ **Developer mode** (Chế độ dành cho nhà phát triển) ở góc trên bên phải.
3. Nhấn nút **Load unpacked** (Tải tiện ích đã giải nén).
4. Chọn thư mục gốc **`Multi-Fee-Calculator`** (thư mục chứa file `manifest.json`).
5. Ghim biểu tượng **Multi Fee Calculator - Bee Tools** lên thanh công cụ Chrome và nhấn vào biểu tượng để mở **Chrome Side Panel**.

---

## 5. Hỗ trợ kiểm thử tự động với Playwright

Toàn bộ các thành phần tương tác (select, input, toggle, button, thông báo lỗi, hóa đơn, tổng tiền) đều được gắn thuộc tính `data-testid` phân tách theo namespace để tránh trùng lặp selector:

| Khu vực | Tiền tố / `data-testid` chính |
| :--- | :--- |
| **Điều hướng chung** | `tool-selector`, `tool-selector-icon`, `header-reset-btn` |
| **Module Thuê xe** | `module-rental`, `rental-vehicle-select`, `rental-days-input`, `rental-service-*`, `rental-discount-input`, `rental-apply-discount-btn`, `rental-calculate-btn`, `rental-reset-btn`, `rental-total-payment` |
| **Module Vé xem phim** | `module-cinema`, `cinema-seat-select`, `cinema-quantity-input`, `cinema-service-*`, `cinema-discount-input`, `cinema-apply-discount-btn`, `cinema-calculate-btn`, `cinema-reset-btn`, `cinema-total-payment` |
| **Module Gửi xe** | `module-parking`, `parking-vehicle-select`, `parking-checkin-date`, `parking-checkin-time`, `parking-checkout-date`, `parking-checkout-time`, `parking-service-*`, `parking-calculate-btn`, `parking-reset-btn`, `parking-total-payment` |
| **Module Vận chuyển** | `module-shipping`, `shipping-service-select`, `shipping-zone-select`, `shipping-weight-input`, `shipping-distance-input`, `shipping-service-*`, `shipping-calculate-btn`, `shipping-reset-btn`, `shipping-total-payment` |

### Danh sách bug có chủ đích phục vụ kiểm thử
Hệ thống cố ý duy trì các sai lệch nghiệp vụ từ 2 sản phẩm gốc (`rental`, `cinema`) và cài đặt thêm các lỗi có kiểm soát cho 2 module mới (`parking`, `shipping`) nhằm phục vụ kiểm thử phát hiện lỗi bằng Playwright. Chi tiết mã bug, điều kiện tái hiện và gợi ý test case được ghi đầy đủ trong file **`BUG_REGISTRY.md`** và đánh dấu trong mã nguồn bằng chú thích `// INTENTIONAL BUG - PLAYWRIGHT TEST`.