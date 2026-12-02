(function (root) {
  "use strict";

  const MFC = (root.MFC = root.MFC || {});

  const CinemaConstants =
    typeof module !== "undefined" && module.exports
      ? require("./constants.js")
      : MFC.CinemaConstants;

  const { RATES } = CinemaConstants;

  /**
   * Tính tiền vé gốc = Đơn giá ghế × Số lượng vé
   * @param {string} seat
   * @param {number} qty
   * @returns {number}
   */
  function calculateBaseTicketFee(seat, qty) {
    return (RATES[seat] || 0) * qty;
  }

  /**
   * Tính phụ thu 3D / IMAX = Đơn giá IMAX × Số lượng vé
   * (INTENTIONAL BUG - PLAYWRIGHT TEST: Constants đang dùng fee_imax = 50000 thay vì 40000)
   * @param {boolean} isImax
   * @param {number} qty
   * @returns {number}
   */
  function calculateImaxFee(isImax, qty) {
    return isImax ? RATES.fee_imax * qty : 0;
  }

  /**
   * Tính phí Combo bắp nước Family = 70.000đ/lần đặt
   * @param {boolean} isCombo
   * @returns {number}
   */
  function calculateComboFee(isCombo) {
    return isCombo ? RATES.fee_combo : 0;
  }

  /**
   * Tính ưu đãi HSSV U22 (giảm 20% tiền vé gốc, không áp dụng cho ghế Sweetbox)
   * @param {boolean} isStudent
   * @param {number} baseFee
   * @param {string} seat
   * @returns {number}
   */
  function calculateStudentDiscount(isStudent, baseFee, seat) {
    if (seat === "seat_sweetbox") return 0;
    return isStudent ? Math.round(baseFee * RATES.discount_student_rate) : 0;
  }

  /**
   * Tính tạm tính trước mã giảm giá
   * @param {object} params
   * @returns {number}
   */
  function calculateSubTotal({ seat, qty, isImax, isCombo, isStudent }) {
    const baseFee = calculateBaseTicketFee(seat, qty);
    const imaxFee = calculateImaxFee(Boolean(isImax), qty);
    const comboFee = calculateComboFee(Boolean(isCombo));
    const studentDiscount = calculateStudentDiscount(
      Boolean(isStudent),
      baseFee,
      seat,
    );

    return baseFee - studentDiscount + imaxFee + comboFee;
  }

  /**
   * Tính tổng thanh toán và trả về đầy đủ chi tiết hóa đơn vé xem phim
   * @param {object} params
   * @returns {object}
   */
  function calculateBookingTotal({
    seat,
    qty,
    isImax,
    isCombo,
    isStudent,
    discountAmount,
  }) {
    const baseFee = calculateBaseTicketFee(seat, qty);
    const imaxFee = calculateImaxFee(Boolean(isImax), qty);
    const comboFee = calculateComboFee(Boolean(isCombo));
    const studentDiscount = calculateStudentDiscount(
      Boolean(isStudent),
      baseFee,
      seat,
    );

    const subTotal = baseFee - studentDiscount + imaxFee + comboFee;
    const safeDiscount = Number(discountAmount) || 0;
    const finalPayment = Math.max(0, subTotal - safeDiscount);

    return {
      baseFee,
      imaxFee,
      comboFee,
      studentDiscount,
      subTotal,
      discountAmount: safeDiscount,
      finalPayment,
    };
  }

  const CinemaCalculator = {
    calculateBaseTicketFee,
    calculateImaxFee,
    calculateComboFee,
    calculateStudentDiscount,
    calculateSubTotal,
    calculateBookingTotal,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = CinemaCalculator;
  }
  MFC.CinemaCalculator = CinemaCalculator;
})(typeof globalThis !== "undefined" ? globalThis : window);