# PHÂN TÍCH KIỂM THỬ HỘP TRẮNG (WHITE-BOX TESTING ANALYSIS)

**Dự án:** Multi Fee Calculator (Bee Tools)  
**Phạm vi:** Module `cinema` (`sidepanel/modules/cinema/`) & Module `shipping` (`sidepanel/modules/shipping/`)  
**Phương pháp áp dụng:** Statement Testing, Branch/Decision Testing, Compound Condition Testing, McCabe Cyclomatic Complexity $V(G)$, Basis Path Testing và Unit Testing cấp hàm bằng `@playwright/test`.

---

## 1. Quy ước tính Độ phức tạp Cyclomatic $V(G)$ cho Điều kiện phức (Counting Convention)

Để đảm bảo tính minh bạch toán học theo chuẩn kiểm thử phần mềm (ISTQB Advanced Technical Test Analyst & McCabe 1976), tài liệu này nêu rõ **hai quy ước** và sử dụng **Quy ước 2 (Expanded Atomic-Predicate CFG)** làm chuẩn chính để liệt kê đường cơ sở (Basis Paths):

1. **Quy ước cấp câu lệnh rẽ nhánh — Decision-level $V_{\text{decision}}(G) = D + 1$:**  
   Mỗi cấu trúc điều khiển rẽ nhánh (`if`, toán tử ba ngôi `? :`, hoặc toán tử mặc định ngắn mạch `||` trong biểu thức trả về) được tính là 1 nút quyết định $D$, không tách nhỏ các toán hạng bên trong `&&` / `||`.
2. **Quy ước tách vị từ nguyên tử ngắn mạch — Predicate-level (Expanded CFG) $V(G) = E - N + 2 = P + 1$:**  
   Trong JavaScript, các toán tử logic `&&` và `||` thực thi theo cơ chế **ngắn mạch (short-circuit evaluation)**, tạo ra các cạnh rẽ nhánh thực sự trên Đồ thị dòng điều khiển (CFG). Do đó:
   - Mỗi điều kiện đơn trong `if (A || B)` hoặc `if (A && B)` được tách thành 2 nút vị từ nguyên tử liên tiếp ($P = 2$).
   - Công thức đồ thị thỏa mãn đồng nhất thức Euler:
     $$V(G) = E - N + 2 = P + 1$$
     trong đó $N$ là tổng số nút trên CFG mở rộng (tính cả nút `EXIT` hợp nhất), $E$ là tổng số cạnh có hướng, và $P$ là tổng số vị từ nguyên tử quyết định luồng đi.
   - Tham số mặc định ở chữ ký hàm (ví dụ `currentSubTotal = 0` tại `discount.js:19`, `params = {}` tại `shipping/calculator.js:108`) được kiểm thử đầy đủ trong Unit Test nhưng không tính vào $P$ thân hàm để giữ CFG thân hàm nhất quán; các trường hợp truyền `undefined` vẫn được phủ riêng.

---

## 2. Độ phức tạp Cyclomatic (Bảng 4a & Bảng 4b)

### Bảng 4a: Cyclomatic Complexity — Module `cinema`

| STT | Tệp nguồn | Tên hàm | Dòng mã thực tế | Số nút $N$ | Số cạnh $E$ | Số quyết định $D$ ($D+1$) | Số vị từ nguyên tử $P$ | $V(G) = E - N + 2 = P + 1$ | Số đường khả thi / Tổng $V(G)$ | Test Case ID ánh xạ |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | `cinema/validation.js` | `validateSeat(seat)` | `18–29` | 7 | 9 | 2 (`3`) | 3 | **4** | `4 / 4` | `TC-CINEMA-WB-01`..`03` |
| 2 | `cinema/validation.js` | `validateTicketQuantity(rawQty)` | `36–68` | 18 | 26 | 7 (`8`) | 9 | **10** | `10 / 10` | `TC-CINEMA-WB-04`..`08` |
| 3 | `cinema/discount.js` | `validateDiscountCode(rawCode, currentSubTotal)` | `19–87` | 22 | 32 | 8 (`9`) | 11 | **12** | `10 / 12`* | `TC-CINEMA-WB-09`..`13` |
| 4 | `cinema/calculator.js` | `calculateBaseTicketFee(seat, qty)` | `19–21` | 4 | 4 | 1 (`2`) | 1 | **2** | `2 / 2` | `TC-CINEMA-WB-14`, `15` |
| 5 | `cinema/calculator.js` | `calculateImaxFee(isImax, qty)` | `30–32` | 4 | 4 | 1 (`2`) | 1 | **2** | `2 / 2` | `TC-CINEMA-WB-16` |
| 6 | `cinema/calculator.js` | `calculateComboFee(isCombo)` | `39–41` | 4 | 4 | 1 (`2`) | 1 | **2** | `2 / 2` | `TC-CINEMA-WB-17` |
| 7 | `cinema/calculator.js` | `calculateStudentDiscount(isStudent, baseFee, seat)` | `50–53` | 6 | 7 | 2 (`3`) | 2 | **3** | `3 / 3` | `TC-CINEMA-WB-17` |
| 8 | `cinema/calculator.js` | `calculateSubTotal(params)` | `60–71` | 2 | 1 | 0 (`1`) | 0 | **1** | `1 / 1` | `TC-CINEMA-WB-18` |
| 9 | `cinema/calculator.js` | `calculateBookingTotal(params)` | `78–108` | 4 | 4 | 1 (`2`) | 1 | **2** | `2 / 2` | `TC-CINEMA-WB-19`, `20` |
| **Tổng** | **3 tệp logic** | **9 hàm xuất khẩu** | — | — | — | — | **29** | **38** | **36 / 38 (94.74%)** | `TC-CINEMA-WB-01`..`20` |

> *Giải trình 2 đường cơ sở bất khả thi (`*`) trong `validateDiscountCode` (`cinema/discount.js`):*
> 1. **Nhánh fallback dòng `80–86`** (`discountRule.type !== "fixed" && discountRule.type !== "percent"`): Trong `cinema/constants.js:29-34`, cả 3 mã trong `DISCOUNTS` (`CINE10`, `CINE20`, `FIXED50`) đều có `type` là `"percent"` hoặc `"fixed"`. Nếu không can thiệp sửa mã nguồn/hằng số (bị cấm theo `QA_RULES.md`), nhánh dòng `80–86` là **đường dẫn chết phòng thủ (defensive unreachable path)**.
> 2. **Nhánh ngắn mạch `discountRule.max` falsy dòng `67a`**: Cả 2 mã `"percent"` hiện hữu (`CINE10.max = 100000`, `CINE20.max = 200000`) đều có `max > 0`, nên vị từ `Boolean(discountRule.max)` luôn nhận `true`.

---

### Bảng 4b: Cyclomatic Complexity — Module `shipping`

| STT | Tệp nguồn | Tên hàm | Dòng mã thực tế | Số nút $N$ | Số cạnh $E$ | Số quyết định $D$ ($D+1$) | Số vị từ nguyên tử $P$ | $V(G) = E - N + 2 = P + 1$ | Số đường khả thi / Tổng $V(G)$ | Test Case ID ánh xạ |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | `shipping/validation.js` | `validateService(serviceId)` | `20–31` | 7 | 9 | 2 (`3`) | 3 | **4** | `4 / 4` | `TC-SHIPPING-WB-01`, `02` |
| 2 | `shipping/validation.js` | `validateZone(zoneId)` | `38–49` | 7 | 9 | 2 (`3`) | 3 | **4** | `4 / 4` | `TC-SHIPPING-WB-03`, `04` |
| 3 | `shipping/validation.js` | `validateWeight(rawWeight)` | `56–85` | 16 | 23 | 6 (`7`) | 8 | **9** | `9 / 9` | `TC-SHIPPING-WB-05`..`08` |
| 4 | `shipping/validation.js` | `validateDistance(rawDistance)` | `92–141` | 16 | 23 | 6 (`7`) | 8 | **9** | `9 / 9` | `TC-SHIPPING-WB-09`..`11` |
| 5 | `shipping/calculator.js` | `calculateBaseFee(service)` | `25–27` | 4 | 4 | 1 (`2`) | 1 | **2** | `2 / 2` | `TC-SHIPPING-WB-12` |
| 6 | `shipping/calculator.js` | `calculateWeightFee(weightKg)` | `35–46` | 6 | 8 | 1 (`2`) | 3 | **4** | `4 / 4` | `TC-SHIPPING-WB-13`, `14` |
| 7 | `shipping/calculator.js` | `calculateZoneFee(zone)` | `53–55` | 4 | 4 | 1 (`2`) | 1 | **2** | `2 / 2` | `TC-SHIPPING-WB-12` |
| 8 | `shipping/calculator.js` | `calculateDistanceFee(distanceKm)` | `62–73` | 6 | 8 | 1 (`2`) | 3 | **4** | `4 / 4` | `TC-SHIPPING-WB-15` |
| 9 | `shipping/calculator.js` | `calculateDoorFee(isDoor)` | `80–82` | 4 | 4 | 1 (`2`) | 1 | **2** | `2 / 2` | `TC-SHIPPING-WB-16` |
| 10 | `shipping/calculator.js` | `calculateCodFee(isCod)` | `90–92` | 4 | 4 | 1 (`2`) | 1 | **2** | `2 / 2` | `TC-SHIPPING-WB-17` |
| 11 | `shipping/calculator.js` | `calculateInsuranceFee(isInsurance)` | `99–101` | 4 | 4 | 1 (`2`) | 1 | **2** | `2 / 2` | `TC-SHIPPING-WB-16` |
| 12 | `shipping/calculator.js` | `calculateShippingTotal(params)` | `108–182` | 8 | 11 | 1 (`2`) | 4 | **5** | `5 / 5` | `TC-SHIPPING-WB-18`..`20` |
| **Tổng** | **2 tệp logic** | **12 hàm xuất khẩu** | — | — | — | — | **37** | **49** | **49 / 49 (100%)** | `TC-SHIPPING-WB-01`..`20` |

> *Điểm nhấn kỹ thuật ở `validateWeight` (dòng `72`) và `validateDistance` (dòng `113`):*  
> Thoạt nhìn nhánh `if (!Number.isFinite(num))` sau `DECIMAL_REGEX = /^[+-]?\d+(\.\d+)?$/` dễ bị nhầm là bất khả thi (vì `"Infinity"` hay `"NaN"` đã bị chặn bởi regex ở dòng `67`/`103`). Tuy nhiên, chuỗi toàn chữ số dài 310 ký tự (`"9".repeat(310)`) vượt qua `DECIMAL_REGEX` hợp lệ nhưng vượt `Number.MAX_VALUE` ($\approx 1.79 \times 10^{308}$), khiến `Number(str)` trả về `Infinity` và kích hoạt chính xác nhánh `!Number.isFinite(num) === true`. Cả hai nhánh này đã được kiểm chứng thực tế tại `TC-SHIPPING-WB-06` và `TC-SHIPPING-WB-10`.

---

## 3. Liệt kê Đường cơ sở — Basis Paths (Bảng 5a & Bảng 5b)

### Bảng 5a: Basis Paths — Module `cinema`

| Mã đường | Hàm mục tiêu (`file:lines`) | Chuỗi nút / Điều kiện trên CFG | Tính khả thi | Dữ liệu kiểm thử | Test Case ID |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `BP-CIN-01` | `validateSeat` (`validation.js:18-29`) | `L19a(T: typeof !== 'string') -> L20(SEAT_REQUIRED)` | Khả thi | `null`, `123` | `TC-CINEMA-WB-01` |
| `BP-CIN-02` | `validateSeat` (`validation.js:18-29`) | `L19a(F) -> L19b(T: trim === '') -> L20(SEAT_REQUIRED)` | Khả thi | `""`, `"   "` | `TC-CINEMA-WB-01` |
| `BP-CIN-03` | `validateSeat` (`validation.js:18-29`) | `L19a(F) -> L19b(F) -> L24(T: !hasOwnProperty) -> L25(SEAT_INVALID)` | Khả thi | `"seat_deluxe"`, `"toString"` | `TC-CINEMA-WB-02` |
| `BP-CIN-04` | `validateSeat` (`validation.js:18-29`) | `L19a(F) -> L19b(F) -> L24(F) -> L28(valid: true)` | Khả thi | `"  seat_standard  "`, `"seat_vip"` | `TC-CINEMA-WB-03` |
| `BP-CIN-05` | `validateTicketQuantity` (`validation.js:36-68`) | `L37a(T: rawQty === undefined) -> L38(QTY_REQUIRED)` | Khả thi | `undefined` | `TC-CINEMA-WB-04` |
| `BP-CIN-06` | `validateTicketQuantity` (`validation.js:36-68`) | `L37a(F) -> L37b(T: rawQty === null) -> L38(QTY_REQUIRED)` | Khả thi | `null` | `TC-CINEMA-WB-04` |
| `BP-CIN-07` | `validateTicketQuantity` (`validation.js:36-68`) | `L37(F) -> L42(T: str === '') -> L43(QTY_REQUIRED)` | Khả thi | `"   "` | `TC-CINEMA-WB-04` |
| `BP-CIN-08` | `validateTicketQuantity` (`validation.js:36-68`) | `... -> L46a(T: includes('.')) -> L47(QTY_INTEGER)` | Khả thi | `"2.5"` | `TC-CINEMA-WB-05` |
| `BP-CIN-09` | `validateTicketQuantity` (`validation.js:36-68`) | `... -> L46a(F) -> L46b(T: includes(',')) -> L47(QTY_INTEGER)` | Khả thi | `"3,0"` | `TC-CINEMA-WB-05` |
| `BP-CIN-10` | `validateTicketQuantity` (`validation.js:36-68`) | `... -> L50(T: !/^[+-]?\d+$/) -> L51(QTY_INVALID)` | Khả thi | `"abc"`, `"1 2"` | `TC-CINEMA-WB-06` |
| `BP-CIN-11` | `validateTicketQuantity` (`validation.js:36-68`) | `... -> L50(F) -> L55(T: !isSafeInteger) -> L56(QTY_INVALID)` | Khả thi | `"99999999999999999"` | `TC-CINEMA-WB-06` |
| `BP-CIN-12` | `validateTicketQuantity` (`validation.js:36-68`) | `... -> L55(F) -> L59(T: qty < 1) -> L60(QTY_MIN)` | Khả thi | `"0"`, `-3` | `TC-CINEMA-WB-07` |
| `BP-CIN-13` | `validateTicketQuantity` (`validation.js:36-68`) | `... -> L59(F) -> L63(T: qty > 10) -> L64(QTY_MAX)` | Khả thi | `"11"` | `TC-CINEMA-WB-07` |
| `BP-CIN-14` | `validateTicketQuantity` (`validation.js:36-68`) | `... -> L59(F) -> L63(F) -> L67(valid: true, value: qty)` | Khả thi | `"1"`, `10`, `" +5 "` | `TC-CINEMA-WB-08` |
| `BP-CIN-15` | `validateDiscountCode` (`discount.js:19-87`) | `L20a(T: rawCode === null) -> L21(isEmpty: true)` | Khả thi | `(null)` | `TC-CINEMA-WB-09` |
| `BP-CIN-16` | `validateDiscountCode` (`discount.js:19-87`) | `L20a(F) -> L20b(T: rawCode === undefined) -> L21(isEmpty: true)` | Khả thi | `(undefined, 250000)` | `TC-CINEMA-WB-09` |
| `BP-CIN-17` | `validateDiscountCode` (`discount.js:19-87`) | `L20(F) -> L25(T: code === '') -> L26(isEmpty: true)` | Khả thi | `("   ", 250000)` | `TC-CINEMA-WB-09` |
| `BP-CIN-18` | `validateDiscountCode` (`discount.js:19-87`) | `... -> L29(T: !hasOwnProperty) -> L30(DISCOUNT_INVALID)` | Khả thi | `("unknown", 300000)` | `TC-CINEMA-WB-10` |
| `BP-CIN-19` | `validateDiscountCode` (`discount.js:19-87`) | `... -> L41a(F: non-number subTotal) -> L43(0) -> L45(T) -> L46(T) -> L47` | Khả thi | `("FIXED50", "invalid")` / `NaN` | `TC-CINEMA-WB-11` |
| `BP-CIN-20` | `validateDiscountCode` (`discount.js:19-87`) | `... -> L41a(T) -> L41b(F: isNaN) -> L43(0) -> L45(T) -> L46(T) -> L47` | Khả thi | `("FIXED50", NaN)` | `TC-CINEMA-WB-11` |
| `BP-CIN-21` | `validateDiscountCode` (`discount.js:19-87`) | `... -> L41(T) -> L42 -> L45(T: fixed) -> L46(T: < minOrder) -> L47` | Khả thi | `("FIXED50", 199999)` | `TC-CINEMA-WB-11` |
| `BP-CIN-22` | `validateDiscountCode` (`discount.js:19-87`) | `... -> L41(T) -> L42 -> L45(T: fixed) -> L46(F: >= minOrder) -> L56` | Khả thi | `(" fixed50 ", 200000)` | `TC-CINEMA-WB-11` |
| `BP-CIN-23` | `validateDiscountCode` (`discount.js:19-87`) | `... -> L45(F) -> L65(T: percent) -> L67a(T) -> L67b(F: <= max) -> L71` | Khả thi | `("cine20", 500000)`, `("CINE10", 400000)` | `TC-CINEMA-WB-12`, `13` |
| `BP-CIN-24` | `validateDiscountCode` (`discount.js:19-87`) | `... -> L45(F) -> L65(T: percent) -> L67a(T) -> L67b(T: > max) -> L68 -> L71` | Khả thi | `("CINE20", 1500000)` | `TC-CINEMA-WB-12` |
| `BP-CIN-25` | `validateDiscountCode` (`discount.js:19-87`) | `... -> L45(F) -> L65(T: percent) -> L67a(F: !discountRule.max) -> L71` | **Bất khả thi** | Không tồn tại mã `%` không có `max` trong `DISCOUNTS` | N/A (Infeasible) |
| `BP-CIN-26` | `validateDiscountCode` (`discount.js:19-87`) | `... -> L45(F) -> L65(F: type khác) -> L80-86(DISCOUNT_INVALID)` | **Bất khả thi** | Mọi mã trong `DISCOUNTS` đều là `fixed`/`percent` | N/A (Infeasible) |
| `BP-CIN-27..28` | `calculateBaseTicketFee` (`calculator.js:19-21`) | `RATES[seat]` truthy (`L20a`) vs falsy fallback `0` (`L20b`) | Khả thi | `("seat_standard",3)`, `("seat_vip",3)`, `("unknown",4)` | `TC-CINEMA-WB-14`, `15` |
| `BP-CIN-29..30` | `calculateImaxFee` (`calculator.js:30-32`) | `isImax = false -> 0` vs `isImax = true -> fee_imax * qty` | Khả thi | `(false, 2)`, `(true, 2)` | `TC-CINEMA-WB-16` |
| `BP-CIN-31..32` | `calculateComboFee` (`calculator.js:39-41`) | `isCombo = false -> 0` vs `isCombo = true -> 70000` | Khả thi | `(false)`, `(true)` | `TC-CINEMA-WB-17` |
| `BP-CIN-33..35` | `calculateStudentDiscount` (`calculator.js:50-53`) | `L51(T: sweetbox)->0`; `L51(F)->L52(F)->0`; `L51(F)->L52(T)->round` | Khả thi | 3 bộ dữ liệu HSSV | `TC-CINEMA-WB-17` |
| `BP-CIN-36` | `calculateSubTotal` (`calculator.js:60-71`) | Tuyến tính `L61..L70` | Khả thi | `{seat:'seat_standard', qty:2, ...}` | `TC-CINEMA-WB-18` |
| `BP-CIN-37..38` | `calculateBookingTotal` (`calculator.js:78-108`) | `L96: Number(discountAmount)` falsy (`0`) vs truthy (+ kiểm tra chặn âm `0`) | Khả thi | `discountAmount: undefined / 200000 / 31000` | `TC-CINEMA-WB-19`, `20` |

---

### Bảng 5b: Basis Paths — Module `shipping`

| Mã đường | Hàm mục tiêu (`file:lines`) | Chuỗi nút / Điều kiện trên CFG | Tính khả thi | Dữ liệu kiểm thử | Test Case ID |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `BP-SHP-01` | `validateService` (`validation.js:20-31`) | `L21a(T: typeof !== 'string') -> L22(SERVICE_REQUIRED)` | Khả thi | `null`, `123` | `TC-SHIPPING-WB-01` |
| `BP-SHP-02` | `validateService` (`validation.js:20-31`) | `L21a(F) -> L21b(T: trim === '') -> L22(SERVICE_REQUIRED)` | Khả thi | `""`, `"   "` | `TC-SHIPPING-WB-01` |
| `BP-SHP-03` | `validateService` (`validation.js:20-31`) | `L21(F) -> L26(T: !hasOwnProperty) -> L27(SERVICE_INVALID)` | Khả thi | `"drone"`, `"toString"` | `TC-SHIPPING-WB-02` |
| `BP-SHP-04` | `validateService` (`validation.js:20-31`) | `L21(F) -> L26(F) -> L30(valid: true)` | Khả thi | `"  express  "` | `TC-SHIPPING-WB-02` |
| `BP-SHP-05..08` | `validateZone` (`validation.js:38-49`) | 4 đường cơ sở đẳng cấu `L39a(T)`, `L39b(T)`, `L44(T)`, `L44(F)->L48` | Khả thi | `undefined`, `"   "`, `"international"`, `" inner_city "` | `TC-SHIPPING-WB-03`, `04` |
| `BP-SHP-09` | `validateWeight` (`validation.js:56-85`) | `L57a(T: null) -> L58(WEIGHT_REQUIRED)` | Khả thi | `null` | `TC-SHIPPING-WB-05` |
| `BP-SHP-10` | `validateWeight` (`validation.js:56-85`) | `L57a(F) -> L57b(T: undefined) -> L58(WEIGHT_REQUIRED)` | Khả thi | `undefined` | `TC-SHIPPING-WB-05` |
| `BP-SHP-11` | `validateWeight` (`validation.js:56-85`) | `L57(F) -> L63(T: trim === '') -> L64(WEIGHT_REQUIRED)` | Khả thi | `""`, `"   "` | `TC-SHIPPING-WB-05` |
| `BP-SHP-12` | `validateWeight` (`validation.js:56-85`) | `... -> L67a(T: /\s/.test) -> L68(WEIGHT_INVALID)` | Khả thi | `" 2.5"` | `TC-SHIPPING-WB-06` |
| `BP-SHP-13` | `validateWeight` (`validation.js:56-85`) | `... -> L67a(F) -> L67b(T: !DECIMAL_REGEX) -> L68(WEIGHT_INVALID)` | Khả thi | `"2,5"`, `"abc"` | `TC-SHIPPING-WB-06` |
| `BP-SHP-14` | `validateWeight` (`validation.js:56-85`) | `... -> L67(F) -> L72(T: !Number.isFinite) -> L73(WEIGHT_INVALID)` | Khả thi | `"9".repeat(310)` | `TC-SHIPPING-WB-06` |
| `BP-SHP-15` | `validateWeight` (`validation.js:56-85`) | `... -> L72(F) -> L76(T: num < 0.1) -> L77(WEIGHT_MIN)` | Khả thi | `"0"`, `"-1.5"` | `TC-SHIPPING-WB-07` |
| `BP-SHP-16` | `validateWeight` (`validation.js:56-85`) | `... -> L76(F) -> L80(T: num > 100) -> L81(WEIGHT_MAX)` | Khả thi | `"100.01"` | `TC-SHIPPING-WB-07` |
| `BP-SHP-17` | `validateWeight` (`validation.js:56-85`) | `... -> L76(F) -> L80(F) -> L84(valid: true, value: num)` | Khả thi | `"0.1"`, `100`, `"2.75"` | `TC-SHIPPING-WB-08` |
| `BP-SHP-18..26` | `validateDistance` (`validation.js:92-141`) | 9 đường cơ sở đẳng cấu (`L93a`, `L93b`, `L99`, `L103a`, `L103b`, `L113`, `L122`, `L131`, `L140`) | Khả thi | `null`, `undefined`, `"   "`, `"10 km"`, `"10,5"`, `"9".repeat(310)`, `"-0.1"`, `"2000.1"`, `"0"`, `2000` | `TC-SHIPPING-WB-09`..`11` |
| `BP-SHP-27..30` | `calculateBaseFee` & `calculateZoneFee` (`calculator.js:25-27, 53-55`) | Mỗi hàm 2 nhánh: đối tượng null/undefined (`0`) vs hợp lệ | Khả thi | `null`, `SERVICES.standard`, `undefined`, `ZONES.inter_province` | `TC-SHIPPING-WB-12` |
| `BP-SHP-31..34` | `calculateWeightFee` (`calculator.js:35-46`) | `L37(T: non-number)->0`; `L38(T: isNaN)->0`; `L39(T: <=2)->0`; `L39(F)->L44-45` | Khả thi | `"5"`, `NaN`, `0`, `2`, `5` | `TC-SHIPPING-WB-13`, `14` |
| `BP-SHP-35..38` | `calculateDistanceFee` (`calculator.js:62-73`) | `L64(T: non-number)->0`; `L65(T: isNaN)->0`; `L66(T: <=10)->0`; `L66(F)->L71-72` | Khả thi | `"15"`, `NaN`, `10`, `10.1`, `15` | `TC-SHIPPING-WB-15` |
| `BP-SHP-39..44` | `calculateDoorFee`, `calculateCodFee`, `calculateInsuranceFee` (`calculator.js:80-101`) | Mỗi hàm 2 nhánh `false -> 0` và `true -> FLAT_FEE` | Khả thi | `false`, `true` trên cả 3 hàm | `TC-SHIPPING-WB-16`, `17` |
| `BP-SHP-45..49` | `calculateShippingTotal` (`calculator.js:108-182`) | 4 nhánh lỗi ngắn mạch (`!sCheck`, `!zCheck`, `!wCheck`, `!dCheck`) + 1 nhánh hợp lệ đầy đủ | Khả thi | `()`, thiếu `zone`, thiếu `weight`, `distance: "-5"`, 2 bộ hợp lệ | `TC-SHIPPING-WB-18`..`20` |

---

## 4. Ma trận độ phủ — Coverage Matrix (Bảng 6a & Bảng 6b)

*(Đối chiếu thực nghiệm bằng V8 Coverage lưu tại `qa-output/raw/v8-coverage-summary.json` đối với các hàm xuất khẩu nghiệp vụ; phần vỏ UMD trình duyệt và tệp DOM controller `cinema.js` / `shipping.js` được giải trình rõ ở mục giới hạn bên dưới.)*

### Bảng 6a: Coverage Matrix — Module `cinema`

| Tệp nguồn | Hàm | Dòng | Câu lệnh thực thi (Statements) | Nhánh quyết định (Branches) | Vị từ nguyên tử (Conditions) | Đường cơ sở khả thi | Phần tử chưa phủ & Lý do trung thực | Test Case ID |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| `cinema/validation.js` | `validateSeat` | `18–29` | `6 / 6 (100%)` | `4 / 4 (100%)` | `6 / 6 (100%)` | `4 / 4 (100%)` | Không có | `TC-CINEMA-WB-01`..`03` |
| `cinema/validation.js` | `validateTicketQuantity` | `36–68` | `17 / 17 (100%)` | `14 / 14 (100%)` | `18 / 18 (100%)` | `10 / 10 (100%)` | Không có | `TC-CINEMA-WB-04`..`08` |
| `cinema/discount.js` | `validateDiscountCode` | `19–87` | `20 / 21 (95.24%)` | `15 / 16 (93.75%)` | `20 / 22 (90.91%)` | `10 / 10 khả thi` (`10/12` tổng) | Dòng `80–86` (`return` fallback) & nhánh `!discountRule.max` dòng `67`: **Bất khả thi** với hằng số `DISCOUNTS` hiện hữu | `TC-CINEMA-WB-09`..`13` |
| `cinema/calculator.js` | `calculateBaseTicketFee` | `19–21` | `1 / 1 (100%)` | `2 / 2 (100%)` | `2 / 2 (100%)` | `2 / 2 (100%)` | Không có (phát hiện `BUG-CINEMA-01`) | `TC-CINEMA-WB-14`, `15` |
| `cinema/calculator.js` | `calculateImaxFee` | `30–32` | `1 / 1 (100%)` | `2 / 2 (100%)` | `2 / 2 (100%)` | `2 / 2 (100%)` | Không có (phát hiện `BUG-CINEMA-02`) | `TC-CINEMA-WB-16` |
| `cinema/calculator.js` | `calculateComboFee` | `39–41` | `1 / 1 (100%)` | `2 / 2 (100%)` | `2 / 2 (100%)` | `2 / 2 (100%)` | Không có | `TC-CINEMA-WB-17` |
| `cinema/calculator.js` | `calculateStudentDiscount` | `50–53` | `2 / 2 (100%)` | `4 / 4 (100%)` | `4 / 4 (100%)` | `3 / 3 (100%)` | Không có | `TC-CINEMA-WB-17` |
| `cinema/calculator.js` | `calculateSubTotal` | `60–71` | `5 / 5 (100%)` | `0 / 0 (100%)` | `0 / 0 (100%)` | `1 / 1 (100%)` | Không có | `TC-CINEMA-WB-18` |
| `cinema/calculator.js` | `calculateBookingTotal` | `78–108` | `8 / 8 (100%)` | `2 / 2 (100%)` | `2 / 2 (100%)` | `2 / 2 (100%)` | Không có | `TC-CINEMA-WB-19`, `20` |
| `cinema/cinema.js` | Controller DOM (`CinemaUI`) | `1–332` | Kiểm thử qua Black-Box UI | Kiểm thử qua Black-Box UI | — | — | Không export `module.exports` cho Node Unit Test; đã kiểm thử qua 20 ca Black-Box trên Chromium Side Panel | `TC-CINEMA-BB-01`..`20` |

---

### Bảng 6b: Coverage Matrix — Module `shipping`

| Tệp nguồn | Hàm | Dòng | Câu lệnh thực thi (Statements) | Nhánh quyết định (Branches) | Vị từ nguyên tử (Conditions) | Đường cơ sở khả thi | Phần tử chưa phủ & Lý do trung thực | Test Case ID |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| `shipping/validation.js` | `validateService` | `20–31` | `6 / 6 (100%)` | `4 / 4 (100%)` | `6 / 6 (100%)` | `4 / 4 (100%)` | Không có | `TC-SHIPPING-WB-01`, `02` |
| `shipping/validation.js` | `validateZone` | `38–49` | `6 / 6 (100%)` | `4 / 4 (100%)` | `6 / 6 (100%)` | `4 / 4 (100%)` | Không có | `TC-SHIPPING-WB-03`, `04` |
| `shipping/validation.js` | `validateWeight` | `56–85` | `16 / 16 (100%)` | `12 / 12 (100%)` | `16 / 16 (100%)` | `9 / 9 (100%)` | Không có (kể cả nhánh tràn `Number.isFinite` dòng 72) | `TC-SHIPPING-WB-05`..`08` |
| `shipping/validation.js` | `validateDistance` | `92–141` | `16 / 16 (100%)` | `12 / 12 (100%)` | `16 / 16 (100%)` | `9 / 9 (100%)` | Không có (kể cả nhánh tràn `Number.isFinite` dòng 113) | `TC-SHIPPING-WB-09`..`11` |
| `shipping/calculator.js` | `calculateBaseFee` | `25–27` | `1 / 1 (100%)` | `2 / 2 (100%)` | `2 / 2 (100%)` | `2 / 2 (100%)` | Không có | `TC-SHIPPING-WB-12` |
| `shipping/calculator.js` | `calculateWeightFee` | `35–46` | `4 / 4 (100%)` | `2 / 2 (100%)` | `6 / 6 (100%)` | `4 / 4 (100%)` | Không có (phát hiện `BUG-SHIPPING-01`) | `TC-SHIPPING-WB-13`, `14` |
| `shipping/calculator.js` | `calculateZoneFee` | `53–55` | `1 / 1 (100%)` | `2 / 2 (100%)` | `2 / 2 (100%)` | `2 / 2 (100%)` | Không có | `TC-SHIPPING-WB-12` |
| `shipping/calculator.js` | `calculateDistanceFee` | `62–73` | `4 / 4 (100%)` | `2 / 2 (100%)` | `6 / 6 (100%)` | `4 / 4 (100%)` | Không có | `TC-SHIPPING-WB-15` |
| `shipping/calculator.js` | `calculateDoorFee` | `80–82` | `1 / 1 (100%)` | `2 / 2 (100%)` | `2 / 2 (100%)` | `2 / 2 (100%)` | Không có | `TC-SHIPPING-WB-16` |
| `shipping/calculator.js` | `calculateCodFee` | `90–92` | `1 / 1 (100%)` | `2 / 2 (100%)` | `2 / 2 (100%)` | `2 / 2 (100%)` | Không có (phát hiện `BUG-SHIPPING-02`) | `TC-SHIPPING-WB-17` |
| `shipping/calculator.js` | `calculateInsuranceFee` | `99–101` | `1 / 1 (100%)` | `2 / 2 (100%)` | `2 / 2 (100%)` | `2 / 2 (100%)` | Không có | `TC-SHIPPING-WB-16` |
| `shipping/calculator.js` | `calculateShippingTotal` | `108–182` | `20 / 20 (100%)` | `2 / 2 (100%)` | `8 / 8 (100%)` | `5 / 5 (100%)` | Không có | `TC-SHIPPING-WB-18`..`20` |
| `shipping/shipping.js` | Controller DOM (`ShippingUI`) | `1–214` | Kiểm thử qua Black-Box UI | Kiểm thử qua Black-Box UI | — | — | Không export `module.exports` cho Node Unit Test; đã kiểm thử qua 20 ca Black-Box trên Chromium Side Panel | `TC-SHIPPING-BB-01`..`20` |

> **Ghi chú trung thực về phần vỏ UMD/IIFE cấp tệp:** Trong mỗi tệp `constants.js`, `validation.js`, `discount.js`, `calculator.js`, phần đầu/cuối tệp dùng mẫu UMD `typeof module !== "undefined" && module.exports ? require(...) : MFC.*` và `typeof globalThis !== "undefined" ? globalThis : window`. Khi chạy Unit Test trên Node.js v24, nhánh CommonJS (`require` / `module.exports` / `globalThis`) được thực thi, còn nhánh trình duyệt (`: MFC.*`) được thực thi khi chạy bộ Black-Box trên Chromium Extension; riêng nhánh `: window` là nhánh tương thích ngược cho môi trường cũ trước ES2020.

---

## 5. Danh mục Đồ thị dòng điều khiển — Control Flow Graphs (Bảng 7)

### Bảng 7: Tham chiếu Control Flow Graphs (Mermaid & SVG)

| Mã CFG | Module | Hàm biểu diễn | Tệp nguồn & Dòng | Tệp Mermaid | Tệp SVG trực quan | Test Case ID ánh xạ |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `CFG-CIN-01` | `cinema` | `validateSeat` | `cinema/validation.js:18-29` | `qa-output/cfg/CFG_DIAGRAMS.md` | `qa-output/cfg/cfg-cinema-validation.svg` | `TC-CINEMA-WB-01`..`03` |
| `CFG-CIN-02` | `cinema` | `validateTicketQuantity` | `cinema/validation.js:36-68` | `qa-output/cfg/CFG_DIAGRAMS.md` | `qa-output/cfg/cfg-cinema-validation.svg` | `TC-CINEMA-WB-04`..`08` |
| `CFG-CIN-03` | `cinema` | `validateDiscountCode` | `cinema/discount.js:19-87` | `qa-output/cfg/CFG_DIAGRAMS.md` | `qa-output/cfg/cfg-cinema-discount.svg` | `TC-CINEMA-WB-09`..`13` |
| `CFG-CIN-04` | `cinema` | `calculateStudentDiscount` & `CinemaCalculator` | `cinema/calculator.js:19-108` | `qa-output/cfg/CFG_DIAGRAMS.md` | `qa-output/cfg/cfg-cinema-discount.svg` | `TC-CINEMA-WB-14`..`20` |
| `CFG-SHP-01` | `shipping` | `validateService` & `validateZone` | `shipping/validation.js:20-49` | `qa-output/cfg/CFG_DIAGRAMS.md` | `qa-output/cfg/cfg-shipping-validation.svg` | `TC-SHIPPING-WB-01`..`04` |
| `CFG-SHP-02` | `shipping` | `validateWeight` & `validateDistance` | `shipping/validation.js:56-141` | `qa-output/cfg/CFG_DIAGRAMS.md` | `qa-output/cfg/cfg-shipping-validation.svg` | `TC-SHIPPING-WB-05`..`11` |
| `CFG-SHP-03` | `shipping` | `calculateWeightFee` & `calculateDistanceFee` | `shipping/calculator.js:35-73` | `qa-output/cfg/CFG_DIAGRAMS.md` | `qa-output/cfg/cfg-shipping-calculator.svg` | `TC-SHIPPING-WB-13`..`15` |
| `CFG-SHP-04` | `shipping` | `calculateShippingTotal` & các hàm phí dịch vụ | `shipping/calculator.js:25-182` | `qa-output/cfg/CFG_DIAGRAMS.md` | `qa-output/cfg/cfg-shipping-calculator.svg` | `TC-SHIPPING-WB-12`, `16`..`20` |

### Sơ đồ CFG trực tiếp (Mermaid)

#### `CFG-CIN-02`: `validateTicketQuantity(rawQty)` (`cinema/validation.js:36-68`)
```mermaid
flowchart TD
    Q1["Q1 (L37a): rawQty === undefined"]
    Q2["Q2 (L37b): rawQty === null"]
    Q3["Q3 (L38): return QTY_REQUIRED"]
    Q4["Q4 (L41-42): str = String(rawQty).trim(); str === ''"]
    Q5["Q5 (L43): return QTY_REQUIRED"]
    Q6["Q6 (L46a): str.includes('.')"]
    Q7["Q7 (L46b): str.includes(',')"]
    Q8["Q8 (L47): return QTY_INTEGER"]
    Q9["Q9 (L50): !/^[+-]?\\d+$/.test(str)"]
    Q10["Q10 (L51): return QTY_INVALID"]
    Q11["Q11 (L54-55): qty = Number(str); !Number.isSafeInteger(qty)"]
    Q12["Q12 (L56): return QTY_INVALID"]
    Q13["Q13 (L59): qty < 1"]
    Q14["Q14 (L60): return QTY_MIN"]
    Q15["Q15 (L63): qty > 10"]
    Q16["Q16 (L64): return QTY_MAX"]
    Q17["Q17 (L67): return { valid: true, value: qty }"]

    Q1 -- "T" --> Q3
    Q1 -- "F" --> Q2
    Q2 -- "T" --> Q3
    Q2 -- "F" --> Q4
    Q4 -- "T" --> Q5
    Q4 -- "F" --> Q6
    Q6 -- "T" --> Q8
    Q6 -- "F" --> Q7
    Q7 -- "T" --> Q8
    Q7 -- "F" --> Q9
    Q9 -- "T" --> Q10
    Q9 -- "F" --> Q11
    Q11 -- "T" --> Q12
    Q11 -- "F" --> Q13
    Q13 -- "T" --> Q14
    Q13 -- "F" --> Q15
    Q15 -- "T" --> Q16
    Q15 -- "F" --> Q17
```

#### `CFG-CIN-03`: `validateDiscountCode(rawCode, currentSubTotal)` (`cinema/discount.js:19-87`)
```mermaid
flowchart TD
    D1["D1 (L20): rawCode === null || undefined"]
    D3["D3 (L21): return { valid: true, isEmpty: true }"]
    D4["D4 (L24-25): code === ''"]
    D5["D5 (L26): return { valid: true, isEmpty: true }"]
    D6["D6 (L29): !hasOwnProperty(DISCOUNTS, code)"]
    D7["D7 (L30-36): return DISCOUNT_INVALID"]
    D8["D8 (L40-43): Normalize safeSubTotal"]
    D12["D12 (L45): type === 'fixed'"]
    D13["D13 (L46): safeSubTotal < minOrder"]
    D14["D14 (L47-53): return DISCOUNT_NOT_ELIGIBLE"]
    D15["D15 (L56-62): return DISCOUNT_SUCCESS (fixed)"]
    D16["D16 (L65): type === 'percent'"]
    D18["D18 (L67): discountRule.max && calcDiscount > max"]
    D19["D19 (L68): calcDiscount = max"]
    D20["D20 (L71-77): return DISCOUNT_SUCCESS (percent)"]
    D21["D21 (L80-86): return DISCOUNT_INVALID [INFEASIBLE]"]

    D1 -- "T" --> D3
    D1 -- "F" --> D4
    D4 -- "T" --> D5
    D4 -- "F" --> D6
    D6 -- "T" --> D7
    D6 -- "F" --> D8
    D8 --> D12
    D12 -- "T" --> D13
    D13 -- "T" --> D14
    D13 -- "F" --> D15
    D12 -- "F" --> D16
    D16 -- "T" --> D18
    D16 -- "F (Infeasible)" --> D21
    D18 -- "T" --> D19
    D18 -- "F" --> D20
    D19 --> D20
```

#### `CFG-SHP-02`: `validateWeight` & `validateDistance` (`shipping/validation.js:56-141`)
```mermaid
flowchart TD
    W1["W1 (L57/L93): raw === null || raw === undefined"]
    W3["W3 (L58/L94): return EmptyBranch"]
    W4["W4 (L63/L99): str.trim() === ''"]
    W5["W5 (L64/L100): return EmptyBranch"]
    W6["W6 (L67/L103): /\\s/.test(str) || !DECIMAL_REGEX.test(str)"]
    W8["W8 (L68/L104): return INVALID"]
    W9["W9 (L72/L113): !Number.isFinite(num)"]
    W10["W10 (L73/L114): return INVALID"]
    W11["W11 (L76/L122): num < MIN"]
    W12["W12 (L77/L123): return MIN_ERROR"]
    W13["W13 (L80/L131): num > MAX"]
    W14["W14 (L81/L132): return MAX_ERROR"]
    W15["W15 (L84/L140): return { valid: true, value: num }"]

    W1 -- "T" --> W3
    W1 -- "F" --> W4
    W4 -- "T" --> W5
    W4 -- "F" --> W6
    W6 -- "T" --> W8
    W6 -- "F" --> W9
    W9 -- "T" --> W10
    W9 -- "F" --> W11
    W11 -- "T" --> W12
    W11 -- "F" --> W13
    W13 -- "T" --> W14
    W13 -- "F" --> W15
```

#### `CFG-SHP-04`: `calculateShippingTotal(params)` (`shipping/calculator.js:108-182`)
```mermaid
flowchart TD
    T0["T0 (L108-122): Validate service, zone, weight, distance"]
    T1["T1 (L124): !sCheck.valid || !zCheck.valid || !wCheck.valid || !dCheck.valid"]
    T5["T5 (L125-134): return { valid: false, errors, data: null }"]
    T6["T6 (L137-181): Calculate all fees & return { valid: true, data }"]

    T0 --> T1
    T1 -- "True" --> T5
    T1 -- "False" --> T6
```
