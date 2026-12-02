# BÁO CÁO LỖI PHẦN MỀM (DEFECT / BUG REPORT)

**Dự án:** Multi Fee Calculator (Bee Tools)  
**Phạm vi kiểm thử:** Module `cinema` & Module `shipping`  
**Chế độ:** `QA_TESTING_ONLY` (Ghi nhận và bảo toàn lỗi ứng dụng theo quy định, không tự ý sửa mã nguồn)  
**Tổng số lỗi phát hiện:** **05 lỗi nghiệp vụ** (`03` lỗi ở module `cinema`, `02` lỗi ở module `shipping`), làm **15/80** ca kiểm thử trả về trạng thái `FAIL` đúng như kỳ vọng kiểm thử.

---

## Bảng tổng hợp các lỗi đã phát hiện

| Mã lỗi | Module | Tệp nguồn & Dòng | Mức độ | Tóm tắt sai lệch | Giá trị kỳ vọng (Spec) | Giá trị thực tế (Code) | Test Case ID phát hiện (FAIL) |
| :--- | :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| `BUG-CINEMA-01` | `cinema` | `sidepanel/modules/cinema/constants.js` (dòng `9`) | Major | Sai đơn giá Ghế VIP (`seat_vip`) | `100.000đ/vé` (`100000`) | `110.000đ/vé` (`110000`) | `TC-CINEMA-BB-10`, `TC-CINEMA-BB-19`, `TC-CINEMA-WB-15`, `TC-CINEMA-WB-20` |
| `BUG-CINEMA-02` | `cinema` | `sidepanel/modules/cinema/constants.js` (dòng `12`) | Major | Sai phụ thu Suất chiếu 3D / IMAX (`fee_imax`) | `40.000đ/vé` (`40000`) | `50.000đ/vé` (`50000`) | `TC-CINEMA-BB-12`, `TC-CINEMA-BB-19`, `TC-CINEMA-WB-16`, `TC-CINEMA-WB-20` |
| `BUG-CINEMA-03` | `cinema` | `sidepanel/modules/cinema/constants.js` (dòng `31`) | Major | Sai tỷ lệ giảm của mã `CINE10` | `10%` (`0.10`) | `5%` (`0.05`) | `TC-CINEMA-BB-15`, `TC-CINEMA-BB-19`, `TC-CINEMA-WB-13` |
| `BUG-SHIPPING-01` | `shipping` | `sidepanel/modules/shipping/constants.js` (dòng `45`) | Major | Sai đơn giá phụ phí khối lượng vượt 2 kg (`EXTRA_WEIGHT_PER_KG`) | `5.000đ/kg` (`5000`) | `7.000đ/kg` (`7000`) | `TC-SHIPPING-BB-10`, `TC-SHIPPING-BB-11`, `TC-SHIPPING-BB-19`, `TC-SHIPPING-WB-14`, `TC-SHIPPING-WB-20` |
| `BUG-SHIPPING-02` | `shipping` | `sidepanel/modules/shipping/constants.js` (dòng `53`) | Major | Sai mức phí cố định dịch vụ Thu hộ COD (`COD_FLAT`) | `15.000đ/đơn` (`15000`) | `20.000đ/đơn` (`20000`) | `TC-SHIPPING-BB-16`, `TC-SHIPPING-BB-19`, `TC-SHIPPING-WB-17`, `TC-SHIPPING-WB-20` |

---

## Chi tiết từng lỗi

### 1. `BUG-CINEMA-01` — Sai đơn giá Ghế VIP (`110.000đ/vé` thay vì `100.000đ/vé`)
- **Vị trí mã nguồn:** `sidepanel/modules/cinema/constants.js` — dòng `9` (`RATES.seat_vip: 110000`), được gọi tại `sidepanel/modules/cinema/calculator.js` dòng `20` (`calculateBaseTicketFee`) và `sidepanel/modules/cinema/cinema.js` dòng `137`, `260`.
- **Đối chiếu đặc tả:** Trên giao diện `sidepanel/sidepanel.html` dòng `521`, tùy chọn `<option value="seat_vip">` ghi rõ `Ghế VIP (100.000đ/vé)`.
- **Các bước tái hiện (UI):**
  1. Chọn công cụ `Tính tiền vé xem phim` (`cinema`) tại `tool-selector`.
  2. Chọn `seat_vip` tại `cinema-seat-select`, nhập `2` vào `cinema-quantity-input`.
  3. Nhấn nút `TÍNH TIỀN VÉ` (`cinema-calculate-btn`).
- **Kết quả mong đợi:** `cinema-unit-price` = `"100.000đ/vé"`, `cinema-inv-base-total` = `"200.000đ"`, `cinema-total-payment` = `"200.000đ"` (Unit test `calculateBaseTicketFee("seat_vip", 3)` = `300000`).
- **Kết quả thực tế quan sát được:** `cinema-unit-price` = `"110.000đ/vé"`, `cinema-inv-base-total` = `"220.000đ"`, `cinema-total-payment` = `"220.000đ"` (Unit test trả về `330000`).
- **Test Case phát hiện:** `TC-CINEMA-BB-10`, `TC-CINEMA-BB-19`, `TC-CINEMA-WB-15`, `TC-CINEMA-WB-20`.
- **Bằng chứng:** Ảnh giao diện `qa-output/screenshots/TC-CINEMA-BB-10.png`, `qa-output/screenshots/TC-CINEMA-BB-19.png` và log assertion trong `qa-output/raw/execution.log`.

---

### 2. `BUG-CINEMA-02` — Sai phụ thu Suất chiếu 3D / IMAX (`50.000đ/vé` thay vì `40.000đ/vé`)
- **Vị trí mã nguồn:** `sidepanel/modules/cinema/constants.js` — dòng `12` (`RATES.fee_imax: 50000`), được gọi tại `sidepanel/modules/cinema/calculator.js` dòng `31` (`calculateImaxFee`).
- **Đối chiếu đặc tả:** Giao diện `sidepanel/sidepanel.html` dòng `597` hiển thị mô tả dịch vụ Suất chiếu 3D / IMAX là `40.000đ/vé`.
- **Các bước tái hiện (UI):**
  1. Mở module `cinema`, chọn `seat_standard` (`80.000đ/vé`), nhập `2` vé.
  2. Bật toggle `cinema-service-imax` và nhấn `cinema-calculate-btn`.
- **Kết quả mong đợi:** `cinema-inv-fee-imax` = `"80.000đ"`, `cinema-total-payment` = `"240.000đ"` (Unit test `calculateImaxFee(true, 2)` = `80000`).
- **Kết quả thực tế quan sát được:** `cinema-inv-fee-imax` = `"100.000đ"`, `cinema-total-payment` = `"260.000đ"` (Unit test trả về `100000`).
- **Test Case phát hiện:** `TC-CINEMA-BB-12`, `TC-CINEMA-BB-19`, `TC-CINEMA-WB-16`, `TC-CINEMA-WB-20`.
- **Bằng chứng:** Ảnh giao diện `qa-output/screenshots/TC-CINEMA-BB-12.png`, `qa-output/screenshots/TC-CINEMA-BB-19.png`.

---

### 3. `BUG-CINEMA-03` — Sai tỷ lệ giảm giá mã `CINE10` (`5%` thay vì `10%`)
- **Vị trí mã nguồn:** `sidepanel/modules/cinema/constants.js` — dòng `31` (`DISCOUNTS.CINE10: { type: "percent", value: 0.05, max: 100000 }`), được sử dụng tại `sidepanel/modules/cinema/discount.js` dòng `66` (`validateDiscountCode`).
- **Đối chiếu đặc tả:** Mã khuyến mãi `CINE10` theo đặc tả giảm `10%` (`0.10`) trên tổng tạm tính (tối đa `100.000đ`).
- **Các bước tái hiện (UI):**
  1. Mở module `cinema`, chọn `seat_standard` (`80.000đ/vé`), nhập `5` vé (`400.000đ`).
  2. Nhập `CINE10` vào `cinema-discount-input`, nhấn `cinema-apply-discount-btn`, sau đó nhấn `cinema-calculate-btn`.
- **Kết quả mong đợi:** `cinema-inv-discount-amount` = `"-40.000đ"`, `cinema-total-payment` = `"360.000đ"` (Unit test `validateDiscountCode("CINE10", 400000).amount` = `40000`).
- **Kết quả thực tế quan sát được:** `cinema-inv-discount-amount` = `"-20.000đ"`, `cinema-total-payment` = `"380.000đ"` (Unit test trả về `20000`).
- **Test Case phát hiện:** `TC-CINEMA-BB-15`, `TC-CINEMA-BB-19`, `TC-CINEMA-WB-13`.
- **Bằng chứng:** Ảnh giao diện `qa-output/screenshots/TC-CINEMA-BB-15.png`, `qa-output/screenshots/TC-CINEMA-BB-19.png`.

---

### 4. `BUG-SHIPPING-01` — Sai đơn giá phụ phí khối lượng vượt 2 kg (`7.000đ/kg` thay vì `5.000đ/kg`)
- **Vị trí mã nguồn:** `sidepanel/modules/shipping/constants.js` — dòng `45` (`SURCHARGES.EXTRA_WEIGHT_PER_KG: 7000`), được nhân tại `sidepanel/modules/shipping/calculator.js` dòng `45` (`calculateWeightFee`).
- **Đối chiếu đặc tả:** Giao diện `sidepanel/sidepanel.html` dòng `1385` quy định rõ: `"Vượt 2kg phụ thu 5.000đ/kg; vượt 10km phụ thu 2.000đ/km"`.
- **Các bước tái hiện (UI):**
  1. Mở module `shipping`, chọn dịch vụ `standard` (`20.000đ`), khu vực `inner_city` (`+0đ`).
  2. Nhập khối lượng `2.1` kg (hoặc `100` kg), bỏ trống khoảng cách, nhấn `shipping-calculate-btn`.
- **Kết quả mong đợi:**
  - Với `2.1` kg (vượt 1 kg): `shipping-inv-weight-fee` = `"5.000đ"`, `shipping-total-payment` = `"25.000đ"`.
  - Với `100` kg (vượt 98 kg): `shipping-inv-weight-fee` = `"490.000đ"`, `shipping-total-payment` = `"510.000đ"`.
  - Unit test `calculateWeightFee(5)` (vượt 3 kg) = `15000`.
- **Kết quả thực tế quan sát được:**
  - Với `2.1` kg: `shipping-inv-weight-fee` = `"7.000đ"`, `shipping-total-payment` = `"27.000đ"`.
  - Với `100` kg: `shipping-inv-weight-fee` = `"686.000đ"`, `shipping-total-payment` = `"706.000đ"`.
  - Unit test `calculateWeightFee(5)` trả về `21000`.
- **Test Case phát hiện:** `TC-SHIPPING-BB-10`, `TC-SHIPPING-BB-11`, `TC-SHIPPING-BB-19`, `TC-SHIPPING-WB-14`, `TC-SHIPPING-WB-20`.
- **Bằng chứng:** Ảnh giao diện `qa-output/screenshots/TC-SHIPPING-BB-10.png`, `qa-output/screenshots/TC-SHIPPING-BB-11.png`, `qa-output/screenshots/TC-SHIPPING-BB-19.png`.

---

### 5. `BUG-SHIPPING-02` — Sai phí dịch vụ Thu hộ COD (`20.000đ/đơn` thay vì `15.000đ/đơn`)
- **Vị trí mã nguồn:** `sidepanel/modules/shipping/constants.js` — dòng `53` (`EXTRA_SERVICES.COD_FLAT: 20000`), được gọi tại `sidepanel/modules/shipping/calculator.js` dòng `91` (`calculateCodFee`).
- **Đối chiếu đặc tả:** Giao diện `sidepanel/sidepanel.html` dòng `1422` hiển thị mức phí dưới nhãn `Thu hộ COD` là `15.000đ/đơn`.
- **Các bước tái hiện (UI):**
  1. Mở module `shipping`, chọn dịch vụ `standard` (`20.000đ`), khu vực `inner_city` (`+0đ`), nhập khối lượng `1` kg.
  2. Bật toggle `shipping-service-cod` và nhấn `shipping-calculate-btn`.
- **Kết quả mong đợi:** `shipping-inv-cod-fee` = `"15.000đ"`, `shipping-total-payment` = `"35.000đ"` (Unit test `calculateCodFee(true)` = `15000`).
- **Kết quả thực tế quan sát được:** `shipping-inv-cod-fee` = `"20.000đ"`, `shipping-total-payment` = `"40.000đ"` (Unit test trả về `20000`).
- **Test Case phát hiện:** `TC-SHIPPING-BB-16`, `TC-SHIPPING-BB-19`, `TC-SHIPPING-WB-17`, `TC-SHIPPING-WB-20`.
- **Bằng chứng:** Ảnh giao diện `qa-output/screenshots/TC-SHIPPING-BB-16.png`, `qa-output/screenshots/TC-SHIPPING-BB-19.png`.
