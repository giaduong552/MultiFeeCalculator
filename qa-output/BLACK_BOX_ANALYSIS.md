# PHÂN TÍCH KIỂM THỬ HỘP ĐEN (BLACK-BOX TESTING ANALYSIS)

**Dự án:** Multi Fee Calculator (Bee Tools)  
**Phạm vi:** Module `cinema` (Tính tiền vé xem phim) & Module `shipping` (Tính phí vận chuyển)  
**Kỹ thuật áp dụng:** Phân vùng tương đương (Equivalence Partitioning - EP), Phân tích giá trị biên (Boundary Value Analysis - BVA), Bảng quyết định (Decision Table - DT), Kiểm thử trạng thái giao diện & Đặt lại (UI State & Reset).

---

## PHẦN A — MODULE `cinema` (TÍNH TIỀN VÉ XEM PHIM)

### Bảng 1a: Phân vùng tương đương (Equivalence Class Partitioning — Cinema)

| Mã phân vùng | Trường / Đầu vào | Mô tả phân vùng | Loại phân vùng | Giá trị đại diện | Kết quả mong đợi theo nghiệp vụ | Test Case ID ánh xạ |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `EC-CIN-01` | `cinema-seat-select` | Chưa chọn loại ghế (rỗng `""`) | Không hợp lệ | `""` | Báo lỗi `"Vui lòng chọn loại ghế."`, ẩn hóa đơn | `TC-CINEMA-BB-01`, `TC-CINEMA-BB-02` |
| `EC-CIN-02` | `cinema-seat-select` | Ghế tiêu chuẩn (`seat_standard`) | Hợp lệ | `"seat_standard"` | Đơn giá `80.000đ/vé`, cho phép chọn HSSV U22 | `TC-CINEMA-BB-08`, `TC-CINEMA-BB-09` |
| `EC-CIN-03` | `cinema-seat-select` | Ghế VIP (`seat_vip`) | Hợp lệ | `"seat_vip"` | Đơn giá `100.000đ/vé`, cho phép chọn HSSV U22 | `TC-CINEMA-BB-10`, `TC-CINEMA-BB-19` |
| `EC-CIN-04` | `cinema-seat-select` | Ghế Sweetbox (`seat_sweetbox`) | Hợp lệ | `"seat_sweetbox"` | Đơn giá `180.000đ/vé`, vô hiệu hóa HSSV U22 | `TC-CINEMA-BB-11`, `TC-CINEMA-BB-16` |
| `EC-CIN-05` | `cinema-quantity-input` | Chuỗi rỗng | Không hợp lệ | `""` | Báo lỗi `"Vui lòng nhập số lượng vé."` | `TC-CINEMA-BB-02` |
| `EC-CIN-06` | `cinema-quantity-input` | Số nguyên nhỏ hơn 1 ($\le 0$) | Không hợp lệ | `"0"`, `"-2"` | Báo lỗi `"Số lượng vé phải lớn hơn hoặc bằng 1."` | `TC-CINEMA-BB-03`, `TC-CINEMA-BB-05` |
| `EC-CIN-07` | `cinema-quantity-input` | Số nguyên hợp lệ trong đoạn $[1, 10]$ | Hợp lệ | `"1"`, `"2"`, `"5"`, `"10"` | Chấp nhận số lượng vé, tính tiền vé gốc chính xác | `TC-CINEMA-BB-08`..`TC-CINEMA-BB-17` |
| `EC-CIN-08` | `cinema-quantity-input` | Số nguyên lớn hơn 10 ($> 10$) | Không hợp lệ | `"11"` | Báo lỗi `"Số lượng vé không được vượt quá 10 vé."` | `TC-CINEMA-BB-04` |
| `EC-CIN-09` | `cinema-quantity-input` | Số thực / thập phân | Không hợp lệ | `"2.5"` | Báo lỗi `"Số lượng vé phải là số nguyên."` | `TC-CINEMA-BB-06` |
| `EC-CIN-10` | `cinema-quantity-input` | Chuỗi ký tự chữ / ký tự đặc biệt | Không hợp lệ | `"abc"` | Báo lỗi `"Số lượng vé không hợp lệ."` | `TC-CINEMA-BB-07` |
| `EC-CIN-11` | Dịch vụ bổ sung | Suất chiếu 3D / IMAX (`cinema-service-imax`) | Hợp lệ | `checked` / `unchecked` | Bật: `+40.000đ × số vé`; Tắt: `0đ` | `TC-CINEMA-BB-12`, `TC-CINEMA-BB-19` |
| `EC-CIN-12` | Dịch vụ bổ sung | Combo Bắp Nước Family (`cinema-service-combo`) | Hợp lệ | `checked` / `unchecked` | Bật: `+70.000đ/lần đặt`; Tắt: `0đ` | `TC-CINEMA-BB-13`, `TC-CINEMA-BB-14` |
| `EC-CIN-13` | Dịch vụ bổ sung | Ưu đãi HSSV U22 (`cinema-service-student`) | Hợp lệ có ràng buộc | `checked` (ghế thường/VIP) | Giảm `20%` tiền vé gốc; bị khóa nếu chọn Sweetbox | `TC-CINEMA-BB-11`, `TC-CINEMA-BB-14`, `TC-CINEMA-BB-19` |
| `EC-CIN-14` | `cinema-discount-input` | Bỏ trống mã giảm giá | Hợp lệ | `""` | Hóa đơn hiển thị `"Không áp dụng"`, giảm `0đ` | `TC-CINEMA-BB-08` |
| `EC-CIN-15` | `cinema-discount-input` | Mã giảm theo % hợp lệ (`CINE10`, `CINE20`) | Hợp lệ | `"CINE10"`, `"cine20"` | `CINE10` giảm 10% (tối đa 100k); `CINE20` giảm 20% (tối đa 200k) | `TC-CINEMA-BB-15`, `TC-CINEMA-BB-16`, `TC-CINEMA-BB-19` |
| `EC-CIN-16` | `cinema-discount-input` | Mã cố định `FIXED50` khi tạm tính $< 200.000\text{đ}$ | Không hợp lệ (điều kiện) | `"FIXED50"` (đơn `160.000đ`) | Báo `"Đơn hàng chưa đủ điều kiện áp dụng mã giảm giá."` | `TC-CINEMA-BB-17` |
| `EC-CIN-17` | `cinema-discount-input` | Mã cố định `FIXED50` khi tạm tính $\ge 200.000\text{đ}$ | Hợp lệ | `"FIXED50"` (đơn `240.000đ`) | Giảm cố định `50.000đ` | `TC-CINEMA-BB-17` |
| `EC-CIN-18` | `cinema-discount-input` | Mã không tồn tại trong hệ thống | Không hợp lệ | `"INVALID99"` | Báo lỗi `"Mã giảm giá không hợp lệ."`, ẩn hóa đơn | `TC-CINEMA-BB-18` |

---

### Bảng 2a: Phân tích giá trị biên (Boundary Value Analysis — Cinema)

| Mã biên | Tham số kiểm tra | Miền hợp lệ / Ngưỡng quy định | Điểm biên kiểm tra | Giá trị đầu vào | Kết quả mong đợi | Test Case ID ánh xạ |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `BVA-CIN-01` | Số lượng vé (`qty`) | $[1, 10]$ vé (nguyên) | Dưới biên dưới (`min - 1`) | `0` | Báo lỗi `"Số lượng vé phải lớn hơn hoặc bằng 1."` | `TC-CINEMA-BB-03` |
| `BVA-CIN-02` | Số lượng vé (`qty`) | $[1, 10]$ vé (nguyên) | Tại biên dưới (`min`) | `1` | Hợp lệ; Ghế tiêu chuẩn tính `80.000đ` | `TC-CINEMA-BB-08` |
| `BVA-CIN-03` | Số lượng vé (`qty`) | $[1, 10]$ vé (nguyên) | Sát trên biên dưới (`min + 1`) | `2` | Hợp lệ; Ghế tiêu chuẩn `160.000đ` / VIP `200.000đ` | `TC-CINEMA-BB-10`, `TC-CINEMA-BB-12`, `TC-CINEMA-BB-14` |
| `BVA-CIN-04` | Số lượng vé (`qty`) | $[1, 10]$ vé (nguyên) | Tại biên trên (`max`) | `10` | Hợp lệ; Ghế tiêu chuẩn tính `800.000đ` | `TC-CINEMA-BB-09` |
| `BVA-CIN-05` | Số lượng vé (`qty`) | $[1, 10]$ vé (nguyên) | Trên biên trên (`max + 1`) | `11` | Báo lỗi `"Số lượng vé không được vượt quá 10 vé."` | `TC-CINEMA-BB-04` |
| `BVA-CIN-06` | Đơn tối thiểu `FIXED50` | `subTotal >= 200.000đ` | Dưới ngưỡng (`160.000đ < 200.000đ`) | `2` vé thường + `FIXED50` | Từ chối áp dụng: `"Đơn hàng chưa đủ điều kiện..."` | `TC-CINEMA-BB-17` |
| `BVA-CIN-07` | Đơn tối thiểu `FIXED50` | `subTotal >= 200.000đ` | Vượt ngưỡng (`240.000đ >= 200.000đ`) | `3` vé thường + `FIXED50` | Áp dụng thành công, giảm `-50.000đ`, còn `190.000đ` | `TC-CINEMA-BB-17` |
| `BVA-CIN-08` | Trần giảm tối đa `CINE20` | Giảm 20%, tối đa `200.000đ` (chạm trần tại `subTotal = 1.000.000đ`) | Vượt trần (`subTotal = 1.080.000đ`, 20% = `216.000đ`) | `6` vé Sweetbox + `cine20` | Tiền giảm bị chặn ở `-200.000đ`, thanh toán `880.000đ` | `TC-CINEMA-BB-16` |

---

### Bảng 3a: Bảng quyết định (Decision Table — Cinema)

| Điều kiện / Hành động | R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 | R9 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **C1: Loại ghế hợp lệ** | Không (`""`) | `standard` | `vip` | `sweetbox` | `standard` | `standard` | `sweetbox` | `standard` | `vip` |
| **C2: Số lượng vé $[1..10]$** | Không (`""`) | Có (`1..10`) | Có (`2`) | Có (`2`) | Có (`2`) | Có (`5`) | Có (`6`) | Có (`2 -> 3`) | Có (`3`) |
| **C3: Suất chiếu 3D / IMAX** | - | Không | Không | Không | Có / Không | Không | Không | Không | Có |
| **C4: Combo Bắp Nước** | - | Không / Có | Không | Không | Không / Có | Không | Không | Không | Có |
| **C5: Ưu đãi HSSV U22** | - | Không | Không | Tự khóa | Không / Có | Không | Khóa | Không | Có |
| **C6: Mã giảm giá** | Không | Không | Không | Không | Không | `CINE10` | `cine20` | `FIXED50` | `CINE10` |
| **A1: Báo lỗi đầu vào / voucher** | Có | Không | Không | Không | Không | Không | Không | Khi 2 vé | Không |
| **A2: Khóa toggle HSSV U22** | Không | Không | Không | Có | Không | Không | Có | Không | Không |
| **A3: Áp dụng giảm HSSV 20% giá gốc** | Không | Không | Không | Không | Khi bật C5 | Không | Không | Không | Có (`-60k`) |
| **A4: Áp dụng Voucher trên tạm tính** | Không | Không | Không | Không | Không | `-10%` (`-40k`) | Trần `-200k` | Khi 3 vé (`-50k`) | `-10%` (`-43k`) |
| **A5: Xuất hóa đơn chi tiết** | Không | Có | Có (`200k`*) | Có (`360k`) | Có | Có (`360k`*) | Có (`880k`) | Có (`190k`) | Có (`387k`*) |
| **Test Case ID ánh xạ** | `TC-CINEMA-BB-02` | `TC-CINEMA-BB-08`, `09`, `13` | `TC-CINEMA-BB-10` | `TC-CINEMA-BB-11` | `TC-CINEMA-BB-12`, `14` | `TC-CINEMA-BB-15` | `TC-CINEMA-BB-16` | `TC-CINEMA-BB-17` | `TC-CINEMA-BB-19` |

*(Ghi chú `*`: Giá trị mong đợi theo đặc tả nghiệp vụ; thực tế phát hiện các lỗi cố ý `BUG-CINEMA-01`, `BUG-CINEMA-02`, `BUG-CINEMA-03`.)*

---

## PHẦN B — MODULE `shipping` (TÍNH PHÍ VẬN CHUYỂN)

### Bảng 1b: Phân vùng tương đương (Equivalence Class Partitioning — Shipping)

| Mã phân vùng | Trường / Đầu vào | Mô tả phân vùng | Loại phân vùng | Giá trị đại diện | Kết quả mong đợi theo nghiệp vụ | Test Case ID ánh xạ |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `EC-SHP-01` | `shipping-service-select` | Chưa chọn loại dịch vụ (`""`) | Không hợp lệ | `""` | Báo lỗi `"Vui lòng chọn loại dịch vụ vận chuyển."` | `TC-SHIPPING-BB-01`, `TC-SHIPPING-BB-02` |
| `EC-SHP-02` | `shipping-service-select` | Các gói hợp lệ (`standard`, `fast`, `express`) | Hợp lệ | `"standard"`, `"fast"`, `"express"` | Phí cơ bản lần lượt `20.000đ`, `35.000đ`, `50.000đ` | `TC-SHIPPING-BB-08`, `12`, `13` |
| `EC-SHP-03` | `shipping-zone-select` | Chưa chọn khu vực (`""`) | Không hợp lệ | `""` | Báo lỗi `"Vui lòng chọn khu vực gửi hàng."` | `TC-SHIPPING-BB-02` |
| `EC-SHP-04` | `shipping-zone-select` | Các khu vực hợp lệ (`inner_city`, `suburban`, `inter_province`) | Hợp lệ | `"inner_city"`, `"suburban"`, `"inter_province"` | Phụ phí khu vực lần lượt `0đ`, `15.000đ`, `30.000đ` | `TC-SHIPPING-BB-08`, `12`, `13` |
| `EC-SHP-05` | `shipping-weight-input` | Bỏ trống khối lượng (`""`) | Không hợp lệ | `""` | Báo lỗi `"Vui lòng nhập khối lượng hàng hóa."` | `TC-SHIPPING-BB-02` |
| `EC-SHP-06` | `shipping-weight-input` | Số nhỏ hơn `0.1` kg ($\le 0$ hoặc $< 0.1$) | Không hợp lệ | `"0"` | Báo lỗi `"Khối lượng hàng hóa phải lớn hơn hoặc bằng 0.1 kg."` | `TC-SHIPPING-BB-03` |
| `EC-SHP-07` | `shipping-weight-input` | Khối lượng miễn phụ phí $[0.1, 2]$ kg | Hợp lệ | `"0.1"`, `"1.5"`, `"2"` | Hợp lệ, phụ phí khối lượng = `0đ` | `TC-SHIPPING-BB-08`, `09`, `12` |
| `EC-SHP-08` | `shipping-weight-input` | Khối lượng có phụ phí $(2, 100]$ kg | Hợp lệ | `"2.1"`, `"4.2"`, `"100"` | Phụ phí `ceil(w - 2) × 5.000đ/kg` | `TC-SHIPPING-BB-10`, `11`, `19` |
| `EC-SHP-09` | `shipping-weight-input` | Khối lượng vượt quá `100` kg | Không hợp lệ | `"100.1"` | Báo lỗi `"Khối lượng hàng hóa không được vượt quá 100 kg."` | `TC-SHIPPING-BB-04` |
| `EC-SHP-10` | `shipping-weight-input` | Sai định dạng số (dấu phẩy `,`, ký tự chữ) | Không hợp lệ | `"2,5"`, `"abc"` | Báo lỗi `"Khối lượng hàng hóa không hợp lệ."` | `TC-SHIPPING-BB-05` |
| `EC-SHP-11` | `shipping-distance-input` | Bỏ trống (tùy chọn) | Hợp lệ | `""` | Mặc định `0 km`, hiển thị `"Không nhập (0 km)"`, phụ phí `0đ` | `TC-SHIPPING-BB-08`, `10`, `15` |
| `EC-SHP-12` | `shipping-distance-input` | Khoảng cách miễn phụ phí $[0, 10]$ km | Hợp lệ | `"0"`, `"8"`, `"10"` | Hiển thị `"<d> km"`, phụ phí khoảng cách = `0đ` | `TC-SHIPPING-BB-09`, `12`, `20` |
| `EC-SHP-13` | `shipping-distance-input` | Khoảng cách có phụ phí $(10, 2000]$ km | Hợp lệ | `"10.2"`, `"15.5"`, `"2000"` | Phụ phí `ceil(d - 10) × 2.000đ/km` | `TC-SHIPPING-BB-13`, `14`, `18`, `19` |
| `EC-SHP-14` | `shipping-distance-input` | Khoảng cách âm ($< 0$) hoặc vượt `2000` km | Không hợp lệ | `"-1"`, `"2000.5"` | Báo lỗi biên dưới / biên trên tương ứng | `TC-SHIPPING-BB-06` |
| `EC-SHP-15` | `shipping-distance-input` | Ký tự không hợp lệ | Không hợp lệ | `"15km"` | Báo lỗi `"Khoảng cách vận chuyển không hợp lệ."` | `TC-SHIPPING-BB-07` |
| `EC-SHP-16` | Dịch vụ bổ sung | Giao tận nơi (`15k`), Thu hộ COD (`15k`), Bảo hiểm (`25k`) | Hợp lệ | Bật từng dịch vụ / tổ hợp | Cộng đúng mức phí cố định theo từng dịch vụ được bật | `TC-SHIPPING-BB-15`..`TC-SHIPPING-BB-19` |

---

### Bảng 2b: Phân tích giá trị biên (Boundary Value Analysis — Shipping)

| Mã biên | Tham số kiểm tra | Miền hợp lệ / Ngưỡng quy định | Điểm biên kiểm tra | Giá trị đầu vào | Kết quả mong đợi | Test Case ID ánh xạ |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `BVA-SHP-01` | Khối lượng (`weight`) | $[0.1, 100]$ kg | Dưới biên dưới (`< 0.1`) | `0` | Báo lỗi `"Khối lượng hàng hóa phải lớn hơn hoặc bằng 0.1 kg."` | `TC-SHIPPING-BB-03` |
| `BVA-SHP-02` | Khối lượng (`weight`) | $[0.1, 100]$ kg | Tại biên dưới (`0.1`) | `0.1` | Hợp lệ; phụ phí khối lượng = `0đ` | `TC-SHIPPING-BB-08` |
| `BVA-SHP-03` | Ngưỡng miễn phí khối lượng | Miễn phụ phí khi `weight <= 2` kg | Đúng ngưỡng miễn phí (`2.0`) | `2` | Phụ phí khối lượng = `0đ` | `TC-SHIPPING-BB-09` |
| `BVA-SHP-04` | Ngưỡng miễn phí khối lượng | Phụ thu từ `> 2` kg | Sát trên ngưỡng miễn phí (`2.1`) | `2.1` | Làm tròn lên `1 kg` vượt × `5.000đ` = `5.000đ` | `TC-SHIPPING-BB-10` |
| `BVA-SHP-05` | Khối lượng (`weight`) | $[0.1, 100]$ kg | Tại biên trên (`100`) | `100` | Hợp lệ; vượt `98 kg` × `5.000đ` = `490.000đ` | `TC-SHIPPING-BB-11` |
| `BVA-SHP-06` | Khối lượng (`weight`) | $[0.1, 100]$ kg | Trên biên trên (`100.1`) | `100.1` | Báo lỗi `"Khối lượng hàng hóa không được vượt quá 100 kg."` | `TC-SHIPPING-BB-04` |
| `BVA-SHP-07` | Khoảng cách (`distance`) | $[0, 2000]$ km | Dưới biên dưới (`-1`) | `-1` | Báo lỗi `"Khoảng cách vận chuyển phải lớn hơn hoặc bằng 0 km."` | `TC-SHIPPING-BB-06` |
| `BVA-SHP-08` | Khoảng cách (`distance`) | $[0, 2000]$ km | Tại biên dưới (`0`) | `0` | Hợp lệ; hiển thị `"0 km"`, phụ phí khoảng cách = `0đ` | `TC-SHIPPING-BB-09` |
| `BVA-SHP-09` | Ngưỡng miễn phí khoảng cách | Miễn phụ phí khi `distance <= 10` km | Đúng ngưỡng miễn phí (`10`) | `10` | Phụ phí khoảng cách = `0đ` | `TC-SHIPPING-BB-12` |
| `BVA-SHP-10` | Ngưỡng miễn phí khoảng cách | Phụ thu từ `> 10` km | Sát trên ngưỡng miễn phí (`10.2`) | `10.2` | Làm tròn lên `1 km` vượt × `2.000đ` = `2.000đ` | `TC-SHIPPING-BB-13` |
| `BVA-SHP-11` | Khoảng cách (`distance`) | $[0, 2000]$ km | Tại biên trên (`2000`) | `2000` | Hợp lệ; vượt `1990 km` × `2.000đ` = `3.980.000đ` | `TC-SHIPPING-BB-14` |
| `BVA-SHP-12` | Khoảng cách (`distance`) | $[0, 2000]$ km | Trên biên trên (`2000.5`) | `2000.5` | Báo lỗi `"Khoảng cách vận chuyển không được vượt quá 2000 km."` | `TC-SHIPPING-BB-06` |

---

### Bảng 3b: Bảng quyết định (Decision Table — Shipping)

| Điều kiện / Hành động | R1 | R2 | R3 | R4 | R5 | R6 | R7 | R8 | R9 |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **C1: Gói dịch vụ** | `""` | `standard` | `standard` | `fast` | `express` | `standard` | `standard` | `express` | `express` |
| **C2: Khu vực** | `""` | `inner_city` | `inner_city` | `suburban` | `inter_province` | `inner_city` | `inner_city` | `inter_province` | `inter_province` |
| **C3: Khối lượng** | `""` | $\le 2\text{ kg}$ | $> 2\text{ kg}$ | $\le 2\text{ kg}$ | $\le 2\text{ kg}$ | `1 kg` | `1 kg` | `2 kg` | `4.2 kg` ($>2$) |
| **C4: Khoảng cách** | `""` | Bỏ trống / `0` | Bỏ trống | `10 km` ($\le 10$) | `10.2 km` ($>10$) | Bỏ trống | Bỏ trống | `15.5 km` ($>10$) | `12.5 km` ($>10$) |
| **C5: Giao tận nơi (`15k`)** | Không | Không | Không | Không / Có | Không | Có | Không | Có | Có |
| **C6: Thu hộ COD (`15k`)** | Không | Không | Không | Không | Không | Không | Có | Không | Có |
| **C7: Bảo hiểm (`25k`)** | Không | Không | Không | Không / Có | Không | Không | Không | Có | Có |
| **A1: Báo lỗi trường bắt buộc** | Có (3 lỗi) | Không | Không | Không | Không | Không | Không | Không | Không |
| **A2: Cộng phụ phí khối lượng** | Không | `0đ` | `ceil(w-2)×5k`* | `0đ` | `0đ` | `0đ` | `0đ` | `0đ` | `15.000đ`* |
| **A3: Cộng phụ phí khoảng cách** | Không | `0đ` | `0đ` | `0đ` | `2.000đ` | `0đ` | `0đ` | `12.000đ` | `6.000đ` |
| **A4: Cộng phí dịch vụ bổ sung** | Không | `0đ` | `0đ` | `0đ` / `40.000đ` | `0đ` | `15.000đ` | `15.000đ`* | `40.000đ` | `55.000đ`* |
| **A5: Hiển thị tổng cước** | Ẩn HĐ | `20.000đ` | `25k`* / `510k`* | `50k` / `90k` | `82.000đ` | `35.000đ` | `35.000đ`* | `132.000đ` | `156.000đ`* |
| **Test Case ID ánh xạ** | `TC-SHIPPING-BB-02` | `TC-SHIPPING-BB-08`, `09` | `TC-SHIPPING-BB-10`, `11` | `TC-SHIPPING-BB-12`, `17` | `TC-SHIPPING-BB-13` | `TC-SHIPPING-BB-15` | `TC-SHIPPING-BB-16` | `TC-SHIPPING-BB-18` | `TC-SHIPPING-BB-19` |

*(Ghi chú `*`: Giá trị mong đợi theo đặc tả nghiệp vụ; thực tế phát hiện các lỗi cố ý `BUG-SHIPPING-01` và `BUG-SHIPPING-02`.)*
