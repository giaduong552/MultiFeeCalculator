# KẾ HOẠCH KIỂM THỬ PHẦN MỀM (TEST PLAN)

## 1. Thông tin chung
- **Dự án:** Multi Fee Calculator — Bee Tools (Chrome Extension Manifest V3, Side Panel)
- **Chế độ dự án:** `QA_TESTING_ONLY` (Chỉ kiểm thử & ghi nhận lỗi thực tế, tuyệt đối không chỉnh sửa mã nguồn ứng dụng)
- **Phạm vi phụ trách:**
  - **Trong phạm vi (In-Scope):**
    1. Module `cinema` — Tính tiền vé xem phim (`sidepanel/modules/cinema/`)
    2. Module `shipping` — Tính phí vận chuyển (`sidepanel/modules/shipping/`)
  - **Ngoài phạm vi (Out-of-Scope / Bảo vệ nguyên trạng):**
    - Module `rental` và `parking` (phần việc và báo cáo của đồng đội trong `playwright-report/`, `test-results/`, `tests/rental.*.spec.js`, `tests/parking.*.spec.js`).
    - Toàn bộ mã nguồn sản phẩm (`sidepanel/`, `assets/`, `background.js`, `manifest.json`, `BUG_REGISTRY.md`).

---

## 2. Mục tiêu kiểm thử
1. Thiết kế, hiện thực hóa và thực thi tự động **80 ca kiểm thử độc lập, không trùng lặp** bằng Playwright:
   - `cinema` Black-Box: **20 ca** (`TC-CINEMA-BB-01` .. `TC-CINEMA-BB-20`)
   - `cinema` White-Box: **20 ca** (`TC-CINEMA-WB-01` .. `TC-CINEMA-WB-20`)
   - `shipping` Black-Box: **20 ca** (`TC-SHIPPING-BB-01` .. `TC-SHIPPING-BB-20`)
   - `shipping` White-Box: **20 ca** (`TC-SHIPPING-WB-01` .. `TC-SHIPPING-WB-20`)
2. Đánh giá độc lập sự tuân thủ đặc tả nghiệp vụ trên giao diện và tài liệu (đơn giá, điều kiện biên, quy tắc làm tròn, ràng buộc chéo, mã giảm giá, hành vi đặt lại).
3. Phát hiện chính xác các lỗi logic nghiệp vụ có chủ đích (`BUG-CINEMA-01`, `BUG-CINEMA-02`, `BUG-CINEMA-03`, `BUG-SHIPPING-01`, `BUG-SHIPPING-02`) mà không làm yếu câu lệnh `expect()`.
4. Xây dựng bộ hồ sơ kiểm thử truy vết hoàn chỉnh phục vụ báo cáo môn Kiểm thử phần mềm (Excel-compatible TSV, phân tích EP/BVA/Decision Table, CFG/Cyclomatic Complexity/Basis Paths, Bug Report, ảnh chụp giao diện và trace thực tế).

---

## 3. Chiến lược & Kỹ thuật kiểm thử

### 3.1. Kiểm thử Hộp đen (Black-Box UI Testing — 40 ca)
- **Hạ tầng:** Tái sử dụng `tests/extension.fixture.js` nạp trực tiếp unpacked Chrome Extension Manifest V3 vào `chromium.launchPersistentContext` ở kích thước khung nhìn `420 × 850`, mở `chrome-extension://<extensionId>/sidepanel/sidepanel.html`.
- **Kỹ thuật thiết kế:**
  - **Equivalence Partitioning (EP):** Phân hoạch lớp hợp lệ / không hợp lệ cho loại ghế, số lượng vé, mã giảm giá (`cinema`), gói dịch vụ, khu vực, khối lượng, khoảng cách tùy chọn (`shipping`).
  - **Boundary Value Analysis (BVA):** Kiểm tra sát biên cho số vé $[1, 10]$ (`0, 1, 2, 10, 11`), đơn tối thiểu `FIXED50` (`< 200.000đ` và `>= 200.000đ`), trần `CINE20` (`200.000đ`), khối lượng $[0.1, 100]\text{ kg}$ và ngưỡng miễn phí `2 kg` (`0, 0.1, 2, 2.1, 100, 100.1`), khoảng cách $[0, 2000]\text{ km}$ và ngưỡng miễn phí `10 km` (`-1, 0, 10, 10.2, 2000, 2000.5`).
  - **Decision Table Testing:** Kiểm thử tổ hợp đa dịch vụ, ưu đãi HSSV U22 kết hợp voucher, ràng buộc khóa HSSV khi chọn `seat_sweetbox`, và tổ hợp dịch vụ vận chuyển + khu vực + phụ phí + dịch vụ cộng thêm.
  - **UI State & Reset Behavior:** Kiểm tra trạng thái mặc định, tự động ẩn hóa đơn cũ khi thay đổi input/toggle, nút `ĐẶT LẠI` từng module và nút `header-reset-btn` trên thanh tiêu đề.
- **Thu thập bằng chứng:** Tự động chụp ảnh toàn trang Side Panel (`fullPage: true`) cho cả 40 ca Black-Box lưu tại `qa-output/screenshots/TC-*-BB-*.png`, kèm trace Playwright khi phát hiện lỗi.

### 3.2. Kiểm thử Hộp trắng (White-Box Unit Testing — 40 ca)
- **Hạ tầng:** Chạy trực tiếp trên `@playwright/test` kết hợp `require()` nạp các module UMD/CommonJS (`constants.js`, `validation.js`, `discount.js`, `calculator.js`).
- **Kỹ thuật thiết kế:**
  - **Statement & Branch Testing:** Đạt 100% độ phủ câu lệnh và nhánh khả thi trên toàn bộ 21 hàm xuất khẩu của 2 module.
  - **Compound Condition Testing:** Tách riêng từng toán hạng của các biểu thức logic ngắn mạch (`||`, `&&`).
  - **Basis Path Testing:** Xây dựng CFG mở rộng, tính $V(G) = E - N + 2 = P + 1$ và ánh xạ test case cho toàn bộ đường cơ sở khả thi (36/36 đường khả thi của `cinema` trên tổng $V(G)=38$; 49/49 đường khả thi của `shipping` trên tổng $V(G)=49$).

---

## 4. Môi trường kiểm thử
- **Hệ điều hành:** Windows (win32)
- **Runtime:** Node.js `v24.14.1`
- **Framework kiểm thử:** `@playwright/test` (`v1.65.1`), trình duyệt Chromium hỗ trợ Manifest V3 Service Worker & Side Panel
- **Cấu hình chạy cô lập:** `qa-output/playwright.qa.config.js` (`workers: 1`, `retries: 0`, xuất HTML/JSON/artifacts độc lập vào `qa-output/` để không ghi đè dữ liệu của đồng đội).

---

## 5. Tiêu chí Bắt đầu / Kết thúc & Xử lý lỗi
- **Tiêu chí bắt đầu (Entry Criteria):** Mã nguồn gốc nguyên vẹn, fixture tiện ích khởi chạy thành công Service Worker và hiển thị `tool-selector`.
- **Quy tắc xử lý lỗi (Defect Handling):**
  - Mọi kỳ vọng (`Expected Result`) được tính độc lập từ yêu cầu nghiệp vụ.
  - Khi phát hiện lỗi ứng dụng, giữ nguyên `expect()` đúng nghiệp vụ để test trả về trạng thái `FAIL`, thu thập ảnh chụp màn hình + log + trace, định vị chính xác file và dòng mã gây lỗi, và lập báo cáo tại `qa-output/BUG_REPORT.md`.
- **Tiêu chí hoàn thành (Exit Criteria):**
  - 80/80 test cases được thực thi thực tế, phân loại rõ `PASS` / `FAIL` / `PENDING`.
  - Xuất đầy đủ 9 hạng mục tài liệu trong `qa-output/`, `TEST_CASES.tsv` đúng 80 bản ghi × 10 cột chuẩn Excel.
  - Kiểm chứng SHA-256 xác nhận 100% tệp nguồn gốc không bị thay đổi.
