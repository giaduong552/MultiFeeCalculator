# TỔNG KẾT THỰC THI KIỂM THỬ (EXECUTION SUMMARY)

**Dự án:** Multi Fee Calculator — Bee Tools  
**Phạm vi:** Module `cinema` & Module `shipping`  
**Giao thức điều phối:** `APEX v3.0` | **Chế độ dự án:** `QA_TESTING_ONLY`  
**Thời điểm thực thi:** `2026-12-02` (Môi trường Windows, Node.js `v24.14.1`, Playwright `v1.65.1`)

---

## 1. Thống kê kết quả thực thi tổng quan

| Bộ kiểm thử (Test Suite) | Tệp kiểm thử | Tổng số TC | Thực thi | PASS | FAIL | PENDING / BLOCKED | Tỷ lệ PASS | Lỗi ứng dụng phát hiện |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Cinema — Black-Box** | `tests/cinema.blackbox.spec.js` | 20 | 20 | **16** | **4** | 0 | `80.0%` | `BUG-CINEMA-01`, `BUG-CINEMA-02`, `BUG-CINEMA-03` |
| **Cinema — White-Box** | `tests/cinema.whitebox.spec.js` | 20 | 20 | **16** | **4** | 0 | `80.0%` | `BUG-CINEMA-01`, `BUG-CINEMA-02`, `BUG-CINEMA-03` |
| **Shipping — Black-Box** | `tests/shipping.blackbox.spec.js` | 20 | 20 | **16** | **4** | 0 | `80.0%` | `BUG-SHIPPING-01`, `BUG-SHIPPING-02` |
| **Shipping — White-Box** | `tests/shipping.whitebox.spec.js` | 20 | 20 | **17** | **3** | 0 | `85.0%` | `BUG-SHIPPING-01`, `BUG-SHIPPING-02` |
| **TỔNG CỘNG** | **4 tệp `.spec.js`** | **80** | **80** | **65** | **15** | **0** | **81.25%** | **05 lỗi nghiệp vụ cố ý** |

- **Lệnh thực thi độc lập:**
  ```powershell
  npx playwright test -c qa-output/playwright.qa.config.js
  ```
- **Tổng thời gian chạy:** `~3.0 phút` (`workers: 1`, `retries: 0`, nạp thực tế Chrome Extension Manifest V3 cho toàn bộ 40 ca Black-Box UI).
- **Mã thoát (Exit Code):** `1` (đúng chuẩn do có 15 ca `FAIL` phát hiện lỗi nghiệp vụ ứng dụng; **0** lỗi hạ tầng hay timeout bất thường).

---

## 2. Danh sách 15 ca kiểm thử `FAIL` và truy vết lỗi

| STT | Test Case ID | Loại | Mã lỗi phát hiện | Tóm tắt kỳ vọng (Expected) vs Thực tế (Received) | Bằng chứng trực tiếp |
| :---: | :--- | :---: | :--- | :--- | :--- |
| 1 | `TC-CINEMA-BB-10` | BB UI | `BUG-CINEMA-01` | Đơn giá VIP kỳ vọng `"100.000đ/vé"` (`200.000đ`/2 vé), thực tế `"110.000đ/vé"` (`220.000đ`) | `qa-output/screenshots/TC-CINEMA-BB-10.png` |
| 2 | `TC-CINEMA-BB-12` | BB UI | `BUG-CINEMA-02` | Phụ thu IMAX 2 vé kỳ vọng `"80.000đ"` (tổng `240.000đ`), thực tế `"100.000đ"` (tổng `260.000đ`) | `qa-output/screenshots/TC-CINEMA-BB-12.png` |
| 3 | `TC-CINEMA-BB-15` | BB UI | `BUG-CINEMA-03` | Mã `CINE10` trên đơn `400.000đ` kỳ vọng `"-40.000đ"`, thực tế `"-20.000đ"` | `qa-output/screenshots/TC-CINEMA-BB-15.png` |
| 4 | `TC-CINEMA-BB-19` | BB UI | `BUG-CINEMA-01/02/03` | Tổ hợp VIP 3 vé + IMAX + Combo + HSSV + `CINE10`: gốc kỳ vọng `"300.000đ"` (tổng `"387.000đ"`), thực tế `"330.000đ"` (tổng `"459.800đ"`) | `qa-output/screenshots/TC-CINEMA-BB-19.png` |
| 5 | `TC-CINEMA-WB-13` | WB Unit | `BUG-CINEMA-03` | `validateDiscountCode("CINE10", 400000).amount` kỳ vọng `40000`, thực tế `20000` | `qa-output/raw/execution.log` |
| 6 | `TC-CINEMA-WB-15` | WB Unit | `BUG-CINEMA-01` | `calculateBaseTicketFee("seat_vip", 3)` kỳ vọng `300000`, thực tế `330000` | `qa-output/raw/execution.log` |
| 7 | `TC-CINEMA-WB-16` | WB Unit | `BUG-CINEMA-02` | `calculateImaxFee(true, 2)` kỳ vọng `80000`, thực tế `100000` | `qa-output/raw/execution.log` |
| 8 | `TC-CINEMA-WB-20` | WB Unit | `BUG-CINEMA-01/02` | `calculateBookingTotal` (VIP 2 vé + IMAX): `baseFee` kỳ vọng `200000`, thực tế `220000` (`imaxFee` thực tế `100000`) | `qa-output/raw/execution.log` |
| 9 | `TC-SHIPPING-BB-10` | BB UI | `BUG-SHIPPING-01` | Phụ phí khối lượng `2.1 kg` (vượt 1 kg) kỳ vọng `"5.000đ"` (tổng `"25.000đ"`), thực tế `"7.000đ"` (tổng `"27.000đ"`) | `qa-output/screenshots/TC-SHIPPING-BB-10.png` |
| 10 | `TC-SHIPPING-BB-11` | BB UI | `BUG-SHIPPING-01` | Phụ phí khối lượng `100 kg` (vượt 98 kg) kỳ vọng `"490.000đ"` (tổng `"510.000đ"`), thực tế `"686.000đ"` (tổng `"706.000đ"`) | `qa-output/screenshots/TC-SHIPPING-BB-11.png` |
| 11 | `TC-SHIPPING-BB-16` | BB UI | `BUG-SHIPPING-02` | Phí Thu hộ COD kỳ vọng `"15.000đ"` (tổng `"35.000đ"`), thực tế `"20.000đ"` (tổng `"40.000đ"`) | `qa-output/screenshots/TC-SHIPPING-BB-16.png` |
| 12 | `TC-SHIPPING-BB-19` | BB UI | `BUG-SHIPPING-01/02` | Tổ hợp Hỏa tốc + Liên tỉnh + `4.2 kg` + `12.5 km` + 3 dịch vụ: phụ phí KL kỳ vọng `"15.000đ"` (tổng `"156.000đ"`), thực tế `"21.000đ"` (tổng `"167.000đ"`) | `qa-output/screenshots/TC-SHIPPING-BB-19.png` |
| 13 | `TC-SHIPPING-WB-14` | WB Unit | `BUG-SHIPPING-01` | `calculateWeightFee(5)` kỳ vọng `15000`, thực tế `21000` | `qa-output/raw/execution.log` |
| 14 | `TC-SHIPPING-WB-17` | WB Unit | `BUG-SHIPPING-02` | `calculateCodFee(true)` kỳ vọng `15000`, thực tế `20000` | `qa-output/raw/execution.log` |
| 15 | `TC-SHIPPING-WB-20` | WB Unit | `BUG-SHIPPING-01/02` | `calculateShippingTotal` (`4.3 kg` + COD): `weightFee` kỳ vọng `15000`, thực tế `21000` (`codFee` thực tế `20000`) | `qa-output/raw/execution.log` |

---

## 3. Tổng hợp Độ phủ Hộp trắng & Giới hạn thực tế

- **Module `shipping` (`validation.js`, `calculator.js` — 12 hàm xuất khẩu):**
  - Độ phủ câu lệnh thân hàm: **100%** (`67/67` câu lệnh).
  - Độ phủ nhánh & vị từ nguyên tử: **100%** (kể cả nhánh tràn `Number.isFinite` tại dòng `72` và `113`).
  - Độ phủ đường cơ sở (Basis Paths): **49/49 (100%)**.
- **Module `cinema` (`validation.js`, `discount.js`, `calculator.js` — 9 hàm xuất khẩu):**
  - `validation.js` & `calculator.js`: **100%** câu lệnh, nhánh, vị từ nguyên tử và **26/26 (100%)** đường cơ sở.
  - `discount.js` (`validateDiscountCode`): phủ **10/10 đường cơ sở khả thi** (`20/21` câu lệnh = `95.24%`, `15/16` nhánh = `93.75%`); chỉ còn **2 đường bất khả thi** (`discount.js:80-86` fallback khi `type` khác `"fixed"`/`"percent"`, và nhánh `!discountRule.max` tại dòng `67`) do hằng số `DISCOUNTS` không chứa trường hợp này.
- **Giới hạn đã công bố trung thực:**
  - Hai tệp điều khiển DOM `cinema/cinema.js` và `shipping/shipping.js` đóng gói dưới `MFC.CinemaUI` / `MFC.ShippingUI` (không xuất `module.exports` cho Node.js), do đó không tính vào Unit Test `require()` mà đã được kiểm chứng trực tiếp qua 40 ca Black-Box UI trên trình duyệt Chromium Extension.
  - Phần vỏ UMD đầu/cuối tệp có nhánh tương thích kép Node.js / Browser (`require` vs `MFC.*`, `globalThis` vs `window`).

---

## 4. Danh mục Hồ sơ & Bằng chứng trong `qa-output/`

1. `qa-output/TEST_PLAN.md` — Kế hoạch và chiến lược kiểm thử.
2. `qa-output/TEST_CASES.tsv` — Bảng 80 ca kiểm thử chuẩn 10 cột tương thích trực tiếp Microsoft Excel.
3. `qa-output/BLACK_BOX_ANALYSIS.md` — Phân tích EP (Bảng 1a/1b), BVA (Bảng 2a/2b), Decision Table (Bảng 3a/3b).
4. `qa-output/WHITE_BOX_ANALYSIS.md` — Quy ước đếm điều kiện phức, Cyclomatic Complexity (Bảng 4a/4b), Basis Paths (Bảng 5a/5b), Coverage Matrix (Bảng 6a/6b), CFG (Bảng 7).
5. `qa-output/COVERAGE_MATRIX.tsv` — Ma trận độ phủ định dạng TSV.
6. `qa-output/BUG_REPORT.md` — Hồ sơ chi tiết 5 lỗi nghiệp vụ phát hiện được.
7. `qa-output/EXECUTION_SUMMARY.md` — Báo cáo tổng hợp kết quả thực thi này.
8. `qa-output/cfg/` — Sơ đồ CFG định dạng Mermaid (`CFG_DIAGRAMS.md`) và 4 tệp ảnh vector `.svg`.
9. Bằng chứng thực thi thô:
   - `qa-output/playwright-report/index.html` — Báo cáo HTML tương tác độc lập của Playwright.
   - `qa-output/raw/playwright-results.json` — Kết quả JSON thô từ Playwright.
   - `qa-output/raw/parsed-summary.json` — Dữ liệu tóm tắt trích xuất tự động từ JSON.
   - `qa-output/raw/v8-coverage-summary.json` — Số liệu V8 Coverage thực nghiệm.
   - `qa-output/raw/execution.log` — Nhật ký console đầy đủ của lần chạy 80 ca kiểm thử.
   - `qa-output/screenshots/` — 40 ảnh chụp toàn giao diện Side Panel (`TC-CINEMA-BB-01.png` .. `TC-SHIPPING-BB-20.png`).
   - `qa-output/test-results/` — Thư mục chứa `trace.zip`, `error-context.md` và ảnh chụp khi lỗi của 15 ca `FAIL`.

---

## 5. Xác nhận toàn vẹn mã nguồn & Báo cáo của đồng đội
- Toàn bộ 39 tệp được bảo vệ (`sidepanel/**`, `assets/**`, `background.js`, `manifest.json`, `BUG_REGISTRY.md`, `playwright.config.js`, `package.json`, `tests/extension.fixture.js`, `tests/rental.*.spec.js`, `tests/parking.*.spec.js`) giữ nguyên **100% mã băm SHA-256** so với trước khi thực hiện nhiệm vụ.
- Thư mục `playwright-report/` và `test-results/` gốc của đồng đội được bảo toàn nguyên trạng, không bị ghi đè.
