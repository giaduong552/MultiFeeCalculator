# BÁO CÁO ĐỐI CHIẾU & KIỂM TOÁN HỒ SƠ KIỂM THỬ (AUDIT REPORT)

**Dự án:** Multi Fee Calculator (Bee Tools)  
**Phạm vi:** Module `cinema` và Module `shipping`  
**Mục đích:** Đối chiếu bộ báo cáo cũ (`qa-output/`) với mã nguồn thực tế và kết quả chạy Playwright đã lưu, đồng thời giải thích rõ các điều chỉnh học thuật trong bộ báo cáo rút gọn mới (`qa-output-v2/`).

---

## 1. Xác minh tính xác thực của Kết quả Thực thi (Execution Evidence Audit)

Đã kiểm tra trực tiếp tệp kết quả thô `qa-output/raw/playwright-results.json` và `qa-output/raw/execution.log`:

- **Tổng số testcase đã thực thi:** **80 / 80** ca (không tạo thêm, không xóa bớt, không chạy ngụy tạo).
  - `tests/cinema.blackbox.spec.js`: **20 ca** (`16 PASS`, `4 FAIL`).
  - `tests/cinema.whitebox.spec.js`: **20 ca** (`16 PASS`, `4 FAIL`).
  - `tests/shipping.blackbox.spec.js`: **20 ca** (`16 PASS`, `4 FAIL`).
  - `tests/shipping.whitebox.spec.js`: **20 ca** (`17 PASS`, `3 FAIL`).
- **Tổng kết trạng thái:** **65 PASS — 15 FAIL — 0 PENDING/ERROR**.
- **Xác minh 15 ca `FAIL`:** Cả 15 ca `FAIL` đều do phát hiện đúng 5 lỗi nghiệp vụ cài sẵn trong `constants.js` (`BUG-CINEMA-01`, `BUG-CINEMA-02`, `BUG-CINEMA-03`, `BUG-SHIPPING-01`, `BUG-SHIPPING-02`), hoàn toàn không có lỗi cú pháp hay lỗi hạ tầng kiểm thử.
- **Bảo toàn dữ liệu:** Thư mục gốc `qa-output/`, 4 tệp test `.spec.js`, mã nguồn ứng dụng và báo cáo của đồng đội (`rental`, `parking`) được giữ nguyên 100%.

---

## 2. Giải thích sự thay đổi Độ phức tạp Cyclomatic ($CC$) giữa `qa-output` (v1) và `qa-output-v2` (v2)

### Nguyên nhân khác biệt
- **Ở bản cũ (`qa-output/`):** Áp dụng quy ước *tách điều kiện đơn ngắn mạch (Atomic-Predicate CFG)* của các trình phân tích tĩnh (như ESLint). Mỗi toán tử `&&` hoặc `||` nằm bên trong một câu lệnh `if` đều bị tách thêm thành nút rẽ nhánh mới, làm sơ đồ CFG có nhiều nút phụ dạng `L19a`, `L19b` khó trình bày miệng khi vấn đáp.
- **Ở bản mới (`qa-output-v2/`):** Áp dụng đúng **quy ước chuẩn trên lớp đại học (Classroom Decision-Level CFG)**:
  1. **Mỗi câu lệnh `if (...)` tính là 1 nút quyết định duy nhất ($P$ tăng 1)**, không tách các điều kiện con nối bằng `&&` / `||` bên trong `if`.
  2. **Toán tử ba ngôi `? :` và toán tử gán mặc định `|| 0`** được tính nhất quán mỗi biểu thức là **1 nút quyết định** (vì thực tế rẽ thành 2 nhánh giá trị Đúng/Sai).
  3. **Kiểm thử điều kiện kết hợp (`&&`, `||`)** được tách riêng thành một kỹ thuật độc lập, không trộn lẫn vào số lượng đường cơ sở (Basis Paths).

### Bảng đối chiếu chi tiết $CC$ từng hàm (v1 so với v2)

| Module | Tên hàm | Dòng mã nguồn | $CC$ bản cũ (v1 — Tách `&&`/`||`) | $CC$ bản mới (v2 — Cấp lệnh quyết định) | Lý do chênh lệch cụ thể |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `cinema` | `validateSeat` | `18–29` | 4 | **3** | Dòng `19` có 1 phép `\|\|` không còn bị tách đôi (`-1`) |
| `cinema` | `validateTicketQuantity` | `36–68` | 10 | **8** | Dòng `37` (`\|\|`) và dòng `46` (`\|\|`) mỗi dòng giữ nguyên 1 nút `if` (`-2`) |
| `cinema` | `validateDiscountCode` | `19–87` | 12 | **9** | Dòng `20` (`\|\|`), dòng `41` (`&&`), dòng `67` (`&&`) không tách nhỏ (`-3`) |
| `cinema` | `calculateBaseTicketFee` | `19–21` | 2 | **2** | Không đổi (1 biểu thức `\|\| 0` tại dòng `20`) |
| `cinema` | `calculateImaxFee` | `30–32` | 2 | **2** | Không đổi (1 toán tử `? :` tại dòng `31`) |
| `cinema` | `calculateComboFee` | `39–41` | 2 | **2** | Không đổi (1 toán tử `? :` tại dòng `40`) |
| `cinema` | `calculateStudentDiscount` | `50–53` | 3 | **3** | Không đổi (`if` dòng `51` + `? :` dòng `52`) |
| `cinema` | `calculateSubTotal` | `60–71` | 1 | **1** | Không đổi (hàm tuần tự, $P = 0$) |
| `cinema` | `calculateBookingTotal` | `78–108` | 2 | **2** | Không đổi (1 biểu thức `\|\| 0` tại dòng `96`) |
| **Tổng `cinema`** | **9 hàm** | — | **38** | **32** | Giảm 6 đường do không trộn điều kiện con vào CFG |
| `shipping` | `validateService` | `20–31` | 4 | **3** | Dòng `21` có 1 phép `\|\|` không tách đôi (`-1`) |
| `shipping` | `validateZone` | `38–49` | 4 | **3** | Dòng `39` có 1 phép `\|\|` không tách đôi (`-1`) |
| `shipping` | `validateWeight` | `56–85` | 9 | **7** | Dòng `57` (`\|\|`) và dòng `67` (`\|\|`) không tách đôi (`-2`) |
| `shipping` | `validateDistance` | `92–141` | 9 | **7** | Dòng `93` (`\|\|`) và dòng `103` (`\|\|`) không tách đôi (`-2`) |
| `shipping` | `calculateBaseFee` | `25–27` | 2 | **2** | Không đổi (1 toán tử `? :` tại dòng `26`) |
| `shipping` | `calculateWeightFee` | `35–46` | 4 | **2** | Dòng `36–40` là 1 câu lệnh `if` duy nhất có 2 phép `\|\|` (`-2`) |
| `shipping` | `calculateZoneFee` | `53–55` | 2 | **2** | Không đổi (1 toán tử `? :` tại dòng `54`) |
| `shipping` | `calculateDistanceFee` | `62–73` | 4 | **2** | Dòng `63–67` là 1 câu lệnh `if` duy nhất có 2 phép `\|\|` (`-2`) |
| `shipping` | `calculateDoorFee` | `80–82` | 2 | **2** | Không đổi (1 toán tử `? :` tại dòng `81`) |
| `shipping` | `calculateCodFee` | `90–92` | 2 | **2** | Không đổi (1 toán tử `? :` tại dòng `91`) |
| `shipping` | `calculateInsuranceFee` | `99–101` | 2 | **2** | Không đổi (1 toán tử `? :` tại dòng `100`) |
| `shipping` | `calculateShippingTotal` | `108–182` | 5 | **2** | Dòng `124` là 1 câu lệnh `if` duy nhất có 3 phép `\|\|` (`-3`) |
| **Tổng `shipping`** | **12 hàm** | — | **49** | **36** | Giảm 13 đường do không trộn điều kiện con vào CFG |

---

## 3. Kiểm toán Độ phủ (Coverage Audit) — Phân biệt 4 loại bằng chứng

Khi rà soát lại các con số độ phủ của bản cũ đối chiếu với dữ liệu V8 (`qa-output/raw/v8-coverage-summary.json`) và mã nguồn của 80 testcase hiện có, báo cáo mới tách bạch rõ 4 mức độ thay vì gộp chung:

1. **Độ phủ đo thực nghiệm bằng công cụ (`Measured Coverage`):**
   - Thu thập bằng cơ chế `NODE_V8_COVERAGE` của Node.js khi chạy 40 Unit Test (`cinema.whitebox.spec.js` và `shipping.whitebox.spec.js`).
   - Kết quả đo thực tế trên thân 21 hàm nghiệp vụ xuất khẩu:
     - `cinema/validation.js` (`validateSeat`, `validateTicketQuantity`): **100%** dòng lệnh và nhánh quyết định được thực thi.
     - `cinema/calculator.js` (6 hàm tính toán): **100%** dòng lệnh và nhánh quyết định được thực thi.
     - `cinema/discount.js` (`validateDiscountCode`): **20/21 câu lệnh** (`95.24%`) và **15/16 nhánh quyết định** (`93.75%`) được thực thi; duy nhất khối `return` dòng `80–86` có số lần chạy `count = 0` do bất khả thi.
     - `shipping/validation.js` (4 hàm) & `shipping/calculator.js` (8 hàm): **100%** dòng lệnh và nhánh quyết định trong thân hàm được thực thi.

2. **Độ phủ đối chiếu thủ công từ mã kiểm thử (`Manually Mapped Coverage`):**
   - Ánh xạ từng đường cơ sở (`P1, P2...`) và từng tổ hợp điều kiện con (`&&`, `||`) vào bộ dữ liệu đầu vào thực tế trong `*.whitebox.spec.js`.
   - **Phát hiện kiểm toán quan trọng tại `cinema/discount.js` dòng `41`:**
     - Biểu thức tại dòng `41` là: `typeof currentSubTotal === "number" && !Number.isNaN(currentSubTotal)`.
     - Ở bản báo cáo cũ (`qa-output/WHITE_BOX_ANALYSIS.md` dòng `95`), bảng ghi dữ liệu ví dụ có `"invalid"` cho trường hợp `typeof currentSubTotal !== "number"`. Tuy nhiên, kiểm tra lại mã thật trong `tests/cinema.whitebox.spec.js` (dòng `152–153`), testcase `TC-CINEMA-WB-11` truyền `NaN` và `-100000`. Trong JavaScript, `typeof NaN === "number"` có giá trị `true`!
     - Do đó:
       - Xét **nhánh quyết định cấp lệnh (`? :` dòng `41`)**: Đã phủ đủ cả nhánh `T` (`count = 6`) và nhánh `F` (`count = 1`, nhờ `NaN`) $\rightarrow$ **Đạt 100% phủ nhánh cấp lệnh**.
       - Xét **điều kiện kết hợp (`A && B`)**: Mới phủ được `(A=T, B=T)` và `(A=T, B=F)`, **chưa phủ trường hợp `(A=F)`** (ví dụ truyền chuỗi `"abc"` vào `currentSubTotal`). Bản báo cáo mới ghi nhận trung thực thiếu sót nhỏ này ở phần Kiểm thử điều kiện kết hợp!
   - **Lưu ý lý thuyết quan trọng:** Đạt 100% phủ nhánh (Branch Coverage) và 100% đường cơ sở khả thi (Basis Path Coverage) **không đồng nghĩa** với việc đã chạy hết mọi tổ hợp đường đi (All-Paths Coverage). Ví dụ trong `validateDiscountCode`, cụm nhánh chuẩn hóa `safeSubTotal` (`41 -> 42/43`) ghép nối tiếp với cụm loại mã (`45..77`) tạo ra nhiều tổ hợp chéo (như truyền `currentSubTotal = NaN` cùng mã phần trăm `"CINE20"`), trong khi tập đường cơ sở chỉ cần các đường độc lập tuyến tính.

3. **Độ phủ chưa đo tự động cấp dòng (`Unverified Line Coverage`):**
   - Hai tệp điều khiển giao diện `sidepanel/modules/cinema/cinema.js` (332 dòng) và `sidepanel/modules/shipping/shipping.js` (214 dòng) gắn trực tiếp vào `window.MFC` và DOM của Chrome Side Panel, không xuất `module.exports` để nạp vào V8 Node.js Unit Test.
   - Các chức năng chính của hai tệp này đã được kiểm tra gián tiếp qua 40 testcase giao diện Black-Box trên trình duyệt Chromium, nhưng **không thu thập bộ đếm dòng V8 trên trình duyệt**, nên phải phân loại trung thực là **Chưa đo độ phủ dòng tự động (`Unverified`)**, không được tự nhận 100%.
   - Một số điểm biên phụ ở bảng BVA Hộp đen (như `9` vé ở Cinema, `0.2 kg` / `99.9 kg` / `1999.5 km` ở Shipping) không có testcase riêng do giới hạn đúng 20 testcase/module và đã được ghi chú rõ trong `BLACK_BOX_ANALYSIS.md`.

4. **Đường dẫn bất khả thi (`Infeasible Paths`):**
   - Trong `cinema/discount.js`, đường **`P9` (`20 -> 24 -> 25 -> 29 -> 39 -> 41 -> 42 -> 45 -> 65 -> 80-86 -> EXIT`)** ứng với `45: F` (không phải `"fixed"`) và `65: F` (không phải `"percent"`). Vì hằng số `DISCOUNTS` trong `cinema/constants.js` chỉ định nghĩa 3 mã `CINE10` (`percent`), `CINE20` (`percent`), `FIXED50` (`fixed`), không có đầu vào hợp lệ nào đi tới dòng `80–86` nếu không sửa mã nguồn gốc.
   - Trong kỹ thuật Kiểm thử điều kiện kết hợp tại dòng `67` của `cinema/discount.js` (`discountRule.max && calcDiscount > discountRule.max`), trường hợp `discountRule.max` nhận giá trị sai (`F`) cũng bất khả thi vì cả `CINE10` (`max: 100000`) và `CINE20` (`max: 200000`) đều có `max > 0`.

---

## 4. Cải thiện Trình bày Học thuật trong `qa-output-v2/`

1. **Sơ đồ CFG (`qa-output-v2/CFG_DIAGRAMS/`):** Xuất riêng **21 cặp tệp `.svg` và `.png`** (1 hàm / 1 sơ đồ), nền trắng, nút tròn viền đen chỉ ghi số dòng mã gốc, nhãn `T`/`F` rõ ràng, mọi lệnh `return` đều có mũi tên riêng nối về nút `EXIT` chung (không gộp chung đường kẻ chữ T gây nhầm số cạnh $E$, không có đường cắt nhau).
2. **Bảng Basis Path (`WHITE_BOX_ANALYSIS.md`):** Liệt kê rời từng đường độc lập `P1, P2, P3...` cho từng hàm (tổng cộng **68 dòng riêng biệt**), xóa bỏ toàn bộ ký hiệu viết tắt `...` và mã gộp `BP-CIN-27..28`.
3. **Bảng Hộp đen (`BLACK_BOX_ANALYSIS.md`):** Viết lại bằng tiếng Việt tự nhiên, ngắn gọn, đúng cấu trúc cột yêu cầu cho lớp đại học.

---

## 5. Kiểm chứng Tái lập qua 2 Lần chạy Độc lập (Reproducibility & Order-Independence Audit)

Để đảm bảo kết quả trình bày trước giảng viên không phụ thuộc thứ tự chạy và không có testcase chập chờn (flaky), toàn bộ 80 testcase đã được đối chiếu qua **2 lần chạy hoàn chỉnh** với kết quả lưu tách biệt:

| Lần chạy | Lệnh thực thi chính xác | Thứ tự chạy các tệp | Exit Code | PASS | FAIL | Thư mục lưu bằng chứng thô |
| :---: | :--- | :--- | :---: | :---: | :---: | :--- |
| **Run 1** | `npx playwright test -c qa-output/playwright.qa.config.js` | `cinema.bb` $\rightarrow$ `cinema.wb` $\rightarrow$ `shipping.bb` $\rightarrow$ `shipping.wb` | `1` | **65** | **15** | `qa-output-v2/runs/run-1/` |
| **Run 2** | `npx playwright test -c qa-output-v2/runs/playwright.run2.config.js tests/shipping.whitebox.spec.js tests/shipping.blackbox.spec.js tests/cinema.whitebox.spec.js tests/cinema.blackbox.spec.js` | `shipping.wb` $\rightarrow$ `shipping.bb` $\rightarrow$ `cinema.wb` $\rightarrow$ `cinema.bb` *(đảo ngược)* | `1` | **65** | **15** | `qa-output-v2/runs/run-2/` |

- **Kết quả đối chiếu 80 Test Case ID (`FINAL_VERIFICATION.tsv`):**
  - Số testcase khớp 100% trạng thái và giá trị thực tế giữa 2 lần chạy: **80 / 80**.
  - Số testcase chập chờn (`UNSTABLE` / flaky) hoặc phụ thuộc thứ tự chạy: **0**.
  - Cấu hình cả 2 lần chạy đều đặt `retries: 0` (không che giấu lỗi bằng cơ chế chạy lại).
