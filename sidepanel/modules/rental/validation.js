(function (root) {
  "use strict";

  const MFC = (root.MFC = root.MFC || {});

  const RentalConstants =
    typeof module !== "undefined" && module.exports
      ? require("./constants.js")
      : MFC.RentalConstants;

  const { VEHICLES, RENTAL_LIMITS, MESSAGES } = RentalConstants;

  /**
   * Kiểm tra loại xe đã chọn
   * @param {string} vehicleId
   * @returns {{ valid: boolean, error: string, vehicle: object|null }}
   */
  function validateVehicle(vehicleId) {
    if (typeof vehicleId !== "string" || vehicleId.trim() === "") {
      return { valid: false, error: MESSAGES.VEHICLE_REQUIRED, vehicle: null };
    }

    const key = vehicleId.trim();
    if (!Object.prototype.hasOwnProperty.call(VEHICLES, key)) {
      return { valid: false, error: MESSAGES.VEHICLE_REQUIRED, vehicle: null };
    }

    return { valid: true, error: "", vehicle: VEHICLES[key] };
  }

  /**
   * Kiểm tra số ngày thuê hợp lệ (1 -> 30, số nguyên dương, không chứa khoảng trắng)
   * @param {string|number} rawInput
   * @returns {{ valid: boolean, error: string, days: number|null }}
   */
  function validateRentalDays(rawInput) {
    if (rawInput === null || rawInput === undefined) {
      return { valid: false, error: MESSAGES.DAYS_REQUIRED, days: null };
    }

    const str = String(rawInput);

    // Để trống hoặc chỉ gồm khoảng trắng
    if (str.trim() === "") {
      return { valid: false, error: MESSAGES.DAYS_REQUIRED, days: null };
    }

    // Chứa khoảng trắng ở đầu, cuối hoặc ở giữa -> không hợp lệ
    if (/\s/.test(str)) {
      return { valid: false, error: MESSAGES.DAYS_INVALID, days: null };
    }

    // Định dạng số thập phân (VD: 2.5, 3,5, -1.5, 1.0)
    if (/^[+-]?\d+[.,]\d+$/.test(str)) {
      return { valid: false, error: MESSAGES.DAYS_INTEGER, days: null };
    }

    // Chỉ chấp nhận số nguyên (dấu +/- tùy chọn + chữ số)
    if (!/^[+-]?\d+$/.test(str)) {
      return { valid: false, error: MESSAGES.DAYS_INVALID, days: null };
    }

    const num = Number(str);

    if (!Number.isSafeInteger(num)) {
      return { valid: false, error: MESSAGES.DAYS_INVALID, days: null };
    }

    if (num < RENTAL_LIMITS.MIN_DAYS) {
      return { valid: false, error: MESSAGES.DAYS_MIN, days: null };
    }

    if (num > RENTAL_LIMITS.MAX_DAYS) {
      return { valid: false, error: MESSAGES.DAYS_MAX, days: null };
    }

    return { valid: true, error: "", days: num };
  }

  const RentalValidation = {
    validateVehicle,
    validateRentalDays,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = RentalValidation;
  }
  MFC.RentalValidation = RentalValidation;
})(typeof globalThis !== "undefined" ? globalThis : window);