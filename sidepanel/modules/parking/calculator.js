(function (root) {
  "use strict";

  const MFC = (root.MFC = root.MFC || {});

  const ParkingConstants =
    typeof module !== "undefined" && module.exports
      ? require("./constants.js")
      : MFC.ParkingConstants;

  const ParkingValidation =
    typeof module !== "undefined" && module.exports
      ? require("./validation.js")
      : MFC.ParkingValidation;

  const { SURCHARGES, LIMITS } = ParkingConstants;
  const { validateVehicle, validateParkingDuration } = ParkingValidation;

  /**
   * Quy đổi tổng số phút gửi xe sang số giờ tính phí
   * Quy tắc đúng dự kiến: làm tròn LÊN theo giờ (Math.ceil(totalMinutes / 60), tối thiểu 1 giờ)
   * @param {number} totalMinutes
   * @returns {number}
   */
  function calculateBilledHours(totalMinutes) {
    if (
      typeof totalMinutes !== "number" ||
      Number.isNaN(totalMinutes) ||
      totalMinutes <= 0
    ) {
      return 0;
    }

    // INTENTIONAL BUG - PLAYWRIGHT TEST: Đang dùng Math.floor thay vì Math.ceil khi làm tròn giờ lẻ (VD: 1h30 chỉ tính 1h thay vì 2h)
    return Math.max(LIMITS.MIN_BILLED_HOURS, Math.floor(totalMinutes / 60));
  }

  /**
   * Định dạng tổng thời gian gửi dễ đọc (VD: "1 ngày 2 giờ 30 phút")
   * @param {number} totalMinutes
   * @returns {string}
   */
  function formatDurationText(totalMinutes) {
    if (
      typeof totalMinutes !== "number" ||
      Number.isNaN(totalMinutes) ||
      totalMinutes <= 0
    ) {
      return "0 phút";
    }

    const days = Math.floor(totalMinutes / (24 * 60));
    const remainingAfterDays = totalMinutes % (24 * 60);
    const hours = Math.floor(remainingAfterDays / 60);
    const minutes = remainingAfterDays % 60;

    const parts = [];
    if (days > 0) parts.push(`${days} ngày`);
    if (hours > 0) parts.push(`${hours} giờ`);
    if (minutes > 0) parts.push(`${minutes} phút`);

    return parts.length > 0 ? parts.join(" ") : "0 phút";
  }

  /**
   * Tính phí gửi xe cơ bản = Đơn giá giờ × Số giờ tính phí
   * @param {object} vehicle
   * @param {number} billedHours
   * @returns {number}
   */
  function calculateBaseFee(vehicle, billedHours) {
    if (!vehicle || billedHours <= 0) return 0;
    return vehicle.hourlyRate * billedHours;
  }

  /**
   * Tính phí gửi qua đêm = Số đêm qua ngày × Đơn giá qua đêm theo loại phương tiện
   * @param {object} vehicle
   * @param {number} overnightNights
   * @returns {number}
   */
  function calculateOvernightFee(vehicle, overnightNights) {
    if (!vehicle || overnightNights <= 0) return 0;
    return vehicle.overnightRate * overnightNights;
  }

  /**
   * Tính phụ phí quá giờ nếu vượt ngưỡng 8 giờ
   * @param {number} billedHours
   * @returns {number}
   */
  function calculateOvertimeFee(billedHours) {
    if (billedHours <= SURCHARGES.OVERTIME_THRESHOLD_HOURS) return 0;
    const overtimeHours = billedHours - SURCHARGES.OVERTIME_THRESHOLD_HOURS;
    return overtimeHours * SURCHARGES.OVERTIME_PER_HOUR;
  }

  /**
   * Tính phụ phí khu vực có mái che (10.000đ/lượt)
   * @param {boolean} isCovered
   * @returns {number}
   */
  function calculateCoveredFee(isCovered) {
    return isCovered ? SURCHARGES.COVERED_FLAT : 0;
  }

  /**
   * Tính ưu đãi khách hàng vé tháng (giảm 50% tổng phí)
   * @param {boolean} isMonthly
   * @param {number} subTotal
   * @returns {number}
   */
  function calculateMonthlyDiscount(isMonthly, subTotal) {
    if (!isMonthly || subTotal <= 0) return 0;
    return Math.round(subTotal * SURCHARGES.MONTHLY_DISCOUNT_RATE);
  }

  /**
   * Tính toàn bộ hóa đơn phí gửi xe
   * @param {object} params
   * @returns {object}
   */
  function calculateParkingTotal(params = {}) {
    const {
      vehicleId = "",
      checkinDate = "",
      checkinTime = "",
      checkoutDate = "",
      checkoutTime = "",
      isCovered = false,
      isMonthly = false,
    } = params;

    const vCheck = validateVehicle(vehicleId);
    const tCheck = validateParkingDuration({
      checkinDate,
      checkinTime,
      checkoutDate,
      checkoutTime,
    });

    if (!vCheck.valid || !tCheck.valid) {
      return {
        valid: false,
        errors: {
          vehicle: vCheck.error,
          time: tCheck.error,
        },
        data: null,
      };
    }

    const vehicle = vCheck.vehicle;
    const { totalMinutes, overnightNights } = tCheck;
    const billedHours = calculateBilledHours(totalMinutes);

    const baseFee = calculateBaseFee(vehicle, billedHours);
    const overnightFee = calculateOvernightFee(vehicle, overnightNights);
    const overtimeFee = calculateOvertimeFee(billedHours);
    const coveredFee = calculateCoveredFee(Boolean(isCovered));

    const subTotal = baseFee + overnightFee + overtimeFee + coveredFee;
    const monthlyDiscount = calculateMonthlyDiscount(
      Boolean(isMonthly),
      subTotal,
    );
    const totalPayment = Math.max(0, subTotal - monthlyDiscount);

    return {
      valid: true,
      errors: {
        vehicle: "",
        time: "",
      },
      data: {
        vehicleId: vehicle.id,
        vehicleName: vehicle.name,
        hourlyRate: vehicle.hourlyRate,
        totalMinutes,
        durationText: formatDurationText(totalMinutes),
        overnightNights,
        billedHours,
        baseFee,
        overnightFee,
        overtimeFee,
        coveredFee,
        subTotal,
        monthlyDiscount,
        totalPayment,
      },
    };
  }

  const ParkingCalculator = {
    calculateBilledHours,
    formatDurationText,
    calculateBaseFee,
    calculateOvernightFee,
    calculateOvertimeFee,
    calculateCoveredFee,
    calculateMonthlyDiscount,
    calculateParkingTotal,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = ParkingCalculator;
  }
  MFC.ParkingCalculator = ParkingCalculator;
})(typeof globalThis !== "undefined" ? globalThis : window);