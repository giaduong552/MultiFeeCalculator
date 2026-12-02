# HƯỚNG DẪN CHẠY DEMO TRỰC TIẾP KHI VẤN ĐÁP (DEMO GUIDE)

**Dự án:** Multi Fee Calculator (Bee Tools) — Chrome Extension Manifest V3  
**Phạm vi phụ trách:** Module Vé xem phim (`cinema`) & Module Vận chuyển (`shipping`) — **80 Test Cases**  
**Mục đích:** Hướng dẫn từng bước để chạy kiểm thử trực tiếp trước giảng viên, đảm bảo số liệu chạy thực tế khớp 100% với bảng Excel (`TEST_CASES.tsv` & `FINAL_VERIFICATION.tsv`).

---

## 1. Yêu cầu môi trường (Prerequisites)

1. **Hệ điều hành:** Windows 10/11 (PowerShell) hoặc macOS/Linux.
2. **Node.js & npm:** Khuyến nghị Node.js `>= 18` (đã kiểm chứng trên `Node.js v24.14.1`).
   ```powershell
   node -v
   npm -v
   ```
3. **Thư mục làm việc đúng:** Mở Terminal/PowerShell tại thư mục chứa tệp `package.json` và `manifest.json`:
   ```powershell
   cd "<đường-dẫn-sau-khi-giải-nén>\Multi-Fee-Calculator"
   ```
4. **Thư viện & Trình duyệt Playwright:**
   - Nếu máy đã có sẵn `node_modules` và trình duyệt Chromium của Playwright, kiểm tra nhanh bằng:
     ```powershell
     npx playwright --version
     ```
   - Nếu chuyển sang máy mới chưa cài phụ thuộc:
     ```powershell
     npm install
     npx playwright install chromium
     ```

> **Lưu ý quan trọng khi Demo:** Cấu hình `qa-output-v2/runs/playwright.run2.config.js` đã được thiết lập sẵn `workers: 1`, `retries: 0` và chỉ lọc đúng 4 tệp kiểm thử của `cinema` và `shipping` (không chạy lẫn sang 80 test `rental`/`parking` của bạn cùng nhóm và không ghi đè thư mục `playwright-report/` gốc).

---

## 2. Các lệnh chạy Kiểm thử theo từng yêu cầu của Giảng viên

### 2.1. Chạy toàn bộ 80 Test Cases (Cinema + Shipping)
```powershell
npx playwright test -c qa-output-v2/runs/playwright.run2.config.js
```
- **Thời gian dự kiến:** Khoảng `2.5 – 3.0 phút` (40 ca Unit Test chạy dưới 1 giây; 40 ca giao diện mở Chrome Extension thật).
- **Kết quả hiển thị:** `65 passed`, `15 failed` (`Exit code = 1` do có 15 ca phát hiện đúng 5 lỗi nghiệp vụ cài sẵn).

> **Mẹo bật cửa sổ trình duyệt trực quan khi Demo (`HEADED=1`):**  
> File `tests/extension.fixture.js` hỗ trợ biến môi trường `HEADED=1`. Nếu giảng viên muốn nhìn thấy cửa sổ Chrome mở Side Panel và tự động bấm nút trực tiếp trên màn hình:
> ```powershell
> $env:HEADED="1"
> npx playwright test -c qa-output-v2/runs/playwright.run2.config.js tests/cinema.blackbox.spec.js
> Remove-Item Env:\HEADED
> ```

---

### 2.2. Chỉ chạy riêng Module Vé xem phim (`cinema` — 40 Test Cases)
```powershell
npx playwright test -c qa-output-v2/runs/playwright.run2.config.js tests/cinema.blackbox.spec.js tests/cinema.whitebox.spec.js
```
- **Kết quả kỳ vọng:** `40` ca chạy $\rightarrow$ **`32 passed`**, **`8 failed`** (phát hiện `BUG-CINEMA-01`, `BUG-CINEMA-02`, `BUG-CINEMA-03`).

---

### 2.3. Chỉ chạy riêng Module Vận chuyển (`shipping` — 40 Test Cases)
```powershell
npx playwright test -c qa-output-v2/runs/playwright.run2.config.js tests/shipping.blackbox.spec.js tests/shipping.whitebox.spec.js
```
- **Kết quả kỳ vọng:** `40` ca chạy $\rightarrow$ **`33 passed`**, **`7 failed`** (phát hiện `BUG-SHIPPING-01`, `BUG-SHIPPING-02`).

---

### 2.4. Chỉ chạy nhóm Kiểm thử Hộp đen (Black-Box UI — 40 Test Cases)
```powershell
npx playwright test -c qa-output-v2/runs/playwright.run2.config.js --grep "BB"
```
*(Hoặc chỉ định tệp: `npx playwright test -c qa-output-v2/runs/playwright.run2.config.js tests/cinema.blackbox.spec.js tests/shipping.blackbox.spec.js`)*
- **Kết quả kỳ vọng:** `40` ca chạy $\rightarrow$ **`32 passed`**, **`8 failed`**.

---

### 2.5. Chỉ chạy nhóm Kiểm thử Hộp trắng (White-Box Unit — 40 Test Cases, chạy siêu nhanh ~2 giây)
```powershell
npx playwright test -c qa-output-v2/runs/playwright.run2.config.js --grep "WB"
```
*(Hoặc chỉ định tệp: `npx playwright test -c qa-output-v2/runs/playwright.run2.config.js tests/cinema.whitebox.spec.js tests/shipping.whitebox.spec.js`)*
- **Kết quả kỳ vọng:** `40` ca chạy trong `~2 giây` $\rightarrow$ **`33 passed`**, **`7 failed`**.

---

### 2.6. Chạy bất kỳ 1 Test Case ID cụ thể theo yêu cầu bất chợt của Giảng viên
Dùng cờ `--grep "<Mã_Test_Case>"` (bật thêm `$env:HEADED="1"` nếu muốn chiếu giao diện):

- **Ví dụ chạy 1 ca PASS trên giao diện (`TC-CINEMA-BB-17` — kiểm tra mã `FIXED50`):**
  ```powershell
  $env:HEADED="1"
  npx playwright test -c qa-output-v2/runs/playwright.run2.config.js --grep "TC-CINEMA-BB-17"
  Remove-Item Env:\HEADED
  ```
  *(Kết quả: `1 passed`, `Exit code = 0`.)*

- **Ví dụ chạy 1 ca FAIL bắt lỗi trên giao diện (`TC-SHIPPING-BB-10` — bắt lỗi `BUG-SHIPPING-01`):**
  ```powershell
  $env:HEADED="1"
  npx playwright test -c qa-output-v2/runs/playwright.run2.config.js --grep "TC-SHIPPING-BB-10"
  Remove-Item Env:\HEADED
  ```
  *(Kết quả: `1 failed`, báo rõ `Expected: "5.000đ"` vs `Received: "7.000đ"`.)*

- **Ví dụ chạy 1 ca Unit Test Hộp trắng (`TC-SHIPPING-WB-06`):**
  ```powershell
  npx playwright test -c qa-output-v2/runs/playwright.run2.config.js --grep "TC-SHIPPING-WB-06"
  ```

---

## 3. Cách mở Báo cáo Giao diện HTML của Playwright

Sau khi chạy xong (hoặc mở sẵn kết quả đã lưu), chạy lệnh sau để mở báo cáo web trực quan trên trình duyệt:

```powershell
npx playwright show-report qa-output-v2/runs/run-2/playwright-report
```
*(Hoặc xem báo cáo của lần chạy 1 tại: `npx playwright show-report qa-output/playwright-report`)*

Trong giao diện HTML Report, có thể bấm vào từng Test Case để xem:
- Các bước Playwright đã thao tác (`Before Hooks`, `selectOption`, `fill`, `click`, `expect`).
- Ảnh chụp toàn màn hình Side Panel đính kèm (`ui-evidence`) ở mọi ca Black-Box.
- File `trace.zip` trực quan từng khung hình đối với 15 ca `FAIL`.

---

## 4. Hướng dẫn Tái hiện 5 Lỗi Nghiệp vụ của Ứng dụng (Live Bug Reproduction)

Khi giảng viên hỏi *"Vì sao có 15 test bị FAIL?"*, sinh viên giải thích: **Ứng dụng có 5 lỗi logic nghiệp vụ cài sẵn trong các tệp `constants.js`, và bộ test giữ nguyên kỳ vọng đúng của đề bài để bắt lỗi**:

| Mã lỗi | Lệnh chạy tái hiện nhanh bằng Playwright | Thao tác tay trên giao diện Side Panel | Kỳ vọng đúng (UI) | Thực tế sai (Code) | Vị trí dòng lỗi trong Code |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`BUG-CINEMA-01`** | `npx playwright test -c qa-output-v2/runs/playwright.run2.config.js --grep "TC-CINEMA-BB-10\|TC-CINEMA-WB-15"` | Mở `Vé xem phim` $\rightarrow$ Chọn `Ghế VIP (100.000đ/vé)` $\rightarrow$ Nhập `2` vé $\rightarrow$ Bấm `TÍNH TIỀN VÉ` | Đơn giá `100.000đ/vé`, Tổng `200.000đ` | Đơn giá `110.000đ/vé`, Tổng `220.000đ` | `sidepanel/modules/cinema/constants.js` — **dòng 9** (`seat_vip: 110000`) |
| **`BUG-CINEMA-02`** | `npx playwright test -c qa-output-v2/runs/playwright.run2.config.js --grep "TC-CINEMA-BB-12\|TC-CINEMA-WB-16"` | Mở `Vé xem phim` $\rightarrow$ Chọn `Ghế tiêu chuẩn`, `2` vé $\rightarrow$ Bật `Suất chiếu 3D / IMAX (40.000đ/vé)` $\rightarrow$ Bấm `TÍNH TIỀN VÉ` | Phụ thu IMAX `80.000đ`, Tổng `240.000đ` | Phụ thu IMAX `100.000đ`, Tổng `260.000đ` | `sidepanel/modules/cinema/constants.js` — **dòng 12** (`fee_imax: 50000`) |
| **`BUG-CINEMA-03`** | `npx playwright test -c qa-output-v2/runs/playwright.run2.config.js --grep "TC-CINEMA-BB-15\|TC-CINEMA-WB-13"` | Mở `Vé xem phim` $\rightarrow$ Chọn `Ghế tiêu chuẩn`, `5` vé (`400.000đ`) $\rightarrow$ Nhập mã `CINE10`, bấm `ÁP DỤNG` $\rightarrow$ `TÍNH TIỀN VÉ` | Giảm 10% = `-40.000đ`, Tổng `360.000đ` | Giảm 5% = `-20.000đ`, Tổng `380.000đ` | `sidepanel/modules/cinema/constants.js` — **dòng 31** (`value: 0.05`) |
| **`BUG-SHIPPING-01`** | `npx playwright test -c qa-output-v2/runs/playwright.run2.config.js --grep "TC-SHIPPING-BB-10\|TC-SHIPPING-WB-14"` | Mở `Vận chuyển` $\rightarrow$ Chọn `Tiêu chuẩn`, `Nội thành` $\rightarrow$ Nhập khối lượng `2.1` kg $\rightarrow$ Bấm `TÍNH PHÍ VẬN CHUYỂN` | Phụ phí KL `5.000đ`, Tổng `25.000đ` | Phụ phí KL `7.000đ`, Tổng `27.000đ` | `sidepanel/modules/shipping/constants.js` — **dòng 45** (`EXTRA_WEIGHT_PER_KG: 7000`) |
| **`BUG-SHIPPING-02`** | `npx playwright test -c qa-output-v2/runs/playwright.run2.config.js --grep "TC-SHIPPING-BB-16\|TC-SHIPPING-WB-17"` | Mở `Vận chuyển` $\rightarrow$ Chọn `Tiêu chuẩn`, `Nội thành`, `1` kg $\rightarrow$ Bật `Thu hộ COD (15.000đ/đơn)` $\rightarrow$ Bấm `TÍNH PHÍ VẬN CHUYỂN` | Phí COD `15.000đ`, Tổng `35.000đ` | Phí COD `20.000đ`, Tổng `40.000đ` | `sidepanel/modules/shipping/constants.js` — **dòng 53** (`COD_FLAT: 20000`) |

*(Ngoài ra các ca kết hợp `TC-CINEMA-BB-19`, `TC-CINEMA-WB-20`, `TC-SHIPPING-BB-19`, `TC-SHIPPING-WB-20` và ca biên 100 kg `TC-SHIPPING-BB-11` cũng bắt đúng các lỗi trên, tổng cộng đúng **15 ca FAIL**.)*

---

## 5. Bảng tổng hợp Kết quả kỳ vọng khi Demo

| Lệnh chạy | Tổng số Test | PASS | FAIL | Exit Code |
| :--- | :---: | :---: | :---: | :---: |
| Toàn bộ Cinema + Shipping (`80` ca) | 80 | **65** | **15** | `1` |
| Riêng Module Cinema (`40` ca) | 40 | **32** | **8** | `1` |
| Riêng Module Shipping (`40` ca) | 40 | **33** | **7** | `1` |
| Riêng Hộp đen Black-Box (`40` ca) | 40 | **32** | **8** | `1` |
| Riêng Hộp trắng White-Box (`40` ca) | 40 | **33** | **7** | `1` |
| Chạy lẻ 1 ca không dính bug (VD: `TC-CINEMA-BB-08`) | 1 | **1** | **0** | `0` |

---

## 6. Xử lý sự cố thường gặp khi Demo (Troubleshooting)

1. **Lỗi `Cannot find package '@playwright/test'` hoặc `No tests found`:**
   - **Nguyên nhân:** Đang đứng ở thư mục cha bên ngoài `<thư-mục-chứa-dự-án>` thay vì thư mục con chứa `package.json`.
   - **Cách khắc phục:** Chạy `cd "<đường-dẫn-sau-khi-giải-nén>\Multi-Fee-Calculator"` rồi chạy lại lệnh.
2. **Lỗi `Executable doesn't exist at ... chromium`:**
   - **Nguyên nhân:** Máy demo chưa tải trình duyệt Chromium của Playwright.
   - **Cách khắc phục:** Chạy `npx playwright install chromium`.
3. **Chạy `npm test` thấy xuất hiện 160 tests (có cả `rental` và `parking`):**
   - **Nguyên nhân:** Lệnh `npm test` mặc định dùng `playwright.config.js` gốc nên quét toàn bộ thư mục `tests/` gồm cả bài của bạn cùng nhóm.
   - **Cách khắc phục:** Luôn thêm `-c qa-output-v2/runs/playwright.run2.config.js` để chỉ chạy đúng 80 test của `cinema` và `shipping`.
4. **Lệnh `show-report` báo trùng cổng `Port 9323 is in use`:**
   - **Cách khắc phục:** Đổi sang cổng khác bằng lệnh:
     ```powershell
     npx playwright show-report qa-output-v2/runs/run-2/playwright-report --port 9324
     ```
5. **Chạy trên Command Prompt (`cmd.exe`) thay vì PowerShell:**
   - Thay `$env:HEADED="1"` bằng `set HEADED=1` trước khi gọi `npx playwright test ...`.
