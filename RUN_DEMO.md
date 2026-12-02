# HƯỚNG DẪN CÀI ĐẶT & CHẠY TRÌNH CHIẾU TRỰC TIẾP (RUN DEMO)

Tài liệu này hướng dẫn từng bước từ đầu dành cho thành viên trong nhóm (kể cả khi **chưa từng sử dụng Playwright**) để cài đặt và chạy trình chiếu dự án **Multi Fee Calculator - Bee Tools** trên bất kỳ laptop Windows / macOS nào trước giảng viên.

> **Cơ chế bảo vệ báo cáo gốc:**  
> Toàn bộ các lệnh trình chiếu bên dưới đều sử dụng tệp cấu hình riêng `-c playwright.demo.config.js`. Mọi kết quả chạy thử, ảnh chụp và báo cáo mới đều được lưu tách biệt vào thư mục **`demo-results/`**, **không bao giờ ghi đè** lên báo cáo gốc của các thành viên (`playwright-report/`, `qa-output/`, `qa-output-v2/` và file Excel `MultiFeeCalculator_TestCase_FINAL.xlsx`).

---

## 1. Cài đặt Node.js (Nếu máy chưa có)

1. Mở **PowerShell** hoặc **Command Prompt (CMD)** và gõ thử:
   ```powershell
   node -v
   npm -v
   ```
2. Nếu hiện số phiên bản (khuyến nghị **Node.js từ `v18` trở lên**, ví dụ `v20.x` hoặc `v22.x` / `v24.x`) thì **bỏ qua bước này** và sang Mục 2.
3. Nếu báo lỗi `'node' is not recognized...`:
   - Truy cập trang chủ [https://nodejs.org](https://nodejs.org) và tải bản **LTS** (Long Term Support).
   - Chạy file cài đặt `.msi`, bấm **Next** liên tục đến **Finish** (giữ nguyên tùy chọn mặc định *Add to PATH*).
   - **Quan trọng:** Đóng hoàn toàn cửa sổ PowerShell/VS Code cũ rồi mở lại cửa sổ mới để máy nhận lệnh `node` và `npm`.

---

## 2. Giải nén và mở đúng thư mục dự án

1. Giải nén file **`MultiFeeCalculator_Submission.zip`** ra ổ đĩa (ví dụ `D:\MultiFeeCalculator_Submission`).
2. Mở đúng thư mục **`Multi-Fee-Calculator`** — là thư mục **chứa trực tiếp file `package.json` và `manifest.json`**.
   - **Cách nhanh nhất trên Windows:** Mở thư mục `Multi-Fee-Calculator` trong File Explorer $\rightarrow$ nhấp chuột vào thanh địa chỉ ở trên cùng $\rightarrow$ gõ `powershell` rồi nhấn **Enter**.
   - **Hoặc dùng lệnh `cd`:**
     ```powershell
     cd "đường_dẫn_tới_thư_mục\Multi-Fee-Calculator"
     ```
3. Kiểm tra chắc chắn đang đứng đúng thư mục bằng lệnh:
   ```powershell
   dir package.json, manifest.json
   ```
   *(Nếu màn hình liệt kê cả 2 file `package.json` và `manifest.json` là bạn đã đứng đúng vị trí.)*

---

## 3. Cài đặt thư viện dự án bằng `npm ci`

Chạy lệnh sau để cài đặt chính xác phiên bản `@playwright/test` theo khóa phiên bản trong `package-lock.json` (cần kết nối Internet):

```powershell
npm ci
```

- Thời gian cài khoảng `15 – 45 giây`. Sau khi chạy xong, thư mục `node_modules/` sẽ tự động được tạo ra.

---

## 4. Tải trình duyệt kiểm thử bằng `npx playwright install chromium`

Playwright sử dụng bản trình duyệt **Chromium** riêng để nạp tự động Chrome Extension Manifest V3. Chạy lệnh sau (chỉ cần chạy 1 lần duy nhất trên máy mới):

```powershell
npx playwright install chromium
```

- Đợi tiến trình tải đạt `100%`. Kiểm tra sẵn sàng bằng lệnh:
  ```powershell
  npx playwright --version
  ```

---

## 5. Chạy 80 Test Cases của 2 module Cinema và Shipping

- **Chạy ngầm nhanh (Headless — khoảng 2,5 đến 3 phút):**
  ```powershell
  npx playwright test -c playwright.demo.config.js cinema shipping
  ```
- **Chạy có bật cửa sổ trình duyệt trực quan trên màn hình (Headed — để giảng viên quan sát thao tác tự động):**
  - Trên **PowerShell**:
    ```powershell
    $env:HEADED="1"
    npx playwright test -c playwright.demo.config.js cinema shipping
    Remove-Item Env:\HEADED
    ```
  - Trên **CMD (`cmd.exe`)**:
    ```cmd
    set HEADED=1
    npx playwright test -c playwright.demo.config.js cinema shipping
    set HEADED=
    ```
- **Kết quả chuẩn xác nhận đúng thiết kế:** Tổng **80 test** $\rightarrow$ **`65 passed`**, **`15 failed`** (15 ca `failed` là do bắt đúng 5 lỗi nghiệp vụ cố ý trong mã nguồn — xem giải thích ở Mục 12).

---

## 6. Chạy riêng từng Module

| Module cần chạy | Lệnh thực thi (PowerShell / CMD) | Tổng số ca | Kết quả chuẩn |
| :--- | :--- | :---: | :--- |
| **Vé xem phim (`cinema`)** | `npx playwright test -c playwright.demo.config.js cinema` | 40 | **`32 passed`**, **`8 failed`** |
| **Vận chuyển (`shipping`)** | `npx playwright test -c playwright.demo.config.js shipping` | 40 | **`33 passed`**, **`7 failed`** |
| **Thuê xe (`rental`)** | `npx playwright test -c playwright.demo.config.js rental` | 40 | **`33 passed`**, **`7 failed`** |
| **Gửi xe (`parking`)** | `npx playwright test -c playwright.demo.config.js parking` | 40 | **`33 passed`**, **`7 failed`** |
| **Toàn bộ 4 module** | `npx playwright test -c playwright.demo.config.js` | 160 | **`131 passed`**, **`29 failed`** |

---

## 7. Chạy riêng Kiểm thử Hộp đen (Black-Box) và Hộp trắng (White-Box)

- **Chạy 40 ca Black-Box (Kiểm thử giao diện Cinema & Shipping):**
  ```powershell
  npx playwright test -c playwright.demo.config.js cinema.blackbox shipping.blackbox
  ```
  *(Kết quả: `32 passed`, `8 failed`.)*

- **Chạy 40 ca White-Box (Unit Test hàm JS của Cinema & Shipping — chạy cực nhanh chỉ ~2 giây):**
  ```powershell
  npx playwright test -c playwright.demo.config.js cinema.whitebox shipping.whitebox
  ```
  *(Kết quả: `33 passed`, `7 failed`.)*

- *(Nếu muốn lọc theo nhãn `BB` hoặc `WB` trên cả 4 module: dùng `--grep "BB"` hoặc `--grep "WB"`).*

---

## 8. Chạy 1 Test Case ID ngẫu nhiên do Giảng viên chọn

Khi giảng viên chỉ định bất kỳ mã Test Case nào trong bảng Excel (ví dụ `TC-CINEMA-BB-17`, `TC-CINEMA-BB-10`, `TC-SHIPPING-BB-16`, `TC-SHIPPING-WB-06`, hoặc cả `TC-RENTAL-BB-09`, `TC-PARKING-BB-11`), chỉ cần thay mã đó vào sau `--grep`:

- **Chạy kèm mở trình duyệt trực quan trên màn hình (PowerShell):**
  ```powershell
  $env:HEADED="1"
  npx playwright test -c playwright.demo.config.js --grep "TC-CINEMA-BB-17"
  Remove-Item Env:\HEADED
  ```
- **Chạy nhiều mã cùng lúc (ngăn cách bằng dấu `|`):**
  ```powershell
  npx playwright test -c playwright.demo.config.js --grep "TC-CINEMA-BB-10|TC-SHIPPING-BB-16"
  ```

---

## 9. Mở Báo cáo Giao diện Web (Playwright HTML Report)

1. **Mở báo cáo của lần chạy Demo vừa thực hiện (nằm trong `demo-results/`):**
   ```powershell
   npx playwright show-report demo-results/playwright-report
   ```
2. **Mở báo cáo gốc đã lưu sẵn (không cần chạy lại từ đầu):**
   - Báo cáo gốc 80 ca **Cinema & Shipping**:
     ```powershell
     npx playwright show-report qa-output/playwright-report
     ```
   - Báo cáo gốc 80 ca **Rental & Parking**:
     ```powershell
     npx playwright show-report playwright-report
     ```
3. Trình duyệt sẽ tự mở địa chỉ `http://localhost:9323`. Khi xem xong, quay lại cửa sổ dòng lệnh và nhấn **`Ctrl + C`** để tắt máy chủ báo cáo.

---

## 10. Cách xử lý nhanh khi gặp lỗi Sai thư mục hoặc Thiếu thư viện

1. **Lỗi `npm error enoent Could not read package.json` hoặc `No tests found`:**
   - **Nguyên nhân:** Đang đứng nhầm ở thư mục cha bên ngoài (ví dụ `MultiFeeCalculator_Submission`) thay vì thư mục con `Multi-Fee-Calculator`.
   - **Cách sửa:** Gõ `cd Multi-Fee-Calculator`, kiểm tra bằng `dir package.json` rồi chạy lại lệnh.

2. **Lỗi `Cannot find module '@playwright/test'` hoặc `'playwright' is not recognized`:**
   - **Nguyên nhân:** Chưa chạy cài đặt thư viện (`node_modules` chưa có).
   - **Cách sửa:** Chạy `npm ci` (hoặc `npm install` nếu mạng chập chờn).

3. **Lỗi `Executable doesn't exist at ... chrome-win\chrome.exe`:**
   - **Nguyên nhân:** Đã chạy `npm ci` nhưng chưa tải nhân trình duyệt Chromium cho Playwright.
   - **Cách sửa:** Chạy `npx playwright install chromium`.

4. **Lỗi PowerShell chặn chạy script (`running scripts is disabled on this system` khi gọi `npx`):**
   - **Cách sửa:** Chạy lệnh tạm thời cho phiên hiện tại (không cần quyền Admin):
     ```powershell
     Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
     ```
     Hoặc chuyển sang cửa sổ **Command Prompt (`cmd.exe`)** để gõ lệnh `npx ...`.

5. **Lỗi `Port 9323 is in use` khi mở `show-report`:**
   - **Cách sửa:** Đổi sang cổng khác bằng `--port 9324`:
     ```powershell
     npx playwright show-report demo-results/playwright-report --port 9324
     ```

---

## 11. Hướng dẫn cài thủ công Chrome Extension bằng `Load unpacked`

Nếu giảng viên yêu cầu mở trực tiếp tiện ích trên trình duyệt Google Chrome thông thường để bấm thử bằng tay:

1. Mở trình duyệt **Google Chrome**, nhập lên thanh địa chỉ:
   ```text
   chrome://extensions/
   ```
2. Bật công tắc **Developer mode** (*Chế độ dành cho nhà phát triển*) ở góc trên bên phải.
3. Nhấn nút **Load unpacked** (*Tải tiện ích đã giải nén*) ở góc trên bên trái.
4. Trỏ tới đúng thư mục **`Multi-Fee-Calculator`** (thư mục có chứa trực tiếp tệp `manifest.json`) rồi nhấn **Select Folder**.
5. Nhấn biểu tượng mảnh ghép **Extensions** trên thanh công cụ Chrome $\rightarrow$ bấm biểu tượng ghim (**Pin**) cạnh **Multi Fee Calculator - Bee Tools** $\rightarrow$ nhấp vào icon tiện ích để mở **Side Panel** gồm đủ 4 công cụ (*Thuê xe, Vé xem phim, Gửi xe, Vận chuyển*).

---

## 12. Phân biệt Lỗi Nghiệp vụ Cố ý (Intentional Bugs) với Lỗi Môi trường

Khi chạy bộ test, màn hình Terminal hiển thị một số ca màu đỏ (`failed`) và mã thoát `Exit code = 1`. Cần giải thích rõ với giảng viên sự khác biệt giữa **2 loại lỗi**:

### A. Lỗi nghiệp vụ của ứng dụng (Kết quả ĐÚNG mong đợi kiểm thử — KHÔNG PHẢI lỗi cài đặt)
- **Dấu hiệu nhận biết:** Trình duyệt vẫn mở bình thường, hàm vẫn chạy xong và báo lỗi so sánh giá trị `Error: expect(received).toHaveText(expected)` hoặc `expect(received).toBe(expected)` với chênh lệch số tiền cụ thể, tiêu đề test có gắn nhãn `[BUG-...]`.
- **Nguyên nhân:** Dự án chủ đích cài sẵn **10 lỗi nghiệp vụ** trong mã nguồn (đánh dấu bằng `// INTENTIONAL BUG - PLAYWRIGHT TEST`, tài liệu hóa tại `BUG_REGISTRY.md`) để chứng minh bộ kiểm thử phát hiện được lỗi:
  - **Cinema (3 bug $\rightarrow$ 8 ca Fail):**
    - `BUG-CINEMA-01` (`cinema/constants.js:9`): Ghế VIP tính `110.000đ/vé` thay vì `100.000đ/vé`.
    - `BUG-CINEMA-02` (`cinema/constants.js:12`): Phụ thu 3D/IMAX tính `50.000đ/vé` thay vì `40.000đ/vé`.
    - `BUG-CINEMA-03` (`cinema/constants.js:31`): Mã `CINE10` chỉ giảm `5%` thay vì `10%`.
  - **Shipping (2 bug $\rightarrow$ 7 ca Fail):**
    - `BUG-SHIPPING-01` (`shipping/constants.js:45`): Phụ phí quá cân tính `7.000đ/kg` thay vì `5.000đ/kg`.
    - `BUG-SHIPPING-02` (`shipping/constants.js:53`): Phí thu hộ COD tính `20.000đ/đơn` thay vì `15.000đ/đơn`.
  - **Rental & Parking của đồng đội (5 bug $\rightarrow$ 14 ca Fail):** `BUG-RENTAL-01..03` và `BUG-PARKING-01..02`.

### B. Lỗi môi trường / hạ tầng (Cần khắc phục theo Mục 10)
- **Dấu hiệu nhận biết:** Bộ test dừng ngay từ đầu (0 ca chạy được hoặc toàn bộ ca giao diện đều đổ hàng loạt) kèm thông báo như:
  - `Executable doesn't exist...` (chưa tải Chromium $\rightarrow$ chạy `npx playwright install chromium`).
  - `Cannot find module...` (chưa chạy `npm ci` hoặc đứng sai thư mục).
  - `Test timeout of 30000ms exceeded` ở bước mở `sidePanelPage` (máy quá tải hoặc trình diệt virus giữ tiến trình Chromium $\rightarrow$ đóng bớt ứng dụng nặng rồi chạy lại).
