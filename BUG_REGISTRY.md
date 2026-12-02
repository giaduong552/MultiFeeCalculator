# BUG REGISTRY - Multi Fee Calculator (Bee Tools)

Tài liệu này ghi nhận toàn bộ **10 lỗi logic có chủ đích (Intentional Bugs)** được duy trì hoặc cài đặt trong **Multi Fee Calculator - Bee Tools** nhằm phục vụ kiểm thử tự động bằng **Playwright**.

Tất cả các vị trí cài lỗi trong mã nguồn đều được gắn chú thích nhận diện:
```javascript
// INTENTIONAL BUG - PLAYWRIGHT TEST
```

> **Nguyên tắc kiểm soát:** Không cài bug trong `manifest.json`, `background.js`, cơ chế chuyển đổi Dropdown hoặc event listener. Các bug chỉ nằm trong quy tắc nghiệp vụ / hằng số đơn giá của từng module độc lập và không gây crash hay ảnh hưởng sang 3 module còn lại.

---

## Bảng tổng hợp nhanh

| Mã bug | Module | Vị trí file | Tóm tắt sai lệch | Giá trị đúng dự kiến | Giá trị đang cài đặt |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `BUG-RENTAL-01` | `rental` | `modules/rental/constants.js` | Sai đơn giá Xe tay ga | `180.000đ/ngày` | `190.000đ/ngày` |
| `BUG-RENTAL-02` | `rental` | `modules/rental/constants.js` | Sai phí Bảo hiểm xe | `50.000đ/ngày` | `60.000đ/ngày` |
| `BUG-RENTAL-03` | `rental` | `modules/rental/constants.js` | Sai tỷ lệ giảm mã `SALE10` | `10%` (`0.10`) | `5%` (`0.05`) |
| `BUG-CINEMA-01` | `cinema` | `modules/cinema/constants.js` | Sai đơn giá Ghế VIP | `100.000đ/vé` | `110.000đ/vé` |
| `BUG-CINEMA-02` | `cinema` | `modules/cinema/constants.js` | Sai phụ thu 3D / IMAX | `40.000đ/vé` | `50.000đ/vé` |
| `BUG-CINEMA-03` | `cinema` | `modules/cinema/constants.js` | Sai tỷ lệ giảm mã `CINE10` | `10%` (`0.10`) | `5%` (`0.05`) |
| `BUG-PARKING-01` | `parking` | `modules/parking/constants.js` | Sai đơn giá giờ Ô tô 7 chỗ | `30.000đ/giờ` | `35.000đ/giờ` |
| `BUG-PARKING-02` | `parking` | `modules/parking/calculator.js` | Sai quy tắc làm tròn giờ lẻ | Làm tròn lên (`Math.ceil`) | Làm tròn xuống (`Math.floor`) |
| `BUG-SHIPPING-01` | `shipping` | `modules/shipping/constants.js` | Sai đơn giá phụ phí khối lượng | `5.000đ/kg` | `7.000đ/kg` |
| `BUG-SHIPPING-02` | `shipping` | `modules/shipping/constants.js` | Sai phí thu hộ COD | `15.000đ/đơn` | `20.000đ/đơn` |

---

## 1. Module `rental` (Vehicle Rental Fee Calculator)

### `BUG-RENTAL-01` — Sai lệch đơn giá Xe tay ga (`scooter`)
* **Module:** `rental` (`sidepanel/modules/rental/constants.js` → `VEHICLES.scooter.price`)
* **Mô tả lỗi:** Dropdown trên giao diện hiển thị đơn giá Xe tay ga là `180.000đ/ngày`, nhưng cấu hình tính toán trong `constants.js` đang sử dụng `190.000đ/ngày`.
* **Giá trị đúng dự kiến:** `180000` (`180.000đ/ngày`)
* **Giá trị đang được cài đặt:** `190000` (`190.000đ/ngày`)
* **Điều kiện để tái hiện:**
  1. Chọn công cụ `rental` (mặc định).
  2. Chọn `scooter` tại `rental-vehicle-select`.
  3. Nhập `2` vào `rental-days-input`, không chọn dịch vụ bổ sung và không nhập mã giảm giá.
  4. Nhấn `rental-calculate-btn`.
* **Kết quả thực tế:** `rental-unit-price` hiển thị `190.000đ/ngày`, `rental-inv-rental-fee` hiển thị `380.000đ`, `rental-total-payment` hiển thị `380.000đ`.
* **Kết quả mong đợi:** `rental-unit-price` hiển thị `180.000đ/ngày`, `rental-inv-rental-fee` hiển thị `360.000đ`, `rental-total-payment` hiển thị `360.000đ`.
* **Gợi ý test case Playwright:**
  ```javascript
  test('BUG-RENTAL-01: Kiểm tra đơn giá Xe tay ga đúng 180.000đ/ngày', async ({ page }) => {
    await page.getByTestId('tool-selector').selectOption('rental');
    await page.getByTestId('rental-vehicle-select').selectOption('scooter');
    await page.getByTestId('rental-days-input').fill('2');
    await page.getByTestId('rental-calculate-btn').click();

    await expect(page.getByTestId('rental-unit-price')).toHaveText('180.000đ/ngày');
    await expect(page.getByTestId('rental-total-payment')).toHaveText('360.000đ');
  });
  ```

### `BUG-RENTAL-02` — Sai lệch phí Bảo hiểm xe (`INSURANCE_PER_DAY`)
* **Module:** `rental` (`sidepanel/modules/rental/constants.js` → `SERVICES.INSURANCE_PER_DAY`)
* **Mô tả lỗi:** Giao diện và chú thích hàm `calculateInsuranceFee` đều mô tả phí bảo hiểm là `50.000đ/ngày`, nhưng `constants.js` đang áp dụng `60.000đ/ngày`.
* **Giá trị đúng dự kiến:** `50000` (`50.000đ/ngày`)
* **Giá trị đang được cài đặt:** `60000` (`60.000đ/ngày`)
* **Điều kiện để tái hiện:**
  1. Chọn công cụ `rental`.
  2. Chọn `manual_bike` (120.000đ/ngày) tại `rental-vehicle-select`.
  3. Nhập `3` vào `rental-days-input`.
  4. Bật toggle `rental-service-insurance`.
  5. Nhấn `rental-calculate-btn`.
* **Kết quả thực tế:** `rental-inv-insurance-fee` hiển thị `180.000đ`, `rental-total-payment` hiển thị `540.000đ`.
* **Kết quả mong đợi:** `rental-inv-insurance-fee` hiển thị `150.000đ`, `rental-total-payment` hiển thị `510.000đ`.
* **Gợi ý test case Playwright:**
  ```javascript
  test('BUG-RENTAL-02: Kiểm tra phí bảo hiểm xe đúng 50.000đ/ngày', async ({ page }) => {
    await page.getByTestId('tool-selector').selectOption('rental');
    await page.getByTestId('rental-vehicle-select').selectOption('manual_bike');
    await page.getByTestId('rental-days-input').fill('3');
    await page.getByTestId('rental-service-insurance').check();
    await page.getByTestId('rental-calculate-btn').click();

    await expect(page.getByTestId('rental-inv-insurance-fee')).toHaveText('150.000đ');
    await expect(page.getByTestId('rental-total-payment')).toHaveText('510.000đ');
  });
  ```

### `BUG-RENTAL-03` — Sai tỷ lệ giảm giá mã `SALE10`
* **Module:** `rental` (`sidepanel/modules/rental/constants.js` → `DISCOUNTS.SALE10.value`)
* **Mô tả lỗi:** Mã `SALE10` theo nghiệp vụ giảm `10%` trên tiền thuê xe gốc, nhưng `constants.js` đang cấu hình `0.05` (`5%`).
* **Giá trị đúng dự kiến:** `0.10` (`10%`)
* **Giá trị đang được cài đặt:** `0.05` (`5%`)
* **Điều kiện để tái hiện:**
  1. Chọn công cụ `rental`.
  2. Chọn `car_7` (1.000.000đ/ngày) tại `rental-vehicle-select`.
  3. Nhập `1` vào `rental-days-input`.
  4. Nhập `SALE10` vào `rental-discount-input`, nhấn `rental-apply-discount-btn`.
  5. Nhấn `rental-calculate-btn`.
* **Kết quả thực tế:** `rental-inv-discount-amount` hiển thị `50.000đ`, `rental-total-payment` hiển thị `950.000đ`.
* **Kết quả mong đợi:** `rental-inv-discount-amount` hiển thị `100.000đ`, `rental-total-payment` hiển thị `900.000đ`.
* **Gợi ý test case Playwright:**
  ```javascript
  test('BUG-RENTAL-03: Kiểm tra mã SALE10 giảm đúng 10%', async ({ page }) => {
    await page.getByTestId('tool-selector').selectOption('rental');
    await page.getByTestId('rental-vehicle-select').selectOption('car_7');
    await page.getByTestId('rental-days-input').fill('1');
    await page.getByTestId('rental-discount-input').fill('SALE10');
    await page.getByTestId('rental-apply-discount-btn').click();
    await page.getByTestId('rental-calculate-btn').click();

    await expect(page.getByTestId('rental-inv-discount-amount')).toHaveText('100.000đ');
    await expect(page.getByTestId('rental-total-payment')).toHaveText('900.000đ');
  });
  ```

---

## 2. Module `cinema` (Cinema Ticket Calculator)

### `BUG-CINEMA-01` — Sai lệch đơn giá Ghế VIP (`seat_vip`)
* **Module:** `cinema` (`sidepanel/modules/cinema/constants.js` → `RATES.seat_vip`)
* **Mô tả lỗi:** Dropdown trên giao diện hiển thị Ghế VIP là `100.000đ/vé`, nhưng `constants.js` đang tính `110.000đ/vé`.
* **Giá trị đúng dự kiến:** `100000` (`100.000đ/vé`)
* **Giá trị đang được cài đặt:** `110000` (`110.000đ/vé`)
* **Điều kiện để tái hiện:**
  1. Chuyển dropdown `tool-selector` sang `cinema`.
  2. Chọn `seat_vip` tại `cinema-seat-select`.
  3. Nhập `2` vào `cinema-quantity-input`.
  4. Nhấn `cinema-calculate-btn`.
* **Kết quả thực tế:** `cinema-unit-price` hiển thị `110.000đ/vé`, `cinema-inv-base-total` hiển thị `220.000đ`, `cinema-total-payment` hiển thị `220.000đ`.
* **Kết quả mong đợi:** `cinema-unit-price` hiển thị `100.000đ/vé`, `cinema-inv-base-total` hiển thị `200.000đ`, `cinema-total-payment` hiển thị `200.000đ`.
* **Gợi ý test case Playwright:**
  ```javascript
  test('BUG-CINEMA-01: Kiểm tra đơn giá ghế VIP đúng 100.000đ/vé', async ({ page }) => {
    await page.getByTestId('tool-selector').selectOption('cinema');
    await page.getByTestId('cinema-seat-select').selectOption('seat_vip');
    await page.getByTestId('cinema-quantity-input').fill('2');
    await page.getByTestId('cinema-calculate-btn').click();

    await expect(page.getByTestId('cinema-inv-unit-price')).toHaveText('100.000đ');
    await expect(page.getByTestId('cinema-total-payment')).toHaveText('200.000đ');
  });
  ```

### `BUG-CINEMA-02` — Sai lệch phụ thu 3D / IMAX (`fee_imax`)
* **Module:** `cinema` (`sidepanel/modules/cinema/constants.js` → `RATES.fee_imax`)
* **Mô tả lỗi:** Giao diện hiển thị phụ thu Suất chiếu 3D / IMAX là `40.000đ/vé`, nhưng `constants.js` đang tính `50.000đ/vé`.
* **Giá trị đúng dự kiến:** `40000` (`40.000đ/vé`)
* **Giá trị đang được cài đặt:** `50000` (`50.000đ/vé`)
* **Điều kiện để tái hiện:**
  1. Chuyển dropdown `tool-selector` sang `cinema`.
  2. Chọn `seat_standard` (80.000đ/vé) tại `cinema-seat-select`.
  3. Nhập `2` vào `cinema-quantity-input`.
  4. Bật toggle `cinema-service-imax`.
  5. Nhấn `cinema-calculate-btn`.
* **Kết quả thực tế:** `cinema-inv-fee-imax` hiển thị `100.000đ`, `cinema-total-payment` hiển thị `260.000đ`.
* **Kết quả mong đợi:** `cinema-inv-fee-imax` hiển thị `80.000đ`, `cinema-total-payment` hiển thị `240.000đ`.
* **Gợi ý test case Playwright:**
  ```javascript
  test('BUG-CINEMA-02: Kiểm tra phụ thu IMAX đúng 40.000đ/vé', async ({ page }) => {
    await page.getByTestId('tool-selector').selectOption('cinema');
    await page.getByTestId('cinema-seat-select').selectOption('seat_standard');
    await page.getByTestId('cinema-quantity-input').fill('2');
    await page.getByTestId('cinema-service-imax').check();
    await page.getByTestId('cinema-calculate-btn').click();

    await expect(page.getByTestId('cinema-inv-fee-imax')).toHaveText('80.000đ');
    await expect(page.getByTestId('cinema-total-payment')).toHaveText('240.000đ');
  });
  ```

### `BUG-CINEMA-03` — Sai tỷ lệ giảm giá mã `CINE10`
* **Module:** `cinema` (`sidepanel/modules/cinema/constants.js` → `DISCOUNTS.CINE10.value`)
* **Mô tả lỗi:** Mã giảm giá `CINE10` dự kiến giảm `10%`, nhưng `constants.js` đang cấu hình `0.05` (`5%`).
* **Giá trị đúng dự kiến:** `0.10` (`10%`)
* **Giá trị đang được cài đặt:** `0.05` (`5%`)
* **Điều kiện để tái hiện:**
  1. Chuyển dropdown `tool-selector` sang `cinema`.
  2. Chọn `seat_standard` (80.000đ/vé) và nhập `5` vé (`400.000đ`).
  3. Nhập `CINE10` vào `cinema-discount-input`, nhấn `cinema-apply-discount-btn`.
  4. Nhấn `cinema-calculate-btn`.
* **Kết quả thực tế:** `cinema-inv-discount-amount` hiển thị `-20.000đ`, `cinema-total-payment` hiển thị `380.000đ`.
* **Kết quả mong đợi:** `cinema-inv-discount-amount` hiển thị `-40.000đ`, `cinema-total-payment` hiển thị `360.000đ`.
* **Gợi ý test case Playwright:**
  ```javascript
  test('BUG-CINEMA-03: Kiểm tra mã CINE10 giảm đúng 10%', async ({ page }) => {
    await page.getByTestId('tool-selector').selectOption('cinema');
    await page.getByTestId('cinema-seat-select').selectOption('seat_standard');
    await page.getByTestId('cinema-quantity-input').fill('5');
    await page.getByTestId('cinema-discount-input').fill('CINE10');
    await page.getByTestId('cinema-apply-discount-btn').click();
    await page.getByTestId('cinema-calculate-btn').click();

    await expect(page.getByTestId('cinema-inv-discount-amount')).toHaveText('-40.000đ');
    await expect(page.getByTestId('cinema-total-payment')).toHaveText('360.000đ');
  });
  ```

---

## 3. Module `parking` (Parking Fee Calculator)

### `BUG-PARKING-01` — Sai lệch đơn giá gửi giờ Ô tô 7 chỗ (`car_7`)
* **Module:** `parking` (`sidepanel/modules/parking/constants.js` → `VEHICLES.car_7.hourlyRate`)
* **Mô tả lỗi:** Giao diện hiển thị đơn giá gửi Ô tô 7 chỗ là `30.000đ/giờ`, nhưng `constants.js` đang cấu hình `35.000đ/giờ`.
* **Giá trị đúng dự kiến:** `30000` (`30.000đ/giờ`)
* **Giá trị đang được cài đặt:** `35000` (`35.000đ/giờ`)
* **Điều kiện để tái hiện:**
  1. Chuyển dropdown `tool-selector` sang `parking`.
  2. Chọn `car_7` tại `parking-vehicle-select`.
  3. Nhập ngày/giờ vào: `2026-12-01` lúc `08:00`, ngày/giờ ra: `2026-12-01` lúc `10:00` (đúng 2 giờ).
  4. Nhấn `parking-calculate-btn`.
* **Kết quả thực tế:** `parking-unit-price` hiển thị `35.000đ/giờ`, `parking-inv-base-fee` hiển thị `70.000đ`, `parking-total-payment` hiển thị `70.000đ`.
* **Kết quả mong đợi:** `parking-unit-price` hiển thị `30.000đ/giờ`, `parking-inv-base-fee` hiển thị `60.000đ`, `parking-total-payment` hiển thị `60.000đ`.
* **Gợi ý test case Playwright:**
  ```javascript
  test('BUG-PARKING-01: Kiểm tra đơn giá gửi Ô tô 7 chỗ đúng 30.000đ/giờ', async ({ page }) => {
    await page.getByTestId('tool-selector').selectOption('parking');
    await page.getByTestId('parking-vehicle-select').selectOption('car_7');
    await page.getByTestId('parking-checkin-date').fill('2026-12-01');
    await page.getByTestId('parking-checkin-time').fill('08:00');
    await page.getByTestId('parking-checkout-date').fill('2026-12-01');
    await page.getByTestId('parking-checkout-time').fill('10:00');
    await page.getByTestId('parking-calculate-btn').click();

    await expect(page.getByTestId('parking-inv-unit-price')).toHaveText('30.000đ/giờ');
    await expect(page.getByTestId('parking-total-payment')).toHaveText('60.000đ');
  });
  ```

### `BUG-PARKING-02` — Sai quy tắc làm tròn thời gian gửi xe khi có phút lẻ
* **Module:** `parking` (`sidepanel/modules/parking/calculator.js` → `calculateBilledHours`)
* **Mô tả lỗi:** Theo quy tắc tính phí bãi đỗ xe, thời gian gửi có phút lẻ phải được làm tròn **lên** theo block giờ (`Math.ceil`), nhưng hàm `calculateBilledHours` đang dùng `Math.floor` (tối thiểu 1 giờ).
* **Giá trị đúng dự kiến:** `Math.ceil(totalMinutes / 60)` (VD: 1 giờ 30 phút = `2 giờ`)
* **Giá trị đang được cài đặt:** `Math.max(1, Math.floor(totalMinutes / 60))` (VD: 1 giờ 30 phút = `1 giờ`)
* **Điều kiện để tái hiện:**
  1. Chuyển dropdown `tool-selector` sang `parking`.
  2. Chọn `motorbike` (`5.000đ/giờ`) tại `parking-vehicle-select`.
  3. Nhập ngày/giờ vào: `2026-12-01` lúc `08:00`, ngày/giờ ra: `2026-12-01` lúc `09:30` (1 giờ 30 phút).
  4. Nhấn `parking-calculate-btn`.
* **Kết quả thực tế:** `parking-inv-billed-hours` hiển thị `1 giờ`, `parking-inv-base-fee` hiển thị `5.000đ`, `parking-total-payment` hiển thị `5.000đ`.
* **Kết quả mong đợi:** `parking-inv-billed-hours` hiển thị `2 giờ`, `parking-inv-base-fee` hiển thị `10.000đ`, `parking-total-payment` hiển thị `10.000đ`.
* **Gợi ý test case Playwright:**
  ```javascript
  test('BUG-PARKING-02: Kiểm tra làm tròn lên giờ lẻ khi gửi xe 1h30p', async ({ page }) => {
    await page.getByTestId('tool-selector').selectOption('parking');
    await page.getByTestId('parking-vehicle-select').selectOption('motorbike');
    await page.getByTestId('parking-checkin-date').fill('2026-12-01');
    await page.getByTestId('parking-checkin-time').fill('08:00');
    await page.getByTestId('parking-checkout-date').fill('2026-12-01');
    await page.getByTestId('parking-checkout-time').fill('09:30');
    await page.getByTestId('parking-calculate-btn').click();

    await expect(page.getByTestId('parking-inv-billed-hours')).toHaveText('2 giờ');
    await expect(page.getByTestId('parking-total-payment')).toHaveText('10.000đ');
  });
  ```

---

## 4. Module `shipping` (Shipping Fee Calculator)

### `BUG-SHIPPING-01` — Sai đơn giá phụ phí khối lượng vượt ngưỡng (`EXTRA_WEIGHT_PER_KG`)
* **Module:** `shipping` (`sidepanel/modules/shipping/constants.js` → `SURCHARGES.EXTRA_WEIGHT_PER_KG`)
* **Mô tả lỗi:** Giao diện thông báo vượt quá 2 kg sẽ phụ thu `5.000đ/kg`, nhưng `constants.js` đang cấu hình `7.000đ/kg`.
* **Giá trị đúng dự kiến:** `5000` (`5.000đ/kg`)
* **Giá trị đang được cài đặt:** `7000` (`7.000đ/kg`)
* **Điều kiện để tái hiện:**
  1. Chuyển dropdown `tool-selector` sang `shipping`.
  2. Chọn dịch vụ `standard` (20.000đ) tại `shipping-service-select`.
  3. Chọn khu vực `inner_city` (+0đ) tại `shipping-zone-select`.
  4. Nhập `5` vào `shipping-weight-input` (vượt 3 kg), để trống `shipping-distance-input`.
  5. Nhấn `shipping-calculate-btn`.
* **Kết quả thực tế:** `shipping-inv-weight-fee` hiển thị `21.000đ`, `shipping-total-payment` hiển thị `41.000đ`.
* **Kết quả mong đợi:** `shipping-inv-weight-fee` hiển thị `15.000đ`, `shipping-total-payment` hiển thị `35.000đ`.
* **Gợi ý test case Playwright:**
  ```javascript
  test('BUG-SHIPPING-01: Kiểm tra phụ phí khối lượng vượt 2kg đúng 5.000đ/kg', async ({ page }) => {
    await page.getByTestId('tool-selector').selectOption('shipping');
    await page.getByTestId('shipping-service-select').selectOption('standard');
    await page.getByTestId('shipping-zone-select').selectOption('inner_city');
    await page.getByTestId('shipping-weight-input').fill('5');
    await page.getByTestId('shipping-calculate-btn').click();

    await expect(page.getByTestId('shipping-inv-weight-fee')).toHaveText('15.000đ');
    await expect(page.getByTestId('shipping-total-payment')).toHaveText('35.000đ');
  });
  ```

### `BUG-SHIPPING-02` — Sai mức phí thu hộ COD (`COD_FLAT`)
* **Module:** `shipping` (`sidepanel/modules/shipping/constants.js` → `EXTRA_SERVICES.COD_FLAT`)
* **Mô tả lỗi:** Giao diện hiển thị phí dịch vụ Thu hộ COD là `15.000đ/đơn`, nhưng `constants.js` đang tính `20.000đ/đơn`.
* **Giá trị đúng dự kiến:** `15000` (`15.000đ/đơn`)
* **Giá trị đang được cài đặt:** `20000` (`20.000đ/đơn`)
* **Điều kiện để tái hiện:**
  1. Chuyển dropdown `tool-selector` sang `shipping`.
  2. Chọn dịch vụ `standard` (20.000đ) và khu vực `inner_city` (+0đ).
  3. Nhập `1` vào `shipping-weight-input` (không phụ phí khối lượng).
  4. Bật toggle `shipping-service-cod`.
  5. Nhấn `shipping-calculate-btn`.
* **Kết quả thực tế:** `shipping-inv-cod-fee` hiển thị `20.000đ`, `shipping-total-payment` hiển thị `40.000đ`.
* **Kết quả mong đợi:** `shipping-inv-cod-fee` hiển thị `15.000đ`, `shipping-total-payment` hiển thị `35.000đ`.
* **Gợi ý test case Playwright:**
  ```javascript
  test('BUG-SHIPPING-02: Kiểm tra phí thu hộ COD đúng 15.000đ/đơn', async ({ page }) => {
    await page.getByTestId('tool-selector').selectOption('shipping');
    await page.getByTestId('shipping-service-select').selectOption('standard');
    await page.getByTestId('shipping-zone-select').selectOption('inner_city');
    await page.getByTestId('shipping-weight-input').fill('1');
    await page.getByTestId('shipping-service-cod').check();
    await page.getByTestId('shipping-calculate-btn').click();

    await expect(page.getByTestId('shipping-inv-cod-fee')).toHaveText('15.000đ');
    await expect(page.getByTestId('shipping-total-payment')).toHaveText('35.000đ');
  });
  ```