# PHÂN TÍCH KIỂM THỬ HỘP TRẮNG (WHITE-BOX TESTING)

**Học phần:** Kiểm thử phần mềm  
**Dự án:** Multi Fee Calculator (Bee Tools)  
**Phạm vi:** Module Vé xem phim (`cinema`) và Module Vận chuyển (`shipping`)  
**Tổng số ca kiểm thử Hộp trắng:** 40 ca (`20` ca Cinema + `20` ca Shipping) — Kết quả chạy thực tế: **33 PASS / 7 FAIL** (phát hiện đủ 5 lỗi nghiệp vụ trong `constants.js`).

---

## 1. Quy ước xây dựng Đồ thị dòng điều khiển (CFG) theo chuẩn trên lớp

Để đồ thị dễ theo dõi, đúng lý thuyết McCabe trên giảng đường và thuận tiện trình bày khi vấn đáp, báo cáo này áp dụng nhất quán quy ước **CFG cấp câu lệnh quyết định (Classroom Decision-Level CFG)**:

1. **Câu lệnh `if (...)`:** Mỗi lệnh `if` được biểu diễn bằng **1 nút tròn quyết định duy nhất** mang số dòng của lệnh `if` đó, có 2 mũi tên đi ra mang nhãn `T` (Đúng) và `F` (Sai). **Không tách nhỏ** các phép toán `&&`, `||` nằm bên trong điều kiện của `if` thành nhiều nút trên CFG.
2. **Các cấu trúc rẽ nhánh viết tắt trong JavaScript (xử lý nhất quán):**
   - **Toán tử ba ngôi `điều_kiện ? giá_trị_T : giá_trị_F`** (cách viết tắt trực tiếp của `if-else`) được tính là **1 nút quyết định** ($P$ tăng 1), rẽ sang hai nút kết quả tương ứng (ký hiệu `dòngT` và `dòngF` khi cả biểu thức nằm gọn trên 1 dòng).
   - **Toán tử gán mặc định `biểu_thức || 0`** (xuất hiện tại `cinema/calculator.js` dòng `20` và dòng `96`, tương đương `biểu_thức ? biểu_thức : 0`) cũng được tính nhất quán là **1 nút quyết định** ($P$ tăng 1).
   - Các hàm toán học chuẩn như `Math.round`, `Math.ceil`, `Math.max` là lời gọi hàm thư viện thông thường, tính là nút câu lệnh tuần tự.
3. **Nút kết thúc chung (`EXIT`):** Tất cả các câu lệnh `return` đều có mũi tên riêng trỏ về một nút tròn hai viền `EXIT` duy nhất ở cuối hàm. Trên mọi hình vẽ, **số hình tròn đúng bằng $N$** và **số đầu mũi tên đúng bằng $E$** (không gộp chung đường kẻ chữ T).
4. **Tách riêng kỹ thuật Kiểm thử điều kiện kết hợp:** Các biểu thức có `&&` hoặc `||` bên trong một lệnh `if` được trình bày riêng ở **Mục 5**, không trộn vào số lượng đường cơ sở $CC$.
5. **Lưu ý lý thuyết quan trọng:** Đạt 100% phủ nhánh (Branch Coverage) hoặc phủ đủ $CC$ đường độc lập tuyến tính (Basis Path Coverage) **không có nghĩa** là đã chạy hết mọi tổ hợp đường đi có thể có (All-Paths Coverage). Ví dụ ở hàm `validateDiscountCode`, cụm rẽ nhánh chuẩn hóa `safeSubTotal` (dòng `41 -> 42/43`) nối tiếp với cụm loại mã giảm giá (dòng `45..77`) tạo ra nhiều tổ hợp chéo hơn số đường cơ sở tối thiểu $CC = 9$.

*(Giải thích chi tiết sự chênh lệch giữa cách tính $CC$ cấp lệnh mới và cách tính tách điều kiện con ở bản báo cáo cũ được trình bày trong tệp `AUDIT_REPORT.md`.)*

---

## 2. Tổng hợp Độ phức tạp Cyclomatic ($CC$)

### Bảng 4a: Độ phức tạp Cyclomatic — Module `cinema` (9 hàm)

| STT | Tệp nguồn | Hàm | Dòng code | Số nút $N$ | Số cạnh $E$ | Số nút quyết định $P$ | $CC = E - N + 2$ | Đối chiếu $P + 1$ | Đường khả thi đã phủ / Tổng $CC$ | Sơ đồ CFG |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | `cinema/validation.js` | `validateSeat` | `18–29` | 7 | 8 | 2 | **3** | **3** | `3 / 3` | [PNG](CFG_DIAGRAMS/01_cinema_validateSeat.png) / [SVG](CFG_DIAGRAMS/01_cinema_validateSeat.svg) |
| 2 | `cinema/validation.js` | `validateTicketQuantity` | `36–68` | 18 | 24 | 7 | **8** | **8** | `8 / 8` | [PNG](CFG_DIAGRAMS/02_cinema_validateTicketQuantity.png) / [SVG](CFG_DIAGRAMS/02_cinema_validateTicketQuantity.svg) |
| 3 | `cinema/discount.js` | `validateDiscountCode` | `19–87` | 22 | 29 | 8 | **9** | **9** | `8 / 9` | [PNG](CFG_DIAGRAMS/03_cinema_validateDiscountCode.png) / [SVG](CFG_DIAGRAMS/03_cinema_validateDiscountCode.svg) |
| 4 | `cinema/calculator.js` | `calculateBaseTicketFee` | `19–21` | 4 | 4 | 1 | **2** | **2** | `2 / 2` | [PNG](CFG_DIAGRAMS/04_cinema_calculateBaseTicketFee.png) / [SVG](CFG_DIAGRAMS/04_cinema_calculateBaseTicketFee.svg) |
| 5 | `cinema/calculator.js` | `calculateImaxFee` | `30–32` | 4 | 4 | 1 | **2** | **2** | `2 / 2` | [PNG](CFG_DIAGRAMS/05_cinema_calculateImaxFee.png) / [SVG](CFG_DIAGRAMS/05_cinema_calculateImaxFee.svg) |
| 6 | `cinema/calculator.js` | `calculateComboFee` | `39–41` | 4 | 4 | 1 | **2** | **2** | `2 / 2` | [PNG](CFG_DIAGRAMS/06_cinema_calculateComboFee.png) / [SVG](CFG_DIAGRAMS/06_cinema_calculateComboFee.svg) |
| 7 | `cinema/calculator.js` | `calculateStudentDiscount` | `50–53` | 6 | 7 | 2 | **3** | **3** | `3 / 3` | [PNG](CFG_DIAGRAMS/07_cinema_calculateStudentDiscount.png) / [SVG](CFG_DIAGRAMS/07_cinema_calculateStudentDiscount.svg) |
| 8 | `cinema/calculator.js` | `calculateSubTotal` | `60–71` | 3 | 2 | 0 | **1** | **1** | `1 / 1` | [PNG](CFG_DIAGRAMS/08_cinema_calculateSubTotal.png) / [SVG](CFG_DIAGRAMS/08_cinema_calculateSubTotal.svg) |
| 9 | `cinema/calculator.js` | `calculateBookingTotal` | `78–108` | 7 | 7 | 1 | **2** | **2** | `2 / 2` | [PNG](CFG_DIAGRAMS/09_cinema_calculateBookingTotal.png) / [SVG](CFG_DIAGRAMS/09_cinema_calculateBookingTotal.svg) |
| **Tổng** | — | **9 hàm** | — | — | — | — | **32** | **32** | **`31 / 32`** | — |


### Bảng 4b: Độ phức tạp Cyclomatic — Module `shipping` (12 hàm)

| STT | Tệp nguồn | Hàm | Dòng code | Số nút $N$ | Số cạnh $E$ | Số nút quyết định $P$ | $CC = E - N + 2$ | Đối chiếu $P + 1$ | Đường khả thi đã phủ / Tổng $CC$ | Sơ đồ CFG |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | `shipping/validation.js` | `validateService` | `20–31` | 7 | 8 | 2 | **3** | **3** | `3 / 3` | [PNG](CFG_DIAGRAMS/10_shipping_validateService.png) / [SVG](CFG_DIAGRAMS/10_shipping_validateService.svg) |
| 2 | `shipping/validation.js` | `validateZone` | `38–49` | 7 | 8 | 2 | **3** | **3** | `3 / 3` | [PNG](CFG_DIAGRAMS/11_shipping_validateZone.png) / [SVG](CFG_DIAGRAMS/11_shipping_validateZone.svg) |
| 3 | `shipping/validation.js` | `validateWeight` | `56–85` | 16 | 21 | 6 | **7** | **7** | `7 / 7` | [PNG](CFG_DIAGRAMS/12_shipping_validateWeight.png) / [SVG](CFG_DIAGRAMS/12_shipping_validateWeight.svg) |
| 4 | `shipping/validation.js` | `validateDistance` | `92–141` | 16 | 21 | 6 | **7** | **7** | `7 / 7` | [PNG](CFG_DIAGRAMS/13_shipping_validateDistance.png) / [SVG](CFG_DIAGRAMS/13_shipping_validateDistance.svg) |
| 5 | `shipping/calculator.js` | `calculateBaseFee` | `25–27` | 4 | 4 | 1 | **2** | **2** | `2 / 2` | [PNG](CFG_DIAGRAMS/14_shipping_calculateBaseFee.png) / [SVG](CFG_DIAGRAMS/14_shipping_calculateBaseFee.svg) |
| 6 | `shipping/calculator.js` | `calculateWeightFee` | `35–46` | 5 | 5 | 1 | **2** | **2** | `2 / 2` | [PNG](CFG_DIAGRAMS/15_shipping_calculateWeightFee.png) / [SVG](CFG_DIAGRAMS/15_shipping_calculateWeightFee.svg) |
| 7 | `shipping/calculator.js` | `calculateZoneFee` | `53–55` | 4 | 4 | 1 | **2** | **2** | `2 / 2` | [PNG](CFG_DIAGRAMS/16_shipping_calculateZoneFee.png) / [SVG](CFG_DIAGRAMS/16_shipping_calculateZoneFee.svg) |
| 8 | `shipping/calculator.js` | `calculateDistanceFee` | `62–73` | 5 | 5 | 1 | **2** | **2** | `2 / 2` | [PNG](CFG_DIAGRAMS/17_shipping_calculateDistanceFee.png) / [SVG](CFG_DIAGRAMS/17_shipping_calculateDistanceFee.svg) |
| 9 | `shipping/calculator.js` | `calculateDoorFee` | `80–82` | 4 | 4 | 1 | **2** | **2** | `2 / 2` | [PNG](CFG_DIAGRAMS/18_shipping_calculateDoorFee.png) / [SVG](CFG_DIAGRAMS/18_shipping_calculateDoorFee.svg) |
| 10 | `shipping/calculator.js` | `calculateCodFee` | `90–92` | 4 | 4 | 1 | **2** | **2** | `2 / 2` | [PNG](CFG_DIAGRAMS/19_shipping_calculateCodFee.png) / [SVG](CFG_DIAGRAMS/19_shipping_calculateCodFee.svg) |
| 11 | `shipping/calculator.js` | `calculateInsuranceFee` | `99–101` | 4 | 4 | 1 | **2** | **2** | `2 / 2` | [PNG](CFG_DIAGRAMS/20_shipping_calculateInsuranceFee.png) / [SVG](CFG_DIAGRAMS/20_shipping_calculateInsuranceFee.svg) |
| 12 | `shipping/calculator.js` | `calculateShippingTotal` | `108–182` | 6 | 6 | 1 | **2** | **2** | `2 / 2` | [PNG](CFG_DIAGRAMS/21_shipping_calculateShippingTotal.png) / [SVG](CFG_DIAGRAMS/21_shipping_calculateShippingTotal.svg) |
| **Tổng** | — | **12 hàm** | — | — | — | — | **36** | **36** | **`36 / 36`** | — |


---

## 3. Đồ thị CFG và Phép tính chi tiết từng hàm

## 3A. Các hàm của Module `cinema`

### 3A.1. Hàm `validateSeat(seat)` (`sidepanel/modules/cinema/validation.js`, dòng `18–29`)

![CFG validateSeat](CFG_DIAGRAMS/01_cinema_validateSeat.png)

- **Tệp sơ đồ:** [PNG](CFG_DIAGRAMS/01_cinema_validateSeat.png) | [SVG](CFG_DIAGRAMS/01_cinema_validateSeat.svg)
- **Danh sách nút ($N = 7$):** `19`, `20`, `23`, `24`, `25`, `28`, `EXIT`.
- **Danh sách cạnh ($E = 8$):** `19 -> 20 (T)`, `19 -> 23 (F)`, `20 -> EXIT`, `23 -> 24`, `24 -> 25 (T)`, `24 -> 28 (F)`, `25 -> EXIT`, `28 -> EXIT`.
- **Cấu trúc quyết định ($P = 2$):** 2 câu lệnh `if` tại dòng `19` (kiểm tra rỗng/sai kiểu) và dòng `24` (kiểm tra mã ghế có trong danh sách hay không).
- **Tính Độ phức tạp Cyclomatic ($CC$):**
  - Theo công thức cạnh và nút: $CC = E - N + 2 = 8 - 7 + 2 = \mathbf{3}$
  - Kiểm tra chéo theo nút quyết định: $CC = P + 1 = 2 + 1 = \mathbf{3}$ (Khớp)
- **Đánh giá tính khả thi:** Không có đường bất khả thi (`3/3` đường độc lập đều chạy được).

### 3A.2. Hàm `validateTicketQuantity(rawQty)` (`sidepanel/modules/cinema/validation.js`, dòng `36–68`)

![CFG validateTicketQuantity](CFG_DIAGRAMS/02_cinema_validateTicketQuantity.png)

- **Tệp sơ đồ:** [PNG](CFG_DIAGRAMS/02_cinema_validateTicketQuantity.png) | [SVG](CFG_DIAGRAMS/02_cinema_validateTicketQuantity.svg)
- **Danh sách nút ($N = 18$):** `37`, `38`, `41`, `42`, `43`, `46`, `47`, `50`, `51`, `54`, `55`, `56`, `59`, `60`, `63`, `64`, `67`, `EXIT`.
- **Danh sách cạnh ($E = 24$):** `37 -> 38 (T)`, `37 -> 41 (F)`, `38 -> EXIT`, `41 -> 42`, `42 -> 43 (T)`, `42 -> 46 (F)`, `43 -> EXIT`, `46 -> 47 (T)`, `46 -> 50 (F)`, `47 -> EXIT`, `50 -> 51 (T)`, `50 -> 54 (F)`, `51 -> EXIT`, `54 -> 55`, `55 -> 56 (T)`, `55 -> 59 (F)`, `56 -> EXIT`, `59 -> 60 (T)`, `59 -> 63 (F)`, `60 -> EXIT`, `63 -> 64 (T)`, `63 -> 67 (F)`, `64 -> EXIT`, `67 -> EXIT`.
- **Cấu trúc quyết định ($P = 7$):** 7 câu lệnh `if` kiểm tra tuần tự tại các dòng `37`, `42`, `46`, `50`, `55`, `59`, `63`.
- **Tính Độ phức tạp Cyclomatic ($CC$):**
  - Theo công thức cạnh và nút: $CC = E - N + 2 = 24 - 18 + 2 = \mathbf{8}$
  - Kiểm tra chéo theo nút quyết định: $CC = P + 1 = 7 + 1 = \mathbf{8}$ (Khớp)
- **Đánh giá tính khả thi:** Không có đường bất khả thi (`8/8` đường độc lập đều chạy được; dòng `55` kiểm tra tràn số nguyên an toàn `isSafeInteger` kích hoạt bằng chuỗi số 17 chữ số).

### 3A.3. Hàm `validateDiscountCode(rawCode, currentSubTotal = 0)` (`sidepanel/modules/cinema/discount.js`, dòng `19–87`)

![CFG validateDiscountCode](CFG_DIAGRAMS/03_cinema_validateDiscountCode.png)

- **Tệp sơ đồ:** [PNG](CFG_DIAGRAMS/03_cinema_validateDiscountCode.png) | [SVG](CFG_DIAGRAMS/03_cinema_validateDiscountCode.svg)
- **Danh sách nút ($N = 22$):** `20`, `21`, `24`, `25`, `26`, `29`, `30-36`, `39`, `41`, `42`, `43`, `45`, `46`, `47-53`, `56-62`, `65`, `66`, `67`, `68`, `71-77`, `80-86`, `EXIT`.
- **Danh sách cạnh ($E = 29$):** `20 -> 21 (T)`, `20 -> 24 (F)`, `21 -> EXIT`, `24 -> 25`, `25 -> 26 (T)`, `25 -> 29 (F)`, `26 -> EXIT`, `29 -> 30-36 (T)`, `29 -> 39 (F)`, `30-36 -> EXIT`, `39 -> 41`, `41 -> 42 (T)`, `41 -> 43 (F)`, `42 -> 45`, `43 -> 45`, `45 -> 46 (T)`, `45 -> 65 (F)`, `46 -> 47-53 (T)`, `46 -> 56-62 (F)`, `47-53 -> EXIT`, `56-62 -> EXIT`, `65 -> 66 (T)`, `65 -> 80-86 (F)`, `66 -> 67`, `67 -> 68 (T)`, `67 -> 71-77 (F)`, `68 -> 71-77`, `71-77 -> EXIT`, `80-86 -> EXIT`.
- **Cấu trúc quyết định ($P = 8$):** 7 câu lệnh `if` tại dòng `20`, `25`, `29`, `45`, `46`, `65`, `67` + 1 toán tử ba ngôi `? :` chuẩn hóa `safeSubTotal` tại dòng `41`.
- **Tính Độ phức tạp Cyclomatic ($CC$):**
  - Theo công thức cạnh và nút: $CC = E - N + 2 = 29 - 22 + 2 = \mathbf{9}$
  - Kiểm tra chéo theo nút quyết định: $CC = P + 1 = 8 + 1 = \mathbf{9}$ (Khớp)
- **Đánh giá tính khả thi:** **Có 1 đường bất khả thi (`P9`)**: Nhánh `65 -> 80-86 -> EXIT` (`45: F, 65: F`) không bao giờ xảy ra vì cả 3 mã trong `DISCOUNTS` (`CINE10`, `CINE20`, `FIXED50`) đều có `type` là `'fixed'` hoặc `'percent'`. `8/8` đường khả thi còn lại đã được phủ đầy đủ.

### 3A.4. Hàm `calculateBaseTicketFee(seat, qty)` (`sidepanel/modules/cinema/calculator.js`, dòng `19–21`)

![CFG calculateBaseTicketFee](CFG_DIAGRAMS/04_cinema_calculateBaseTicketFee.png)

- **Tệp sơ đồ:** [PNG](CFG_DIAGRAMS/04_cinema_calculateBaseTicketFee.png) | [SVG](CFG_DIAGRAMS/04_cinema_calculateBaseTicketFee.svg)
- **Danh sách nút ($N = 4$):** `20`, `20T`, `20F`, `EXIT`.
- **Danh sách cạnh ($E = 4$):** `20 -> 20T (T)`, `20 -> 20F (F)`, `20T -> EXIT`, `20F -> EXIT`.
- **Cấu trúc quyết định ($P = 1$):** 1 biểu thức mặc định `RATES[seat] || 0` tại dòng `20` (`20T`: có đơn giá ghế, `20F`: ghế lạ lấy `0`).
- **Tính Độ phức tạp Cyclomatic ($CC$):**
  - Theo công thức cạnh và nút: $CC = E - N + 2 = 4 - 4 + 2 = \mathbf{2}$
  - Kiểm tra chéo theo nút quyết định: $CC = P + 1 = 1 + 1 = \mathbf{2}$ (Khớp)
- **Đánh giá tính khả thi:** Không có đường bất khả thi (`2/2` đường đã phủ).

### 3A.5. Hàm `calculateImaxFee(isImax, qty)` (`sidepanel/modules/cinema/calculator.js`, dòng `30–32`)

![CFG calculateImaxFee](CFG_DIAGRAMS/05_cinema_calculateImaxFee.png)

- **Tệp sơ đồ:** [PNG](CFG_DIAGRAMS/05_cinema_calculateImaxFee.png) | [SVG](CFG_DIAGRAMS/05_cinema_calculateImaxFee.svg)
- **Danh sách nút ($N = 4$):** `31`, `31T`, `31F`, `EXIT`.
- **Danh sách cạnh ($E = 4$):** `31 -> 31T (T)`, `31 -> 31F (F)`, `31T -> EXIT`, `31F -> EXIT`.
- **Cấu trúc quyết định ($P = 1$):** 1 toán tử ba ngôi `isImax ? ... : 0` tại dòng `31`.
- **Tính Độ phức tạp Cyclomatic ($CC$):**
  - Theo công thức cạnh và nút: $CC = E - N + 2 = 4 - 4 + 2 = \mathbf{2}$
  - Kiểm tra chéo theo nút quyết định: $CC = P + 1 = 1 + 1 = \mathbf{2}$ (Khớp)
- **Đánh giá tính khả thi:** Không có đường bất khả thi (`2/2` đường đã phủ).

### 3A.6. Hàm `calculateComboFee(isCombo)` (`sidepanel/modules/cinema/calculator.js`, dòng `39–41`)

![CFG calculateComboFee](CFG_DIAGRAMS/06_cinema_calculateComboFee.png)

- **Tệp sơ đồ:** [PNG](CFG_DIAGRAMS/06_cinema_calculateComboFee.png) | [SVG](CFG_DIAGRAMS/06_cinema_calculateComboFee.svg)
- **Danh sách nút ($N = 4$):** `40`, `40T`, `40F`, `EXIT`.
- **Danh sách cạnh ($E = 4$):** `40 -> 40T (T)`, `40 -> 40F (F)`, `40T -> EXIT`, `40F -> EXIT`.
- **Cấu trúc quyết định ($P = 1$):** 1 toán tử ba ngôi `isCombo ? RATES.fee_combo : 0` tại dòng `40`.
- **Tính Độ phức tạp Cyclomatic ($CC$):**
  - Theo công thức cạnh và nút: $CC = E - N + 2 = 4 - 4 + 2 = \mathbf{2}$
  - Kiểm tra chéo theo nút quyết định: $CC = P + 1 = 1 + 1 = \mathbf{2}$ (Khớp)
- **Đánh giá tính khả thi:** Không có đường bất khả thi (`2/2` đường đã phủ).

### 3A.7. Hàm `calculateStudentDiscount(isStudent, baseFee, seat)` (`sidepanel/modules/cinema/calculator.js`, dòng `50–53`)

![CFG calculateStudentDiscount](CFG_DIAGRAMS/07_cinema_calculateStudentDiscount.png)

- **Tệp sơ đồ:** [PNG](CFG_DIAGRAMS/07_cinema_calculateStudentDiscount.png) | [SVG](CFG_DIAGRAMS/07_cinema_calculateStudentDiscount.svg)
- **Danh sách nút ($N = 6$):** `51`, `51T`, `52`, `52T`, `52F`, `EXIT`.
- **Danh sách cạnh ($E = 7$):** `51 -> 51T (T)`, `51 -> 52 (F)`, `51T -> EXIT`, `52 -> 52T (T)`, `52 -> 52F (F)`, `52T -> EXIT`, `52F -> EXIT`.
- **Cấu trúc quyết định ($P = 2$):** 1 câu lệnh `if` tại dòng `51` (`seat === 'seat_sweetbox'`) và 1 toán tử `? :` tại dòng `52` (`isStudent ? ... : 0`).
- **Tính Độ phức tạp Cyclomatic ($CC$):**
  - Theo công thức cạnh và nút: $CC = E - N + 2 = 7 - 6 + 2 = \mathbf{3}$
  - Kiểm tra chéo theo nút quyết định: $CC = P + 1 = 2 + 1 = \mathbf{3}$ (Khớp)
- **Đánh giá tính khả thi:** Không có đường bất khả thi (`3/3` đường đã phủ).

### 3A.8. Hàm `calculateSubTotal(params)` (`sidepanel/modules/cinema/calculator.js`, dòng `60–71`)

![CFG calculateSubTotal](CFG_DIAGRAMS/08_cinema_calculateSubTotal.png)

- **Tệp sơ đồ:** [PNG](CFG_DIAGRAMS/08_cinema_calculateSubTotal.png) | [SVG](CFG_DIAGRAMS/08_cinema_calculateSubTotal.svg)
- **Danh sách nút ($N = 3$):** `61-68`, `70`, `EXIT`.
- **Danh sách cạnh ($E = 2$):** `61-68 -> 70`, `70 -> EXIT`.
- **Cấu trúc quyết định ($P = 0$):** Hàm tính toán tuần tự, không có câu lệnh rẽ nhánh ($P = 0$).
- **Tính Độ phức tạp Cyclomatic ($CC$):**
  - Theo công thức cạnh và nút: $CC = E - N + 2 = 2 - 3 + 2 = \mathbf{1}$
  - Kiểm tra chéo theo nút quyết định: $CC = P + 1 = 0 + 1 = \mathbf{1}$ (Khớp)
- **Đánh giá tính khả thi:** Không có đường bất khả thi (`1/1` đường duy nhất đã phủ).

### 3A.9. Hàm `calculateBookingTotal(params)` (`sidepanel/modules/cinema/calculator.js`, dòng `78–108`)

![CFG calculateBookingTotal](CFG_DIAGRAMS/09_cinema_calculateBookingTotal.png)

- **Tệp sơ đồ:** [PNG](CFG_DIAGRAMS/09_cinema_calculateBookingTotal.png) | [SVG](CFG_DIAGRAMS/09_cinema_calculateBookingTotal.svg)
- **Danh sách nút ($N = 7$):** `86-95`, `96`, `96T`, `96F`, `97`, `99-107`, `EXIT`.
- **Danh sách cạnh ($E = 7$):** `86-95 -> 96`, `96 -> 96T (T)`, `96 -> 96F (F)`, `96T -> 97`, `96F -> 97`, `97 -> 99-107`, `99-107 -> EXIT`.
- **Cấu trúc quyết định ($P = 1$):** 1 biểu thức mặc định `Number(discountAmount) || 0` tại dòng `96` (`96T`: có tiền giảm hợp lệ khác 0; `96F`: không truyền hoặc bằng 0).
- **Tính Độ phức tạp Cyclomatic ($CC$):**
  - Theo công thức cạnh và nút: $CC = E - N + 2 = 7 - 7 + 2 = \mathbf{2}$
  - Kiểm tra chéo theo nút quyết định: $CC = P + 1 = 1 + 1 = \mathbf{2}$ (Khớp)
- **Đánh giá tính khả thi:** Không có đường bất khả thi (`2/2` đường đã phủ).


---

## 3B. Các hàm của Module `shipping`

### 3B.1. Hàm `validateService(serviceId)` (`sidepanel/modules/shipping/validation.js`, dòng `20–31`)

![CFG validateService](CFG_DIAGRAMS/10_shipping_validateService.png)

- **Tệp sơ đồ:** [PNG](CFG_DIAGRAMS/10_shipping_validateService.png) | [SVG](CFG_DIAGRAMS/10_shipping_validateService.svg)
- **Danh sách nút ($N = 7$):** `21`, `22`, `25`, `26`, `27`, `30`, `EXIT`.
- **Danh sách cạnh ($E = 8$):** `21 -> 22 (T)`, `21 -> 25 (F)`, `22 -> EXIT`, `25 -> 26`, `26 -> 27 (T)`, `26 -> 30 (F)`, `27 -> EXIT`, `30 -> EXIT`.
- **Cấu trúc quyết định ($P = 2$):** 2 câu lệnh `if` tại dòng `21` và dòng `26`.
- **Tính Độ phức tạp Cyclomatic ($CC$):**
  - Theo công thức cạnh và nút: $CC = E - N + 2 = 8 - 7 + 2 = \mathbf{3}$
  - Kiểm tra chéo theo nút quyết định: $CC = P + 1 = 2 + 1 = \mathbf{3}$ (Khớp)
- **Đánh giá tính khả thi:** Không có đường bất khả thi (`3/3` đường đã phủ).

### 3B.2. Hàm `validateZone(zoneId)` (`sidepanel/modules/shipping/validation.js`, dòng `38–49`)

![CFG validateZone](CFG_DIAGRAMS/11_shipping_validateZone.png)

- **Tệp sơ đồ:** [PNG](CFG_DIAGRAMS/11_shipping_validateZone.png) | [SVG](CFG_DIAGRAMS/11_shipping_validateZone.svg)
- **Danh sách nút ($N = 7$):** `39`, `40`, `43`, `44`, `45`, `48`, `EXIT`.
- **Danh sách cạnh ($E = 8$):** `39 -> 40 (T)`, `39 -> 43 (F)`, `40 -> EXIT`, `43 -> 44`, `44 -> 45 (T)`, `44 -> 48 (F)`, `45 -> EXIT`, `48 -> EXIT`.
- **Cấu trúc quyết định ($P = 2$):** 2 câu lệnh `if` tại dòng `39` và dòng `44`.
- **Tính Độ phức tạp Cyclomatic ($CC$):**
  - Theo công thức cạnh và nút: $CC = E - N + 2 = 8 - 7 + 2 = \mathbf{3}$
  - Kiểm tra chéo theo nút quyết định: $CC = P + 1 = 2 + 1 = \mathbf{3}$ (Khớp)
- **Đánh giá tính khả thi:** Không có đường bất khả thi (`3/3` đường đã phủ).

### 3B.3. Hàm `validateWeight(rawWeight)` (`sidepanel/modules/shipping/validation.js`, dòng `56–85`)

![CFG validateWeight](CFG_DIAGRAMS/12_shipping_validateWeight.png)

- **Tệp sơ đồ:** [PNG](CFG_DIAGRAMS/12_shipping_validateWeight.png) | [SVG](CFG_DIAGRAMS/12_shipping_validateWeight.svg)
- **Danh sách nút ($N = 16$):** `57`, `58`, `61`, `63`, `64`, `67`, `68`, `71`, `72`, `73`, `76`, `77`, `80`, `81`, `84`, `EXIT`.
- **Danh sách cạnh ($E = 21$):** `57 -> 58 (T)`, `57 -> 61 (F)`, `58 -> EXIT`, `61 -> 63`, `63 -> 64 (T)`, `63 -> 67 (F)`, `64 -> EXIT`, `67 -> 68 (T)`, `67 -> 71 (F)`, `68 -> EXIT`, `71 -> 72`, `72 -> 73 (T)`, `72 -> 76 (F)`, `73 -> EXIT`, `76 -> 77 (T)`, `76 -> 80 (F)`, `77 -> EXIT`, `80 -> 81 (T)`, `80 -> 84 (F)`, `81 -> EXIT`, `84 -> EXIT`.
- **Cấu trúc quyết định ($P = 6$):** 6 câu lệnh `if` tại dòng `57`, `63`, `67`, `72`, `76`, `80`.
- **Tính Độ phức tạp Cyclomatic ($CC$):**
  - Theo công thức cạnh và nút: $CC = E - N + 2 = 21 - 16 + 2 = \mathbf{7}$
  - Kiểm tra chéo theo nút quyết định: $CC = P + 1 = 6 + 1 = \mathbf{7}$ (Khớp)
- **Đánh giá tính khả thi:** Không có đường bất khả thi (`7/7` đường độc lập đều chạy được; dòng `72` kích hoạt bằng chuỗi 310 chữ số `'9'` vượt `Number.MAX_VALUE`).

### 3B.4. Hàm `validateDistance(rawDistance)` (`sidepanel/modules/shipping/validation.js`, dòng `92–141`)

![CFG validateDistance](CFG_DIAGRAMS/13_shipping_validateDistance.png)

- **Tệp sơ đồ:** [PNG](CFG_DIAGRAMS/13_shipping_validateDistance.png) | [SVG](CFG_DIAGRAMS/13_shipping_validateDistance.svg)
- **Danh sách nút ($N = 16$):** `93`, `94`, `97`, `99`, `100`, `103`, `104-109`, `112`, `113`, `114-119`, `122`, `123-128`, `131`, `132-137`, `140`, `EXIT`.
- **Danh sách cạnh ($E = 21$):** `93 -> 94 (T)`, `93 -> 97 (F)`, `94 -> EXIT`, `97 -> 99`, `99 -> 100 (T)`, `99 -> 103 (F)`, `100 -> EXIT`, `103 -> 104-109 (T)`, `103 -> 112 (F)`, `104-109 -> EXIT`, `112 -> 113`, `113 -> 114-119 (T)`, `113 -> 122 (F)`, `114-119 -> EXIT`, `122 -> 123-128 (T)`, `122 -> 131 (F)`, `123-128 -> EXIT`, `131 -> 132-137 (T)`, `131 -> 140 (F)`, `132-137 -> EXIT`, `140 -> EXIT`.
- **Cấu trúc quyết định ($P = 6$):** 6 câu lệnh `if` tại dòng `93`, `99`, `103`, `113`, `122`, `131`.
- **Tính Độ phức tạp Cyclomatic ($CC$):**
  - Theo công thức cạnh và nút: $CC = E - N + 2 = 21 - 16 + 2 = \mathbf{7}$
  - Kiểm tra chéo theo nút quyết định: $CC = P + 1 = 6 + 1 = \mathbf{7}$ (Khớp)
- **Đánh giá tính khả thi:** Không có đường bất khả thi (`7/7` đường độc lập đều chạy được).

### 3B.5. Hàm `calculateBaseFee(service)` (`sidepanel/modules/shipping/calculator.js`, dòng `25–27`)

![CFG calculateBaseFee](CFG_DIAGRAMS/14_shipping_calculateBaseFee.png)

- **Tệp sơ đồ:** [PNG](CFG_DIAGRAMS/14_shipping_calculateBaseFee.png) | [SVG](CFG_DIAGRAMS/14_shipping_calculateBaseFee.svg)
- **Danh sách nút ($N = 4$):** `26`, `26T`, `26F`, `EXIT`.
- **Danh sách cạnh ($E = 4$):** `26 -> 26T (T)`, `26 -> 26F (F)`, `26T -> EXIT`, `26F -> EXIT`.
- **Cấu trúc quyết định ($P = 1$):** 1 toán tử ba ngôi `service ? service.baseFee : 0` tại dòng `26`.
- **Tính Độ phức tạp Cyclomatic ($CC$):**
  - Theo công thức cạnh và nút: $CC = E - N + 2 = 4 - 4 + 2 = \mathbf{2}$
  - Kiểm tra chéo theo nút quyết định: $CC = P + 1 = 1 + 1 = \mathbf{2}$ (Khớp)
- **Đánh giá tính khả thi:** Không có đường bất khả thi (`2/2` đường đã phủ).

### 3B.6. Hàm `calculateWeightFee(weightKg)` (`sidepanel/modules/shipping/calculator.js`, dòng `35–46`)

![CFG calculateWeightFee](CFG_DIAGRAMS/15_shipping_calculateWeightFee.png)

- **Tệp sơ đồ:** [PNG](CFG_DIAGRAMS/15_shipping_calculateWeightFee.png) | [SVG](CFG_DIAGRAMS/15_shipping_calculateWeightFee.svg)
- **Danh sách nút ($N = 5$):** `36`, `41`, `44`, `45`, `EXIT`.
- **Danh sách cạnh ($E = 5$):** `36 -> 41 (T)`, `36 -> 44 (F)`, `41 -> EXIT`, `44 -> 45`, `45 -> EXIT`.
- **Cấu trúc quyết định ($P = 1$):** 1 câu lệnh `if` duy nhất tại dòng `36–40` kiểm tra miễn phụ phí (`weightKg <= 2` hoặc dữ liệu không phải số hợp lệ).
- **Tính Độ phức tạp Cyclomatic ($CC$):**
  - Theo công thức cạnh và nút: $CC = E - N + 2 = 5 - 5 + 2 = \mathbf{2}$
  - Kiểm tra chéo theo nút quyết định: $CC = P + 1 = 1 + 1 = \mathbf{2}$ (Khớp)
- **Đánh giá tính khả thi:** Không có đường bất khả thi (`2/2` đường đã phủ).

### 3B.7. Hàm `calculateZoneFee(zone)` (`sidepanel/modules/shipping/calculator.js`, dòng `53–55`)

![CFG calculateZoneFee](CFG_DIAGRAMS/16_shipping_calculateZoneFee.png)

- **Tệp sơ đồ:** [PNG](CFG_DIAGRAMS/16_shipping_calculateZoneFee.png) | [SVG](CFG_DIAGRAMS/16_shipping_calculateZoneFee.svg)
- **Danh sách nút ($N = 4$):** `54`, `54T`, `54F`, `EXIT`.
- **Danh sách cạnh ($E = 4$):** `54 -> 54T (T)`, `54 -> 54F (F)`, `54T -> EXIT`, `54F -> EXIT`.
- **Cấu trúc quyết định ($P = 1$):** 1 toán tử ba ngôi `zone ? zone.surcharge : 0` tại dòng `54`.
- **Tính Độ phức tạp Cyclomatic ($CC$):**
  - Theo công thức cạnh và nút: $CC = E - N + 2 = 4 - 4 + 2 = \mathbf{2}$
  - Kiểm tra chéo theo nút quyết định: $CC = P + 1 = 1 + 1 = \mathbf{2}$ (Khớp)
- **Đánh giá tính khả thi:** Không có đường bất khả thi (`2/2` đường đã phủ).

### 3B.8. Hàm `calculateDistanceFee(distanceKm)` (`sidepanel/modules/shipping/calculator.js`, dòng `62–73`)

![CFG calculateDistanceFee](CFG_DIAGRAMS/17_shipping_calculateDistanceFee.png)

- **Tệp sơ đồ:** [PNG](CFG_DIAGRAMS/17_shipping_calculateDistanceFee.png) | [SVG](CFG_DIAGRAMS/17_shipping_calculateDistanceFee.svg)
- **Danh sách nút ($N = 5$):** `63`, `68`, `71`, `72`, `EXIT`.
- **Danh sách cạnh ($E = 5$):** `63 -> 68 (T)`, `63 -> 71 (F)`, `68 -> EXIT`, `71 -> 72`, `72 -> EXIT`.
- **Cấu trúc quyết định ($P = 1$):** 1 câu lệnh `if` duy nhất tại dòng `63–67` kiểm tra miễn phụ phí khoảng cách (`<= 10 km` hoặc không phải số).
- **Tính Độ phức tạp Cyclomatic ($CC$):**
  - Theo công thức cạnh và nút: $CC = E - N + 2 = 5 - 5 + 2 = \mathbf{2}$
  - Kiểm tra chéo theo nút quyết định: $CC = P + 1 = 1 + 1 = \mathbf{2}$ (Khớp)
- **Đánh giá tính khả thi:** Không có đường bất khả thi (`2/2` đường đã phủ).

### 3B.9. Hàm `calculateDoorFee(isDoor)` (`sidepanel/modules/shipping/calculator.js`, dòng `80–82`)

![CFG calculateDoorFee](CFG_DIAGRAMS/18_shipping_calculateDoorFee.png)

- **Tệp sơ đồ:** [PNG](CFG_DIAGRAMS/18_shipping_calculateDoorFee.png) | [SVG](CFG_DIAGRAMS/18_shipping_calculateDoorFee.svg)
- **Danh sách nút ($N = 4$):** `81`, `81T`, `81F`, `EXIT`.
- **Danh sách cạnh ($E = 4$):** `81 -> 81T (T)`, `81 -> 81F (F)`, `81T -> EXIT`, `81F -> EXIT`.
- **Cấu trúc quyết định ($P = 1$):** 1 toán tử ba ngôi `isDoor ? EXTRA_SERVICES.DOOR_DELIVERY_FLAT : 0` tại dòng `81`.
- **Tính Độ phức tạp Cyclomatic ($CC$):**
  - Theo công thức cạnh và nút: $CC = E - N + 2 = 4 - 4 + 2 = \mathbf{2}$
  - Kiểm tra chéo theo nút quyết định: $CC = P + 1 = 1 + 1 = \mathbf{2}$ (Khớp)
- **Đánh giá tính khả thi:** Không có đường bất khả thi (`2/2` đường đã phủ).

### 3B.10. Hàm `calculateCodFee(isCod)` (`sidepanel/modules/shipping/calculator.js`, dòng `90–92`)

![CFG calculateCodFee](CFG_DIAGRAMS/19_shipping_calculateCodFee.png)

- **Tệp sơ đồ:** [PNG](CFG_DIAGRAMS/19_shipping_calculateCodFee.png) | [SVG](CFG_DIAGRAMS/19_shipping_calculateCodFee.svg)
- **Danh sách nút ($N = 4$):** `91`, `91T`, `91F`, `EXIT`.
- **Danh sách cạnh ($E = 4$):** `91 -> 91T (T)`, `91 -> 91F (F)`, `91T -> EXIT`, `91F -> EXIT`.
- **Cấu trúc quyết định ($P = 1$):** 1 toán tử ba ngôi `isCod ? EXTRA_SERVICES.COD_FLAT : 0` tại dòng `91`.
- **Tính Độ phức tạp Cyclomatic ($CC$):**
  - Theo công thức cạnh và nút: $CC = E - N + 2 = 4 - 4 + 2 = \mathbf{2}$
  - Kiểm tra chéo theo nút quyết định: $CC = P + 1 = 1 + 1 = \mathbf{2}$ (Khớp)
- **Đánh giá tính khả thi:** Không có đường bất khả thi (`2/2` đường đã phủ).

### 3B.11. Hàm `calculateInsuranceFee(isInsurance)` (`sidepanel/modules/shipping/calculator.js`, dòng `99–101`)

![CFG calculateInsuranceFee](CFG_DIAGRAMS/20_shipping_calculateInsuranceFee.png)

- **Tệp sơ đồ:** [PNG](CFG_DIAGRAMS/20_shipping_calculateInsuranceFee.png) | [SVG](CFG_DIAGRAMS/20_shipping_calculateInsuranceFee.svg)
- **Danh sách nút ($N = 4$):** `100`, `100T`, `100F`, `EXIT`.
- **Danh sách cạnh ($E = 4$):** `100 -> 100T (T)`, `100 -> 100F (F)`, `100T -> EXIT`, `100F -> EXIT`.
- **Cấu trúc quyết định ($P = 1$):** 1 toán tử ba ngôi `isInsurance ? EXTRA_SERVICES.INSURANCE_FLAT : 0` tại dòng `100`.
- **Tính Độ phức tạp Cyclomatic ($CC$):**
  - Theo công thức cạnh và nút: $CC = E - N + 2 = 4 - 4 + 2 = \mathbf{2}$
  - Kiểm tra chéo theo nút quyết định: $CC = P + 1 = 1 + 1 = \mathbf{2}$ (Khớp)
- **Đánh giá tính khả thi:** Không có đường bất khả thi (`2/2` đường đã phủ).

### 3B.12. Hàm `calculateShippingTotal(params = {})` (`sidepanel/modules/shipping/calculator.js`, dòng `108–182`)

![CFG calculateShippingTotal](CFG_DIAGRAMS/21_shipping_calculateShippingTotal.png)

- **Tệp sơ đồ:** [PNG](CFG_DIAGRAMS/21_shipping_calculateShippingTotal.png) | [SVG](CFG_DIAGRAMS/21_shipping_calculateShippingTotal.svg)
- **Danh sách nút ($N = 6$):** `109-122`, `124`, `125-134`, `137-153`, `155-181`, `EXIT`.
- **Danh sách cạnh ($E = 6$):** `109-122 -> 124`, `124 -> 125-134 (T)`, `124 -> 137-153 (F)`, `125-134 -> EXIT`, `137-153 -> 155-181`, `155-181 -> EXIT`.
- **Cấu trúc quyết định ($P = 1$):** 1 câu lệnh `if` tổng hợp kết quả kiểm tra hợp lệ tại dòng `124` (`!sCheck.valid || !zCheck.valid || !wCheck.valid || !dCheck.valid`).
- **Tính Độ phức tạp Cyclomatic ($CC$):**
  - Theo công thức cạnh và nút: $CC = E - N + 2 = 6 - 6 + 2 = \mathbf{2}$
  - Kiểm tra chéo theo nút quyết định: $CC = P + 1 = 1 + 1 = \mathbf{2}$ (Khớp)
- **Đánh giá tính khả thi:** Không có đường bất khả thi (`2/2` đường độc lập đã phủ).


---

## 4. Bảng Đường cơ sở độc lập (Basis Path Testing)

### Bảng 5a: Các đường độc lập (Basis Paths) — Module `cinema` (32 đường)

| Dòng | Hàm | Path | Dãy nút / dòng code | Kết quả điều kiện (T/F) | Dữ liệu đầu vào | Kết quả mong đợi | Testcase áp dụng | Ghi chú |
| :---: | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `validateSeat` | `P1` | `19 -> 20 -> EXIT` | `19: T` | `seat = "" (hoặc null)` | { valid: false, message: "Vui lòng chọn loại ghế." } | `TC-CINEMA-WB-01` | Thiếu loại ghế (PASS) |
| 2 | `validateSeat` | `P2` | `19 -> 23 -> 24 -> 25 -> EXIT` | `19: F, 24: T` | `seat = "seat_deluxe"` | { valid: false, message: "Loại ghế không hợp lệ." } | `TC-CINEMA-WB-02` | Mã ghế không tồn tại (PASS) |
| 3 | `validateSeat` | `P3` | `19 -> 23 -> 24 -> 28 -> EXIT` | `19: F, 24: F` | `seat = "seat_vip"` | { valid: true, message: "" } | `TC-CINEMA-WB-03` | Loại ghế hợp lệ (PASS) |
| 4 | `validateTicketQuantity` | `P1` | `37 -> 38 -> EXIT` | `37: T` | `rawQty = null` | { valid: false, message: "Vui lòng nhập số lượng vé." } | `TC-CINEMA-WB-04` | Giá trị null / undefined (PASS) |
| 5 | `validateTicketQuantity` | `P2` | `37 -> 41 -> 42 -> 43 -> EXIT` | `37: F, 42: T` | `rawQty = "   "` | { valid: false, message: "Vui lòng nhập số lượng vé." } | `TC-CINEMA-WB-04` | Chuỗi rỗng sau khi cắt khoảng trắng (PASS) |
| 6 | `validateTicketQuantity` | `P3` | `37 -> 41 -> 42 -> 46 -> 47 -> EXIT` | `37: F, 42: F, 46: T` | `rawQty = "2.5"` | { valid: false, message: "Số lượng vé phải là số nguyên." } | `TC-CINEMA-WB-05` | Chứa dấu thập phân (PASS) |
| 7 | `validateTicketQuantity` | `P4` | `37 -> 41 -> 42 -> 46 -> 50 -> 51 -> EXIT` | `37: F, 42: F, 46: F, 50: T` | `rawQty = "abc"` | { valid: false, message: "Số lượng vé không hợp lệ." } | `TC-CINEMA-WB-06` | Sai định dạng chữ số (PASS) |
| 8 | `validateTicketQuantity` | `P5` | `37 -> 41 -> 42 -> 46 -> 50 -> 54 -> 55 -> 56 -> EXIT` | `37: F, 42: F, 46: F, 50: F, 55: T` | `rawQty = "99999999999999999"` | { valid: false, message: "Số lượng vé không hợp lệ." } | `TC-CINEMA-WB-06` | Vượt giới hạn số nguyên an toàn JS (PASS) |
| 9 | `validateTicketQuantity` | `P6` | `37 -> 41 -> 42 -> 46 -> 50 -> 54 -> 55 -> 59 -> 60 -> EXIT` | `37: F, 42: F, 46: F, 50: F, 55: F, 59: T` | `rawQty = "0"` | { valid: false, message: "Số lượng vé phải lớn hơn hoặc bằng 1." } | `TC-CINEMA-WB-07` | Nhỏ hơn biên tối thiểu 1 vé (PASS) |
| 10 | `validateTicketQuantity` | `P7` | `37 -> 41 -> 42 -> 46 -> 50 -> 54 -> 55 -> 59 -> 63 -> 64 -> EXIT` | `37: F, 42: F, 46: F, 50: F, 55: F, 59: F, 63: T` | `rawQty = "11"` | { valid: false, message: "Số lượng vé không được vượt quá 10 vé." } | `TC-CINEMA-WB-07` | Vượt quá tối đa 10 vé (PASS) |
| 11 | `validateTicketQuantity` | `P8` | `37 -> 41 -> 42 -> 46 -> 50 -> 54 -> 55 -> 59 -> 63 -> 67 -> EXIT` | `37: F, 42: F, 46: F, 50: F, 55: F, 59: F, 63: F` | `rawQty = "1"` | { valid: true, value: 1, message: "" } | `TC-CINEMA-WB-08` | Số lượng vé hợp lệ (PASS) |
| 12 | `validateDiscountCode` | `P1` | `20 -> 21 -> EXIT` | `20: T` | `rawCode = null` | { valid: true, code: '', amount: 0, isEmpty: true } | `TC-CINEMA-WB-09` | Bỏ trống mã giảm giá (PASS) |
| 13 | `validateDiscountCode` | `P2` | `20 -> 24 -> 25 -> 26 -> EXIT` | `20: F, 25: T` | `rawCode = "   ", currentSubTotal = 250000` | { valid: true, code: '', amount: 0, isEmpty: true } | `TC-CINEMA-WB-09` | Chuỗi toàn khoảng trắng (PASS) |
| 14 | `validateDiscountCode` | `P3` | `20 -> 24 -> 25 -> 29 -> 30-36 -> EXIT` | `20: F, 25: F, 29: T` | `rawCode = "unknown", currentSubTotal = 300000` | { valid: false, message: "Mã giảm giá không hợp lệ." } | `TC-CINEMA-WB-10` | Mã không có trong danh mục (PASS) |
| 15 | `validateDiscountCode` | `P4` | `20 -> 24 -> 25 -> 29 -> 39 -> 41 -> 43 -> 45 -> 46 -> 47-53 -> EXIT` | `20: F, 25: F, 29: F, 41: F, 45: T, 46: T` | `rawCode = "FIXED50", currentSubTotal = NaN` | { valid: false, message: "Đơn hàng chưa đủ điều kiện áp dụng mã giảm giá." } | `TC-CINEMA-WB-11` | Tạm tính NaN đưa về 0đ -> chưa đủ minOrder (PASS) |
| 16 | `validateDiscountCode` | `P5` | `20 -> 24 -> 25 -> 29 -> 39 -> 41 -> 42 -> 45 -> 46 -> 47-53 -> EXIT` | `20: F, 25: F, 29: F, 41: T, 45: T, 46: T` | `rawCode = "FIXED50", currentSubTotal = 199999` | { valid: false, message: "Đơn hàng chưa đủ điều kiện áp dụng mã giảm giá." } | `TC-CINEMA-WB-11` | Đơn dưới 200.000đ không đủ điều kiện FIXED50 (PASS) |
| 17 | `validateDiscountCode` | `P6` | `20 -> 24 -> 25 -> 29 -> 39 -> 41 -> 42 -> 45 -> 46 -> 56-62 -> EXIT` | `20: F, 25: F, 29: F, 41: T, 45: T, 46: F` | `rawCode = " fixed50 ", currentSubTotal = 200000` | { valid: true, code: "FIXED50", amount: 50000 } | `TC-CINEMA-WB-11` | Đủ điều kiện giảm cố định 50.000đ (PASS) |
| 18 | `validateDiscountCode` | `P7` | `20 -> 24 -> 25 -> 29 -> 39 -> 41 -> 42 -> 45 -> 65 -> 66 -> 67 -> 71-77 -> EXIT` | `20: F, 25: F, 29: F, 41: T, 45: F, 65: T, 67: F` | `rawCode = "CINE10", currentSubTotal = 400000 (và "cine20", 500000)` | CINE10 giảm 40000 (CINE20 giảm 100000) | `TC-CINEMA-WB-12, TC-CINEMA-WB-13` | Giảm % chưa chạm trần; TC-CINEMA-WB-13 FAIL phát hiện BUG-CINEMA-03 (ra 20000) |
| 19 | `validateDiscountCode` | `P8` | `20 -> 24 -> 25 -> 29 -> 39 -> 41 -> 42 -> 45 -> 65 -> 66 -> 67 -> 68 -> 71-77 -> EXIT` | `20: F, 25: F, 29: F, 41: T, 45: F, 65: T, 67: T` | `rawCode = "CINE20", currentSubTotal = 1500000` | { valid: true, code: "CINE20", amount: 200000 } | `TC-CINEMA-WB-12` | Giảm % vượt trần -> gán bằng trần 200.000đ (PASS) |
| 20 | `validateDiscountCode` | `P9` | `20 -> 24 -> 25 -> 29 -> 39 -> 41 -> 42 -> 45 -> 65 -> 80-86 -> EXIT` | `20: F, 25: F, 29: F, 41: T, 45: F, 65: F` | `Không tồn tại dữ liệu đầu vào` | Không thể thực thi | `Không có (Infeasible)` | Đường bất khả thi do DISCOUNTS chỉ có kiểu fixed và percent |
| 21 | `calculateBaseTicketFee` | `P1` | `20 -> 20T -> EXIT` | `20: T` | `seat = "seat_vip", qty = 3 (và "seat_standard", 3)` | 300000 cho VIP (240000 cho ghế thường) | `TC-CINEMA-WB-14, TC-CINEMA-WB-15` | TC-CINEMA-WB-15 FAIL phát hiện BUG-CINEMA-01 (trả về 330000) |
| 22 | `calculateBaseTicketFee` | `P2` | `20 -> 20F -> EXIT` | `20: F` | `seat = "unknown_seat", qty = 4` | 0 | `TC-CINEMA-WB-14` | Mã ghế không có trong RATES trả về 0 (PASS) |
| 23 | `calculateImaxFee` | `P1` | `31 -> 31T -> EXIT` | `31: T` | `isImax = true, qty = 2` | 80000 (40.000đ × 2 vé) | `TC-CINEMA-WB-16` | FAIL phát hiện BUG-CINEMA-02 (thực tế trả về 100000) |
| 24 | `calculateImaxFee` | `P2` | `31 -> 31F -> EXIT` | `31: F` | `isImax = false, qty = 2` | 0 | `TC-CINEMA-WB-16` | Không chọn IMAX trả về 0 (PASS) |
| 25 | `calculateComboFee` | `P1` | `40 -> 40T -> EXIT` | `40: T` | `isCombo = true` | 70000 | `TC-CINEMA-WB-17` | Có chọn Combo bắp nước (PASS) |
| 26 | `calculateComboFee` | `P2` | `40 -> 40F -> EXIT` | `40: F` | `isCombo = false` | 0 | `TC-CINEMA-WB-17` | Không chọn Combo bắp nước (PASS) |
| 27 | `calculateStudentDiscount` | `P1` | `51 -> 51T -> EXIT` | `51: T` | `isStudent = true, baseFee = 360000, seat = "seat_sweetbox"` | 0 | `TC-CINEMA-WB-17` | Ghế Sweetbox không được giảm giá HSSV (PASS) |
| 28 | `calculateStudentDiscount` | `P2` | `51 -> 52 -> 52T -> EXIT` | `51: F, 52: T` | `isStudent = true, baseFee = 160000, seat = "seat_standard"` | 32000 | `TC-CINEMA-WB-17` | Ghế thường có HSSV được giảm 20% (PASS) |
| 29 | `calculateStudentDiscount` | `P3` | `51 -> 52 -> 52F -> EXIT` | `51: F, 52: F` | `isStudent = false, baseFee = 160000, seat = "seat_standard"` | 0 | `TC-CINEMA-WB-17` | Ghế thường nhưng không bật HSSV (PASS) |
| 30 | `calculateSubTotal` | `P1` | `61-68 -> 70 -> EXIT` | `Không có` | `{ seat: "seat_standard", qty: 2, isImax: false, isCombo: true, isStudent: true }` | 198000 | `TC-CINEMA-WB-18` | Tính tạm tính tuần tự (PASS) |
| 31 | `calculateBookingTotal` | `P1` | `86-95 -> 96 -> 96F -> 97 -> 99-107 -> EXIT` | `96: F` | `{ seat: "seat_standard", qty: 1, discountAmount: undefined }` | { discountAmount: 0, finalPayment: 80000 } | `TC-CINEMA-WB-19` | Không truyền tiền giảm -> mặc định 0đ (PASS) |
| 32 | `calculateBookingTotal` | `P2` | `86-95 -> 96 -> 96T -> 97 -> 99-107 -> EXIT` | `96: T` | `{ seat: "seat_vip", qty: 2, isImax: true, isCombo: true, isStudent: true, discountAmount: 31000 }` | { baseFee: 200000, imaxFee: 80000, finalPayment: 279000 } | `TC-CINEMA-WB-19, TC-CINEMA-WB-20` | TC-CINEMA-WB-19 PASS (chặn âm 0đ); TC-CINEMA-WB-20 FAIL phát hiện BUG-CINEMA-01 & 02 |


### Bảng 5b: Các đường độc lập (Basis Paths) — Module `shipping` (36 đường)

| Dòng | Hàm | Path | Dãy nút / dòng code | Kết quả điều kiện (T/F) | Dữ liệu đầu vào | Kết quả mong đợi | Testcase áp dụng | Ghi chú |
| :---: | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `validateService` | `P1` | `21 -> 22 -> EXIT` | `21: T` | `serviceId = "" (hoặc null)` | { valid: false, error: "Vui lòng chọn loại dịch vụ vận chuyển.", service: null } | `TC-SHIPPING-WB-01` | Chưa chọn dịch vụ (PASS) |
| 2 | `validateService` | `P2` | `21 -> 25 -> 26 -> 27 -> EXIT` | `21: F, 26: T` | `serviceId = "drone"` | { valid: false, error: "Loại dịch vụ vận chuyển không hợp lệ.", service: null } | `TC-SHIPPING-WB-02` | Mã dịch vụ không tồn tại (PASS) |
| 3 | `validateService` | `P3` | `21 -> 25 -> 26 -> 30 -> EXIT` | `21: F, 26: F` | `serviceId = "  express  "` | { valid: true, error: "", service: SERVICES.express } | `TC-SHIPPING-WB-02` | Dịch vụ hợp lệ (PASS) |
| 4 | `validateZone` | `P1` | `39 -> 40 -> EXIT` | `39: T` | `zoneId = undefined` | { valid: false, error: "Vui lòng chọn khu vực gửi hàng.", zone: null } | `TC-SHIPPING-WB-03` | Chưa chọn khu vực (PASS) |
| 5 | `validateZone` | `P2` | `39 -> 43 -> 44 -> 45 -> EXIT` | `39: F, 44: T` | `zoneId = "international"` | { valid: false, error: "Khu vực gửi hàng không hợp lệ.", zone: null } | `TC-SHIPPING-WB-03` | Mã khu vực không tồn tại (PASS) |
| 6 | `validateZone` | `P3` | `39 -> 43 -> 44 -> 48 -> EXIT` | `39: F, 44: F` | `zoneId = " inner_city "` | { valid: true, error: "", zone: ZONES.inner_city } | `TC-SHIPPING-WB-04` | Khu vực hợp lệ (PASS) |
| 7 | `validateWeight` | `P1` | `57 -> 58 -> EXIT` | `57: T` | `rawWeight = null` | { valid: false, error: "Vui lòng nhập khối lượng hàng hóa.", value: null } | `TC-SHIPPING-WB-05` | Giá trị null / undefined (PASS) |
| 8 | `validateWeight` | `P2` | `57 -> 61 -> 63 -> 64 -> EXIT` | `57: F, 63: T` | `rawWeight = "   "` | { valid: false, error: "Vui lòng nhập khối lượng hàng hóa.", value: null } | `TC-SHIPPING-WB-05` | Chuỗi rỗng / khoảng trắng (PASS) |
| 9 | `validateWeight` | `P3` | `57 -> 61 -> 63 -> 67 -> 68 -> EXIT` | `57: F, 63: F, 67: T` | `rawWeight = "2,5"` | { valid: false, error: "Khối lượng hàng hóa không hợp lệ.", value: null } | `TC-SHIPPING-WB-06` | Sai định dạng thập phân hoặc có khoảng trắng (PASS) |
| 10 | `validateWeight` | `P4` | `57 -> 61 -> 63 -> 67 -> 71 -> 72 -> 73 -> EXIT` | `57: F, 63: F, 67: F, 72: T` | `rawWeight = "9".repeat(310)` | { valid: false, error: "Khối lượng hàng hóa không hợp lệ.", value: null } | `TC-SHIPPING-WB-06` | Tràn thành Infinity không hữu hạn (PASS) |
| 11 | `validateWeight` | `P5` | `57 -> 61 -> 63 -> 67 -> 71 -> 72 -> 76 -> 77 -> EXIT` | `57: F, 63: F, 67: F, 72: F, 76: T` | `rawWeight = "0"` | { valid: false, error: "Khối lượng hàng hóa phải lớn hơn hoặc bằng 0.1 kg.", value: null } | `TC-SHIPPING-WB-07` | Nhỏ hơn biên dưới 0.1 kg (PASS) |
| 12 | `validateWeight` | `P6` | `57 -> 61 -> 63 -> 67 -> 71 -> 72 -> 76 -> 80 -> 81 -> EXIT` | `57: F, 63: F, 67: F, 72: F, 76: F, 80: T` | `rawWeight = "100.01"` | { valid: false, error: "Khối lượng hàng hóa không được vượt quá 100 kg.", value: null } | `TC-SHIPPING-WB-07` | Lớn hơn biên trên 100 kg (PASS) |
| 13 | `validateWeight` | `P7` | `57 -> 61 -> 63 -> 67 -> 71 -> 72 -> 76 -> 80 -> 84 -> EXIT` | `57: F, 63: F, 67: F, 72: F, 76: F, 80: F` | `rawWeight = "2.75"` | { valid: true, error: "", value: 2.75 } | `TC-SHIPPING-WB-08` | Khối lượng hợp lệ (PASS) |
| 14 | `validateDistance` | `P1` | `93 -> 94 -> EXIT` | `93: T` | `rawDistance = null` | { valid: true, error: "", value: 0, isProvided: false } | `TC-SHIPPING-WB-09` | Không nhập khoảng cách (tùy chọn -> 0 km, PASS) |
| 15 | `validateDistance` | `P2` | `93 -> 97 -> 99 -> 100 -> EXIT` | `93: F, 99: T` | `rawDistance = "   "` | { valid: true, error: "", value: 0, isProvided: false } | `TC-SHIPPING-WB-09` | Chuỗi rỗng coi như không nhập (PASS) |
| 16 | `validateDistance` | `P3` | `93 -> 97 -> 99 -> 103 -> 104-109 -> EXIT` | `93: F, 99: F, 103: T` | `rawDistance = "10 km"` | { valid: false, error: "Khoảng cách vận chuyển không hợp lệ.", isProvided: true } | `TC-SHIPPING-WB-10` | Sai định dạng số (PASS) |
| 17 | `validateDistance` | `P4` | `93 -> 97 -> 99 -> 103 -> 112 -> 113 -> 114-119 -> EXIT` | `93: F, 99: F, 103: F, 113: T` | `rawDistance = "9".repeat(310)` | { valid: false, error: "Khoảng cách vận chuyển không hợp lệ.", isProvided: true } | `TC-SHIPPING-WB-10` | Tràn thành Infinity không hữu hạn (PASS) |
| 18 | `validateDistance` | `P5` | `93 -> 97 -> 99 -> 103 -> 112 -> 113 -> 122 -> 123-128 -> EXIT` | `93: F, 99: F, 103: F, 113: F, 122: T` | `rawDistance = "-0.1"` | { valid: false, error: "Khoảng cách vận chuyển phải lớn hơn hoặc bằng 0 km." } | `TC-SHIPPING-WB-11` | Khoảng cách âm (PASS) |
| 19 | `validateDistance` | `P6` | `93 -> 97 -> 99 -> 103 -> 112 -> 113 -> 122 -> 131 -> 132-137 -> EXIT` | `93: F, 99: F, 103: F, 113: F, 122: F, 131: T` | `rawDistance = "2000.1"` | { valid: false, error: "Khoảng cách vận chuyển không được vượt quá 2000 km." } | `TC-SHIPPING-WB-11` | Vượt biên tối đa 2000 km (PASS) |
| 20 | `validateDistance` | `P7` | `93 -> 97 -> 99 -> 103 -> 112 -> 113 -> 122 -> 131 -> 140 -> EXIT` | `93: F, 99: F, 103: F, 113: F, 122: F, 131: F` | `rawDistance = "0" (hoặc 2000)` | { valid: true, error: "", value: 0, isProvided: true } | `TC-SHIPPING-WB-11` | Khoảng cách hợp lệ (PASS) |
| 21 | `calculateBaseFee` | `P1` | `26 -> 26T -> EXIT` | `26: T` | `service = SERVICES.standard` | 20000 | `TC-SHIPPING-WB-12` | Có đối tượng dịch vụ hợp lệ (PASS) |
| 22 | `calculateBaseFee` | `P2` | `26 -> 26F -> EXIT` | `26: F` | `service = null` | 0 | `TC-SHIPPING-WB-12` | Đối tượng rỗng trả về 0 (PASS) |
| 23 | `calculateWeightFee` | `P1` | `36 -> 41 -> EXIT` | `36: T` | `weightKg = 2 (hoặc 0, NaN)` | 0 | `TC-SHIPPING-WB-13` | Từ 2 kg trở xuống được miễn phụ phí (PASS) |
| 24 | `calculateWeightFee` | `P2` | `36 -> 44 -> 45 -> EXIT` | `36: F` | `weightKg = 5` | 15000 (vượt 3 kg × 5.000đ) | `TC-SHIPPING-WB-14` | FAIL phát hiện BUG-SHIPPING-01 (thực tế trả về 21000) |
| 25 | `calculateZoneFee` | `P1` | `54 -> 54T -> EXIT` | `54: T` | `zone = ZONES.inter_province` | 30000 | `TC-SHIPPING-WB-12` | Có khu vực hợp lệ (PASS) |
| 26 | `calculateZoneFee` | `P2` | `54 -> 54F -> EXIT` | `54: F` | `zone = undefined` | 0 | `TC-SHIPPING-WB-12` | Khu vực rỗng trả về 0 (PASS) |
| 27 | `calculateDistanceFee` | `P1` | `63 -> 68 -> EXIT` | `63: T` | `distanceKm = 10` | 0 | `TC-SHIPPING-WB-15` | Từ 10 km trở xuống được miễn phụ phí (PASS) |
| 28 | `calculateDistanceFee` | `P2` | `63 -> 71 -> 72 -> EXIT` | `63: F` | `distanceKm = 15 (hoặc 10.1)` | 10000 (với 15 km) | `TC-SHIPPING-WB-15` | Vượt 10 km tính 2.000đ/km làm tròn lên (PASS) |
| 29 | `calculateDoorFee` | `P1` | `81 -> 81T -> EXIT` | `81: T` | `isDoor = true` | 15000 | `TC-SHIPPING-WB-16` | Có chọn giao hàng tận nơi (PASS) |
| 30 | `calculateDoorFee` | `P2` | `81 -> 81F -> EXIT` | `81: F` | `isDoor = false` | 0 | `TC-SHIPPING-WB-16` | Không chọn giao hàng tận nơi (PASS) |
| 31 | `calculateCodFee` | `P1` | `91 -> 91T -> EXIT` | `91: T` | `isCod = true` | 15000 | `TC-SHIPPING-WB-17` | FAIL phát hiện BUG-SHIPPING-02 (thực tế trả về 20000) |
| 32 | `calculateCodFee` | `P2` | `91 -> 91F -> EXIT` | `91: F` | `isCod = false` | 0 | `TC-SHIPPING-WB-17` | Không chọn thu hộ COD (PASS) |
| 33 | `calculateInsuranceFee` | `P1` | `100 -> 100T -> EXIT` | `100: T` | `isInsurance = true` | 25000 | `TC-SHIPPING-WB-16` | Có chọn bảo hiểm hàng hóa (PASS) |
| 34 | `calculateInsuranceFee` | `P2` | `100 -> 100F -> EXIT` | `100: F` | `isInsurance = false` | 0 | `TC-SHIPPING-WB-16` | Không chọn bảo hiểm hàng hóa (PASS) |
| 35 | `calculateShippingTotal` | `P1` | `109-122 -> 124 -> 125-134 -> EXIT` | `124: T` | `params = {} (hoặc thiếu khu vực / khối lượng / sai khoảng cách)` | { valid: false, errors: {...}, data: null } | `TC-SHIPPING-WB-18` | Dữ liệu đầu vào không hợp lệ -> trả về lỗi (PASS) |
| 36 | `calculateShippingTotal` | `P2` | `109-122 -> 124 -> 137-153 -> 155-181 -> EXIT` | `124: F` | `{ serviceId: "fast", zoneId: "suburban", weight: "2", isDoor: true, isInsurance: true }` | { valid: true, data: { totalPayment: 90000 } } | `TC-SHIPPING-WB-19, TC-SHIPPING-WB-20` | TC-SHIPPING-WB-19 PASS; TC-SHIPPING-WB-20 FAIL phát hiện BUG-SHIPPING-01 & 02 |


---

## 5. Kiểm thử Điều kiện kết hợp (Compound Condition Testing — Tách riêng)

Các câu lệnh `if` hoặc toán tử `? :` chứa phép nối `&&` / `||` được kiểm tra riêng về mặt tổ hợp điều kiện con như sau:

| STT | Module & Hàm | Dòng | Biểu thức điều kiện kết hợp | Các trường hợp con đã kiểm tra trong Testcase | Trường hợp chưa phủ / Bất khả thi | Testcase áp dụng |
| :---: | :--- | :---: | :--- | :--- | :--- | :--- |
| 1 | `cinema` — `validateSeat` | `19` | `typeof seat !== "string" \|\| seat.trim() === ""` | `(T, -)` với `null`, `123`; `(F, T)` với `""`, `"   "`; `(F, F)` với `"seat_vip"` | Đã phủ đủ 3 trường hợp ngắn mạch | `TC-CINEMA-WB-01`, `03` |
| 2 | `cinema` — `validateTicketQuantity` | `37` | `rawQty === undefined \|\| rawQty === null` | `(T, -)` với `undefined`; `(F, T)` với `null`; `(F, F)` với `"1"` | Đã phủ đủ 3 trường hợp ngắn mạch | `TC-CINEMA-WB-04`, `08` |
| 3 | `cinema` — `validateTicketQuantity` | `46` | `str.includes(".") \|\| str.includes(",")` | `(T, -)` với `"2.5"`; `(F, T)` với `"3,0"`; `(F, F)` với `"5"` | Đã phủ đủ 3 trường hợp ngắn mạch | `TC-CINEMA-WB-05`, `08` |
| 4 | `cinema` — `validateDiscountCode` | `20` | `rawCode === null \|\| rawCode === undefined` | `(T, -)` với `null`; `(F, T)` với `undefined`; `(F, F)` với `"FIXED50"` | Đã phủ đủ 3 trường hợp ngắn mạch | `TC-CINEMA-WB-09`, `11` |
| 5 | `cinema` — `validateDiscountCode` | `41` | `typeof currentSubTotal === "number" && !Number.isNaN(currentSubTotal)` | `(T, T)` với `200000`; `(T, F)` với `NaN` (vì `typeof NaN === "number"` là `true`) | **Chưa phủ `(F, -)`** (ví dụ truyền chuỗi `"abc"` cho `currentSubTotal`) trong bộ Unit Test hiện có | `TC-CINEMA-WB-11` |
| 6 | `cinema` — `validateDiscountCode` | `67` | `discountRule.max && calcDiscount > discountRule.max` | `(T, F)` với `("cine20", 500000)`; `(T, T)` với `("CINE20", 1500000)` | **`(F, -)` bất khả thi** vì cả `CINE10` và `CINE20` trong `DISCOUNTS` đều có `max > 0` | `TC-CINEMA-WB-12` |
| 7 | `shipping` — `validateService` | `21` | `typeof serviceId !== "string" \|\| serviceId.trim() === ""` | `(T, -)` với `null`, `123`; `(F, T)` với `""`, `"   "`; `(F, F)` với `"express"` | Đã phủ đủ 3 trường hợp ngắn mạch | `TC-SHIPPING-WB-01`, `02` |
| 8 | `shipping` — `validateZone` | `39` | `typeof zoneId !== "string" \|\| zoneId.trim() === ""` | `(T, -)` với `undefined`; `(F, T)` với `"   "`; `(F, F)` với `"suburban"` | Đã phủ đủ 3 trường hợp ngắn mạch | `TC-SHIPPING-WB-03`, `04` |
| 9 | `shipping` — `validateWeight` | `57` | `rawWeight === null \|\| rawWeight === undefined` | `(T, -)` với `null`; `(F, T)` với `undefined`; `(F, F)` với `"1"` | Đã phủ đủ 3 trường hợp ngắn mạch | `TC-SHIPPING-WB-05`, `08` |
| 10 | `shipping` — `validateWeight` | `67` | `/\s/.test(str) \|\| !DECIMAL_REGEX.test(str)` | `(T, -)` với `" 2.5"`; `(F, T)` với `"2,5"`, `"abc"`; `(F, F)` với `"2.75"` | Đã phủ đủ 3 trường hợp ngắn mạch | `TC-SHIPPING-WB-06`, `08` |
| 11 | `shipping` — `validateDistance` | `93` | `rawDistance === null \|\| rawDistance === undefined` | `(T, -)` với `null`; `(F, T)` với `undefined`; `(F, F)` với `"0"` | Đã phủ đủ 3 trường hợp ngắn mạch | `TC-SHIPPING-WB-09`, `11` |
| 12 | `shipping` — `validateDistance` | `103` | `/\s/.test(str) \|\| !DECIMAL_REGEX.test(str)` | `(T, -)` với `"10 km"`; `(F, T)` với `"10,5"`; `(F, F)` với `"0"` | Đã phủ đủ 3 trường hợp ngắn mạch | `TC-SHIPPING-WB-10`, `11` |
| 13 | `shipping` — `calculateWeightFee` | `36–40` | `typeof weightKg !== "number" \|\| Number.isNaN(weightKg) \|\| weightKg <= 2` | `(T, -, -)` với `"5"`; `(F, T, -)` với `NaN`; `(F, F, T)` với `2`; `(F, F, F)` với `5` | Đã phủ đủ cả 4 trường hợp ngắn mạch | `TC-SHIPPING-WB-13`, `14` |
| 14 | `shipping` — `calculateDistanceFee` | `63–67` | `typeof distanceKm !== "number" \|\| Number.isNaN(distanceKm) \|\| distanceKm <= 10` | `(T, -, -)` với `"15"`; `(F, T, -)` với `NaN`; `(F, F, T)` với `10`; `(F, F, F)` với `15` | Đã phủ đủ cả 4 trường hợp ngắn mạch | `TC-SHIPPING-WB-15` |
| 15 | `shipping` — `calculateShippingTotal` | `124` | `!sCheck.valid \|\| !zCheck.valid \|\| !wCheck.valid \|\| !dCheck.valid` | `(T,-,-,-)` thiếu service; `(F,T,-,-)` thiếu zone; `(F,F,T,-)` thiếu weight; `(F,F,F,T)` sai distance; `(F,F,F,F)` hợp lệ | Đã phủ đủ cả 5 trường hợp ngắn mạch | `TC-SHIPPING-WB-18`, `19` |

---

## 6. Tổng hợp Ma trận Độ phủ & Phân loại Bằng chứng

| Nhóm tệp / Hàm | Câu lệnh (Measured V8) | Nhánh cấp lệnh (Measured V8) | Đường cơ sở khả thi (Manually Mapped) | Chưa phủ / Bất khả thi ( Trung thực ) |
| :--- | :---: | :---: | :---: | :--- |
| `cinema/validation.js` (2 hàm) | `23 / 23 (100%)` | `18 / 18 (100%)` | `11 / 11 (100%)` | Không có |
| `cinema/discount.js` (1 hàm) | `20 / 21 (95.24%)` | `15 / 16 (93.75%)` | `8 / 8 khả thi` (`8 / 9` tổng $CC$) | Đường `P9` (dòng `80–86`) bất khả thi; điều kiện con `typeof !== 'number'` dòng `41` chưa phủ |
| `cinema/calculator.js` (6 hàm) | `18 / 18 (100%)` | `12 / 12 (100%)` | `12 / 12 (100%)` | Không có (phát hiện `BUG-CINEMA-01`, `BUG-CINEMA-02`) |
| `shipping/validation.js` (4 hàm) | `44 / 44 (100%)` | `32 / 32 (100%)` | `20 / 20 (100%)` | Không có |
| `shipping/calculator.js` (8 hàm) | `33 / 33 (100%)` | `16 / 16 (100%)` | `16 / 16 (100%)` | Không có (phát hiện `BUG-SHIPPING-01`, `BUG-SHIPPING-02`) |
| `cinema/cinema.js` & `shipping/shipping.js` (DOM UI) | *Unverified* (không xuất `module.exports`) | *Unverified* (chưa đo V8 trên trình duyệt) | Kiểm thử chức năng qua 40 ca Black-Box UI | Đã kiểm chứng hành vi hiển thị, ẩn hóa đơn và Reset trên Side Panel thật |
