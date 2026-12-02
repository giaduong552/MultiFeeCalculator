# PHÂN TÍCH KIỂM THỬ HỘP ĐEN (BLACK-BOX TESTING)

**Học phần:** Kiểm thử phần mềm  
**Dự án:** Multi Fee Calculator (Bee Tools)  
**Phạm vi:** Module Vé xem phim (`cinema`) và Module Vận chuyển (`shipping`)  
**Tổng số ca kiểm thử Hộp đen:** 40 ca (`20` ca Cinema + `20` ca Shipping) — Kết quả chạy thực tế: **32 PASS / 8 FAIL** (phát hiện đủ 5 lỗi nghiệp vụ cài sẵn).

---

## PHẦN 1 — MODULE TÍNH TIỀN VÉ XEM PHIM (`cinema`)

### 1.1. Phân vùng tương đương (Equivalence Partitioning — Cinema)

| Dòng | Trường | Lớp hợp lệ | Lớp không hợp lệ | Ví dụ dữ liệu | Kết quả mong đợi | Testcase áp dụng |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Loại ghế (`cinema-seat-select`) | Chọn 1 trong 3 loại ghế: `seat_standard` (80.000đ), `seat_vip` (100.000đ), `seat_sweetbox` (180.000đ) | — | `"seat_standard"`, `"seat_vip"`, `"seat_sweetbox"` | Hiển thị đúng đơn giá ghế và cho phép tính tiền vé | `TC-CINEMA-BB-08`, `TC-CINEMA-BB-10`, `TC-CINEMA-BB-11` |
| 2 | Loại ghế (`cinema-seat-select`) | — | Bỏ trống chưa chọn ghế (`""`) | `""` | Báo lỗi `"Vui lòng chọn loại ghế."`, không hiện hóa đơn | `TC-CINEMA-BB-01`, `TC-CINEMA-BB-02` |
| 3 | Số lượng vé (`cinema-quantity-input`) | Số nguyên từ `1` đến `10` vé | — | `"1"`, `"2"`, `"5"`, `"10"` | Chấp nhận số vé, nhân đúng tiền vé gốc | `TC-CINEMA-BB-08`, `TC-CINEMA-BB-09`, `TC-CINEMA-BB-15` |
| 4 | Số lượng vé (`cinema-quantity-input`) | — | Để trống (`""`) | `""` | Báo lỗi `"Vui lòng nhập số lượng vé."` | `TC-CINEMA-BB-02` |
| 5 | Số lượng vé (`cinema-quantity-input`) | — | Số nguyên nhỏ hơn `1` ($\le 0$) | `"0"`, `"-2"` | Báo lỗi `"Số lượng vé phải lớn hơn hoặc bằng 1."` | `TC-CINEMA-BB-03`, `TC-CINEMA-BB-05` |
| 6 | Số lượng vé (`cinema-quantity-input`) | — | Số nguyên lớn hơn `10` ($> 10$) | `"11"` | Báo lỗi `"Số lượng vé không được vượt quá 10 vé."` | `TC-CINEMA-BB-04` |
| 7 | Số lượng vé (`cinema-quantity-input`) | — | Số thập phân | `"2.5"` | Báo lỗi `"Số lượng vé phải là số nguyên."` | `TC-CINEMA-BB-06` |
| 8 | Số lượng vé (`cinema-quantity-input`) | — | Chữ cái hoặc ký tự không phải số | `"abc"` | Báo lỗi `"Số lượng vé không hợp lệ."` | `TC-CINEMA-BB-07` |
| 9 | Suất chiếu 3D / IMAX (`cinema-service-imax`) | Bật hoặc tắt tùy chọn | — | Bật (`checked`) với `2` vé thường | Cộng phụ thu `40.000đ × số vé` (`80.000đ`) | `TC-CINEMA-BB-12`, `TC-CINEMA-BB-19` |
| 10 | Combo Bắp Nước (`cinema-service-combo`) | Bật hoặc tắt tùy chọn | — | Bật (`checked`) với `3` vé thường | Cộng phí cố định `70.000đ/lần đặt` | `TC-CINEMA-BB-13`, `TC-CINEMA-BB-14` |
| 11 | Ưu đãi HSSV U22 (`cinema-service-student`) | Bật khi chọn Ghế thường hoặc Ghế VIP | Không được áp dụng cho Ghế Sweetbox (giao diện tự khóa) | Bật cho Ghế thường; đổi sang `seat_sweetbox` | Ghế thường/VIP giảm `20%` giá vé gốc; Ghế Sweetbox tự bỏ chọn và khóa nút | `TC-CINEMA-BB-11`, `TC-CINEMA-BB-14`, `TC-CINEMA-BB-19` |
| 12 | Mã giảm giá (`cinema-discount-input`) | Để trống hoặc nhập mã phần trăm hợp lệ (`CINE10`, `CINE20` không phân biệt hoa thường) | — | `""`, `"CINE10"`, `"cine20"` | Để trống: giảm `0đ`; `CINE10`: giảm `10%` (trần 100k); `CINE20`: giảm `20%` (trần 200k) | `TC-CINEMA-BB-08`, `TC-CINEMA-BB-15`, `TC-CINEMA-BB-16` |
| 13 | Mã giảm giá (`cinema-discount-input`) | Nhập `FIXED50` khi tạm tính $\ge 200.000\text{đ}$ | Nhập `FIXED50` khi tạm tính $< 200.000\text{đ}$ | `"FIXED50"` (đơn `160k` rồi tăng lên `240k`) | Đơn `< 200k` báo chưa đủ điều kiện; đơn `>= 200k` giảm `50.000đ` | `TC-CINEMA-BB-17` |
| 14 | Mã giảm giá (`cinema-discount-input`) | — | Mã không có trong danh sách hỗ trợ | `"INVALID99"` | Báo lỗi `"Mã giảm giá không hợp lệ."`, ẩn hóa đơn | `TC-CINEMA-BB-18` |

---

### 1.2. Phân tích giá trị biên (Boundary Value Analysis — Cinema)

- **Quy ước bước nhảy (step):**
  - Với **Số lượng vé** (kiểu số nguyên từ `1` đến `10` vé): dùng bước nhảy chuẩn **`1 vé`** (`Min-1 = 0`, `Min = 1`, `Min+1 = 2`, `Max-1 = 9`, `Max = 10`, `Max+1 = 11`).
  - Với **Điều kiện đơn tối thiểu mã `FIXED50`** (tạm tính tối thiểu `200.000đ`) và **Mức trần giảm giá `CINE20`** (tối đa `200.000đ`, tương đương tạm tính `1.000.000đ`): trên giao diện người dùng chỉ thay đổi được số vé nguyên nên bước nhảy thực tế tính theo **1 vé ghế đang chọn** (`80.000đ` hoặc `180.000đ`), còn trong Unit Test hộp trắng kiểm tra sát từng đồng (`199.999đ` và `200.000đ`).

| Dòng | Trường | Min-1 | Min | Min+1 | Max-1 | Max | Max+1 | Testcase áp dụng |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | Số lượng vé (`[1 .. 10]`, bước `1 vé`) | `0` (Lỗi) | `1` (Hợp lệ) | `2` (Hợp lệ) | `9` *(chưa tách TC riêng)* | `10` (Hợp lệ) | `11` (Lỗi) | `TC-CINEMA-BB-03` (`0`), `TC-CINEMA-BB-08` (`1`), `TC-CINEMA-BB-10` (`2`), `TC-CINEMA-BB-09` (`10`), `TC-CINEMA-BB-04` (`11`) |
| 2 | Ngưỡng áp dụng `FIXED50` (`tạm tính >= 200.000đ`, tính theo vé thường `80.000đ`) | `160.000đ` — 2 vé (Chưa đủ ĐK) | `200.000đ` *(kiểm tra ở `TC-CINEMA-WB-11`)* | `240.000đ` — 3 vé (Hợp lệ, giảm 50k) | `-` | `-` | `-` | `TC-CINEMA-BB-17` (UI: 2 vé $\rightarrow$ 3 vé), `TC-CINEMA-WB-11` (Unit: `199.999đ`, `200.000đ`) |
| 3 | Ngưỡng chạm trần `CINE20` (`giảm tối đa 200.000đ` tại tạm tính `1.000.000đ`) | `-` | `-` | `-` | `900.000đ` — 5 vé Sweetbox *(chưa tách TC riêng)* | `1.000.000đ` *(mốc trần lý thuyết)* | `1.080.000đ` — 6 vé Sweetbox (Bị chặn ở `-200.000đ`) | `TC-CINEMA-BB-16` (`6` vé Sweetbox = `1.080.000đ`, giảm tối đa `-200.000đ`) |

---

### 1.3. Bảng quyết định (Decision Table — Cinema)

Ký hiệu: **`Y`** = Có / Thỏa mãn, **`N`** = Không, **`-`** = Không áp dụng / Không ảnh hưởng.

| Điều kiện / Hành động | Rule 1 | Rule 2 | Rule 3 | Rule 4 | Rule 5 | Rule 6 | Rule 7 | Rule 8 | Rule 9 | Rule 10 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **C1: Đã chọn loại ghế hợp lệ** | N | Y (`standard`) | Y (`vip`) | Y (`sweetbox`) | Y (`standard`) | Y (`standard`) | Y (`standard`) | Y (`sweetbox`) | Y (`standard`) | Y (`vip`) |
| **C2: Số lượng vé nguyên trong `[1..10]`** | N | Y (`1`) | Y (`2`) | Y (`2`) | Y (`2`) | Y (`2`) | Y (`5`) | Y (`6`) | Y (`2` $\rightarrow$ `3`) | Y (`3`) |
| **C3: Bật Suất chiếu 3D / IMAX** | - | N | N | N | Y | N | N | N | N | Y |
| **C4: Bật Combo Bắp Nước Family** | - | N | N | N | N | Y | N | N | N | Y |
| **C5: Bật Ưu đãi HSSV U22** | - | N | N | N *(tự khóa)* | N | Y | N | N *(tự khóa)* | N | Y |
| **C6: Nhập mã giảm giá hợp lệ & đủ điều kiện** | - | - | - | - | - | - | Y (`CINE10`) | Y (`cine20`) | N $\rightarrow$ Y (`FIXED50`) | Y (`CINE10`) |
| **A1: Báo lỗi dữ liệu / từ chối mã giảm giá** | Y | N | N | N | N | N | N | N | Y (2 vé) $\rightarrow$ N (3 vé) | N |
| **A2: Tự động khóa nút HSSV U22** | N | N | N | Y | N | N | N | Y | N | N |
| **A3: Giảm 20% tiền vé gốc (HSSV)** | N | N | N | N | N | Y | N | N | N | Y |
| **A4: Trừ tiền mã giảm giá trên tạm tính** | N | N | N | N | N | N | Y (10%) | Y (chạm trần 200k) | Y (`-50.000đ` ở 3 vé) | Y (10%) |
| **A5: Hiển thị hóa đơn thanh toán** | N | Y | Y | Y | Y | Y | Y | Y | Y (khi 3 vé) | Y |
| **Kỳ vọng** | Báo 2 lỗi, ẩn HĐ | Tổng `80.000đ` | Đơn giá `100k`, Tổng `200.000đ` | Khóa HSSV, Tổng `360.000đ` | IMAX `80k`, Tổng `240.000đ` | HSSV `-32k`, Tổng `198.000đ` | Giảm `-40k`, Tổng `360.000đ` | Giảm `-200k`, Tổng `880.000đ` | Giảm `-50k`, Tổng `190.000đ` | Gốc `300k`, Tổng `387.000đ` |
| **Thực tế đã chạy** | Báo đúng 2 lỗi, ẩn HĐ | Tổng `80.000đ` | Đơn giá `110k`, Tổng `220.000đ` | Khóa HSSV, Tổng `360.000đ` | IMAX `100k`, Tổng `260.000đ` | HSSV `-32k`, Tổng `198.000đ` | Giảm `-20k`, Tổng `380.000đ` | Giảm `-200k`, Tổng `880.000đ` | Giảm `-50k`, Tổng `190.000đ` | Gốc `330k`, Tổng `459.800đ` |
| **Kết luận** | **PASS** | **PASS** | **FAIL** (`BUG-CINEMA-01`) | **PASS** | **FAIL** (`BUG-CINEMA-02`) | **PASS** | **FAIL** (`BUG-CINEMA-03`) | **PASS** | **PASS** | **FAIL** (`BUG-CINEMA-01/02/03`) |
| **Testcase áp dụng** | `TC-CINEMA-BB-02` | `TC-CINEMA-BB-08` | `TC-CINEMA-BB-10` | `TC-CINEMA-BB-11` | `TC-CINEMA-BB-12` | `TC-CINEMA-BB-14` | `TC-CINEMA-BB-15` | `TC-CINEMA-BB-16` | `TC-CINEMA-BB-17` | `TC-CINEMA-BB-19` |

*(Ngoài ra: `TC-CINEMA-BB-01` kiểm tra giao diện mặc định, `TC-CINEMA-BB-13` kiểm tra riêng Combo, `TC-CINEMA-BB-18` kiểm tra mã sai `INVALID99`, và `TC-CINEMA-BB-20` kiểm tra tự ẩn hóa đơn & nút Đặt lại — tất cả đều **PASS**.)*

---

## PHẦN 2 — MODULE TÍNH PHÍ VẬN CHUYỂN (`shipping`)

### 2.1. Phân vùng tương đương (Equivalence Partitioning — Shipping)

| Dòng | Trường | Lớp hợp lệ | Lớp không hợp lệ | Ví dụ dữ liệu | Kết quả mong đợi | Testcase áp dụng |
| :---: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Loại dịch vụ (`shipping-service-select`) | Chọn 1 trong 3 gói: `standard` (20.000đ), `fast` (35.000đ), `express` (50.000đ) | — | `"standard"`, `"fast"`, `"express"` | Cập nhật đúng phí dịch vụ cơ bản | `TC-SHIPPING-BB-08`, `TC-SHIPPING-BB-12`, `TC-SHIPPING-BB-13` |
| 2 | Loại dịch vụ (`shipping-service-select`) | — | Bỏ trống chưa chọn (`""`) | `""` | Báo lỗi `"Vui lòng chọn loại dịch vụ vận chuyển."` | `TC-SHIPPING-BB-01`, `TC-SHIPPING-BB-02` |
| 3 | Khu vực gửi (`shipping-zone-select`) | Chọn 1 trong 3 khu vực: `inner_city` (+0đ), `suburban` (+15.000đ), `inter_province` (+30.000đ) | — | `"inner_city"`, `"suburban"`, `"inter_province"` | Cộng đúng phụ phí khu vực tương ứng | `TC-SHIPPING-BB-08`, `TC-SHIPPING-BB-12`, `TC-SHIPPING-BB-13` |
| 4 | Khu vực gửi (`shipping-zone-select`) | — | Bỏ trống chưa chọn (`""`) | `""` | Báo lỗi `"Vui lòng chọn khu vực gửi hàng."` | `TC-SHIPPING-BB-02` |
| 5 | Khối lượng (`shipping-weight-input`) | Số từ `0.1` đến `2` kg (miễn phụ phí khối lượng) | — | `"0.1"`, `"1.5"`, `"2"` | Hợp lệ, phụ phí khối lượng = `0đ` | `TC-SHIPPING-BB-08`, `TC-SHIPPING-BB-09` |
| 6 | Khối lượng (`shipping-weight-input`) | Số lớn hơn `2` đến `100` kg (tính phụ phí phần vượt) | — | `"2.1"`, `"4.2"`, `"100"` | Phụ phí = `làm_tròn_lên(kg - 2) × 5.000đ` | `TC-SHIPPING-BB-10`, `TC-SHIPPING-BB-11`, `TC-SHIPPING-BB-19` |
| 7 | Khối lượng (`shipping-weight-input`) | — | Bỏ trống (`""`) | `""` | Báo lỗi `"Vui lòng nhập khối lượng hàng hóa."` | `TC-SHIPPING-BB-02` |
| 8 | Khối lượng (`shipping-weight-input`) | — | Nhỏ hơn `0.1` kg ($\le 0$ hoặc $< 0.1$) | `"0"` | Báo lỗi `"Khối lượng hàng hóa phải lớn hơn hoặc bằng 0.1 kg."` | `TC-SHIPPING-BB-03` |
| 9 | Khối lượng (`shipping-weight-input`) | — | Lớn hơn `100` kg | `"100.1"` | Báo lỗi `"Khối lượng hàng hóa không được vượt quá 100 kg."` | `TC-SHIPPING-BB-04` |
| 10 | Khối lượng (`shipping-weight-input`) | — | Dùng dấu phẩy thập phân hoặc nhập chữ | `"2,5"`, `"abc"` | Báo lỗi `"Khối lượng hàng hóa không hợp lệ."` | `TC-SHIPPING-BB-05` |
| 11 | Khoảng cách (`shipping-distance-input`) | Bỏ trống (không bắt buộc) hoặc nhập từ `0` đến `10` km (miễn phụ phí khoảng cách) | — | `""`, `"0"`, `"10"` | Hợp lệ, phụ phí khoảng cách = `0đ` | `TC-SHIPPING-BB-08`, `TC-SHIPPING-BB-09`, `TC-SHIPPING-BB-12` |
| 12 | Khoảng cách (`shipping-distance-input`) | Số lớn hơn `10` đến `2000` km (tính phụ phí phần vượt) | — | `"10.2"`, `"15.5"`, `"2000"` | Phụ phí = `làm_tròn_lên(km - 10) × 2.000đ` | `TC-SHIPPING-BB-13`, `TC-SHIPPING-BB-14`, `TC-SHIPPING-BB-18` |
| 13 | Khoảng cách (`shipping-distance-input`) | — | Nhỏ hơn `0` km hoặc lớn hơn `2000` km | `"-1"`, `"2000.5"` | Báo lỗi biên dưới (`>= 0 km`) hoặc biên trên (`<= 2000 km`) | `TC-SHIPPING-BB-06` |
| 14 | Khoảng cách (`shipping-distance-input`) | — | Nhập kèm chữ / ký tự sai định dạng | `"15km"` | Báo lỗi `"Khoảng cách vận chuyển không hợp lệ."` | `TC-SHIPPING-BB-07` |
| 15 | Dịch vụ cộng thêm (`door`, `cod`, `insurance`) | Bật từng dịch vụ hoặc bật kết hợp cả 3 | — | Giao tận nơi (`+15k`), COD (`+15k`), Bảo hiểm (`+25k`) | Cộng đúng mức phí cố định của từng dịch vụ được bật | `TC-SHIPPING-BB-15`, `TC-SHIPPING-BB-16`, `TC-SHIPPING-BB-17`, `TC-SHIPPING-BB-19` |

---

### 2.2. Phân tích giá trị biên (Boundary Value Analysis — Shipping)

- **Giải thích bước nhảy biên cho dữ liệu số thực (Decimal Boundary Step):**
  - Trường **Khối lượng (`[0.1 .. 100]` kg, miễn phí `<= 2` kg)** cho phép nhập số thập phân dấu chấm, mốc nhỏ nhất đề bài quy định là `0.1 kg` (1 chữ số thập phân). Do đó ta **không cộng/trừ 1 một cách máy móc**, mà chọn **bước nhảy thập phân $\Delta = 0.1\text{ kg}$** quanh các biên (`0`, `0.1`, `0.2`, `1.9`, `2.0`, `2.1`, `99.9`, `100`, `100.1`).
  - Trường **Khoảng cách (`[0 .. 2000]` km, miễn phí `<= 10` km)** cũng cho phép số thập phân. Trong bộ 20 testcase đã chạy, biên dưới kiểm tra với `-1` và `0`, ngưỡng miễn phí `10 km` kiểm tra sát trên bằng `10.2 km` ($\Delta = 0.2\text{ km}$), và biên trên `2000 km` kiểm tra vượt biên bằng `2000.5 km` ($\Delta = 0.5\text{ km}$). Các điểm `Min+1` / `Max-1` chưa tách testcase riêng được ghi chú trung thực bên dưới.

| Dòng | Trường | Min-1 | Min | Min+1 | Max-1 | Max | Max+1 | Testcase áp dụng |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| 1 | Khối lượng — Miền hợp lệ `[0.1 .. 100]` kg (bước $\Delta = 0.1\text{ kg}$) | `0` (Lỗi `< 0.1`) | `0.1` (Hợp lệ, `0đ`) | `0.2` *(chưa tách TC riêng; đại diện miền hợp lệ bởi `1` kg)* | `99.9` *(chưa tách TC riêng)* | `100` (Hợp lệ, vượt 98 kg) | `100.1` (Lỗi `> 100`) | `TC-SHIPPING-BB-03` (`0`), `TC-SHIPPING-BB-08` (`0.1`), `TC-SHIPPING-BB-11` (`100`), `TC-SHIPPING-BB-04` (`100.1`) |
| 2 | Khối lượng — Ngưỡng miễn phụ phí `2.0` kg (bước $\Delta = 0.1\text{ kg}$) | `1.8` / `1.9` (Miễn phí `0đ`) | `2` (Đúng ngưỡng miễn phí `0đ`) | `2.1` (Vượt 0.1 kg $\rightarrow$ tính 1 kg phụ phí) | `-` | `-` | `-` | `TC-SHIPPING-BB-12` (`1.8`), `TC-SHIPPING-BB-09` (`2`), `TC-SHIPPING-BB-10` (`2.1`) |
| 3 | Khoảng cách — Miền hợp lệ `[0 .. 2000]` km (bước thập phân thực tế `0.5 km` ở biên trên) | `-1` (Lỗi `< 0`; Unit có `-0.1`) | `0` (Hợp lệ, `0đ`) | `0.5` *(chưa tách TC riêng; đại diện bởi `8` km)* | `1999.5` *(chưa tách TC riêng)* | `2000` (Hợp lệ, vượt 1990 km) | `2000.5` (Lỗi `> 2000`; Unit có `2000.1`) | `TC-SHIPPING-BB-06` (`-1`, `2000.5`), `TC-SHIPPING-BB-09` (`0`), `TC-SHIPPING-BB-14` (`2000`), `TC-SHIPPING-WB-11` (`-0.1`, `2000.1`) |
| 4 | Khoảng cách — Ngưỡng miễn phụ phí `10` km (bước kiểm tra `0.2 km`) | `8` (Miễn phí `0đ`) | `10` (Đúng ngưỡng miễn phí `0đ`) | `10.2` (Vượt 0.2 km $\rightarrow$ tính 1 km = `2.000đ`) | `-` | `-` | `-` | `TC-SHIPPING-BB-20` (`8`), `TC-SHIPPING-BB-12` (`10`), `TC-SHIPPING-BB-13` (`10.2`) |

---

### 2.3. Bảng quyết định (Decision Table — Shipping)

Ký hiệu: **`Y`** = Có / Thỏa mãn, **`N`** = Không, **`-`** = Không áp dụng / Tùy chọn không ảnh hưởng.

| Điều kiện / Hành động | Rule 1 | Rule 2 | Rule 3 | Rule 4 | Rule 5 | Rule 6 | Rule 7 | Rule 8 | Rule 9 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **C1: Đã chọn dịch vụ & khu vực hợp lệ** | N | Y (`standard`, `inner_city`) | Y (`standard`, `inner_city`) | Y (`fast`, `suburban`) | Y (`express`, `inter_province`) | Y (`standard`, `inner_city`) | Y (`standard`, `inner_city`) | Y (`express`, `inter_province`) | Y (`express`, `inter_province`) |
| **C2: Đã nhập khối lượng hợp lệ `[0.1..100]`** | N | Y (`0.1` / `2` kg) | Y (`2.1` kg) | Y (`1.8` kg) | Y (`2` kg) | Y (`1` kg) | Y (`1` kg) | Y (`2` kg) | Y (`4.2` kg) |
| **C3: Khối lượng vượt ngưỡng `> 2 kg`** | - | N | Y | N | N | N | N | N | Y |
| **C4: Khoảng cách vượt ngưỡng `> 10 km`** | - | N (trống / `0`) | N (trống) | N (`10 km`) | Y (`10.2 km`) | N (trống) | N (trống) | Y (`15.5 km`) | Y (`12.5 km`) |
| **C5: Bật Giao hàng tận nơi (`+15.000đ`)** | - | N | N | N | N | Y | N | Y | Y |
| **C6: Bật Thu hộ COD (`+15.000đ`)** | - | N | N | N | N | N | Y | N | Y |
| **C7: Bật Bảo hiểm hàng hóa (`+25.000đ`)** | - | N | N | N | N | N | N | Y | Y |
| **A1: Báo lỗi các trường bắt buộc** | Y | N | N | N | N | N | N | N | N |
| **A2: Cộng phụ phí khối lượng (`5.000đ/kg`)** | N | N | Y (`5.000đ`) | N | N | N | N | N | Y (`15.000đ`) |
| **A3: Cộng phụ phí khoảng cách (`2.000đ/km`)** | N | N | N | N | Y (`2.000đ`) | N | N | Y (`12.000đ`) | Y (`6.000đ`) |
| **A4: Cộng phí dịch vụ bổ sung** | N | N | N | N | N | Y (`15.000đ`) | Y (`15.000đ`) | Y (`40.000đ`) | Y (`55.000đ`) |
| **A5: Hiển thị hóa đơn tổng cước** | N | Y | Y | Y | Y | Y | Y | Y | Y |
| **Kỳ vọng** | Báo 3 lỗi, ẩn HĐ | Tổng `20.000đ` | Phụ phí KL `5k`, Tổng `25.000đ` | Tổng `50.000đ` | Phụ phí KC `2k`, Tổng `82.000đ` | Giao tận nơi `15k`, Tổng `35.000đ` | COD `15k`, Tổng `35.000đ` | Tổng `132.000đ` | Phụ phí KL `15k`, COD `15k`, Tổng `156.000đ` |
| **Thực tế đã chạy** | Báo đúng 3 lỗi, ẩn HĐ | Tổng `20.000đ` | Phụ phí KL `7k`, Tổng `27.000đ` | Tổng `50.000đ` | Phụ phí KC `2k`, Tổng `82.000đ` | Giao tận nơi `15k`, Tổng `35.000đ` | COD `20k`, Tổng `40.000đ` | Tổng `132.000đ` | Phụ phí KL `21k`, COD `20k`, Tổng `167.000đ` |
| **Kết luận** | **PASS** | **PASS** | **FAIL** (`BUG-SHIPPING-01`) | **PASS** | **PASS** | **PASS** | **FAIL** (`BUG-SHIPPING-02`) | **PASS** | **FAIL** (`BUG-SHIPPING-01` & `02`) |
| **Testcase áp dụng** | `TC-SHIPPING-BB-02` | `TC-SHIPPING-BB-08`, `09` | `TC-SHIPPING-BB-10` | `TC-SHIPPING-BB-12` | `TC-SHIPPING-BB-13` | `TC-SHIPPING-BB-15` | `TC-SHIPPING-BB-16` | `TC-SHIPPING-BB-18` | `TC-SHIPPING-BB-19` |

*(Ngoài ra: `TC-SHIPPING-BB-01` kiểm tra mặc định, `TC-SHIPPING-BB-11` kiểm tra biên 100 kg [`FAIL` do `BUG-SHIPPING-01`], `TC-SHIPPING-BB-14` kiểm tra biên 2000 km [`PASS`], `TC-SHIPPING-BB-17` kiểm tra Giao tận nơi + Bảo hiểm [`PASS`], và `TC-SHIPPING-BB-20` kiểm tra ẩn hóa đơn & Đặt lại [`PASS`].)*
