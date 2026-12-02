(function (root) {
  "use strict";

  const MFC = (root.MFC = root.MFC || {});

  const RATES = {
    seat_standard: 80000,
    // INTENTIONAL BUG - PLAYWRIGHT TEST: Giá chuẩn hiển thị trên UI là 100.000đ nhưng constants dùng 110.000đ
    seat_vip: 110000,
    seat_sweetbox: 180000,
    // INTENTIONAL BUG - PLAYWRIGHT TEST: Phụ thu IMAX hiển thị trên UI là 40.000đ/vé nhưng constants dùng 50.000đ/vé
    fee_imax: 50000,
    fee_combo: 70000,
    discount_student_rate: 0.2,
  };

  const SEAT_NAMES = {
    seat_standard: "Ghế tiêu chuẩn",
    seat_vip: "Ghế VIP",
    seat_sweetbox: "Ghế Sweetbox",
  };

  const TICKET_LIMITS = {
    MIN_QTY: 1,
    MAX_QTY: 10,
    DEFAULT_QTY: "1",
  };

  const DISCOUNTS = {
    // INTENTIONAL BUG - PLAYWRIGHT TEST: Mã CINE10 dự kiến giảm 10% (0.10) nhưng constants dùng 5% (0.05)
    CINE10: { type: "percent", value: 0.05, max: 100000 },
    CINE20: { type: "percent", value: 0.2, max: 200000 },
    FIXED50: { type: "fixed", value: 50000, minOrder: 200000 },
  };

  const MESSAGES = {
    SEAT_REQUIRED: "Vui lòng chọn loại ghế.",
    SEAT_INVALID: "Loại ghế không hợp lệ.",
    QTY_REQUIRED: "Vui lòng nhập số lượng vé.",
    QTY_INTEGER: "Số lượng vé phải là số nguyên.",
    QTY_INVALID: "Số lượng vé không hợp lệ.",
    QTY_MIN: "Số lượng vé phải lớn hơn hoặc bằng 1.",
    QTY_MAX: "Số lượng vé không được vượt quá 10 vé.",
    DISCOUNT_SUCCESS: "Áp dụng mã giảm giá thành công.",
    DISCOUNT_INVALID: "Mã giảm giá không hợp lệ.",
    DISCOUNT_NOT_ELIGIBLE: "Đơn hàng chưa đủ điều kiện áp dụng mã giảm giá.",
  };

  const CinemaConstants = {
    RATES,
    SEAT_NAMES,
    TICKET_LIMITS,
    DISCOUNTS,
    MESSAGES,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = CinemaConstants;
  }
  MFC.CinemaConstants = CinemaConstants;
})(typeof globalThis !== "undefined" ? globalThis : window);