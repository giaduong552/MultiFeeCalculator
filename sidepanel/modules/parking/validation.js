(function (root) {
  "use strict";

  const MFC = (root.MFC = root.MFC || {});

  const ParkingConstants =
    typeof module !== "undefined" && module.exports
      ? require("./constants.js")
      : MFC.ParkingConstants;

  const { VEHICLES, LIMITS, MESSAGES } = ParkingConstants;

  const DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;
  const TIME_REGEX = /^(\d{2}):(\d{2})(?::(\d{2}))?$/;
  const MS_PER_MINUTE = 60 * 1000;
  const MS_PER_DAY = 24 * 60 * 60 * 1000;

  /**
   * Kiểm tra loại phương tiện gửi xe
   * @param {string} vehicleId
   * @returns {{ valid: boolean, error: string, vehicle: object|null }}
   */
  function validateVehicle(vehicleId) {
    if (typeof vehicleId !== "string" || vehicleId.trim() === "") {
      return { valid: false, error: MESSAGES.VEHICLE_REQUIRED, vehicle: null };
    }

    const key = vehicleId.trim();
    if (!Object.prototype.hasOwnProperty.call(VEHICLES, key)) {
      return { valid: false, error: MESSAGES.VEHICLE_INVALID, vehicle: null };
    }

    return { valid: true, error: "", vehicle: VEHICLES[key] };
  }

  /**
   * Phân tích chuỗi YYYY-MM-DD và HH:MM thành đối tượng Date nội bộ (tránh lệch múi giờ)
   * @param {string} dateStr
   * @param {string} timeStr
   * @returns {{ valid: boolean, date: Date|null, dayUtcMs: number }}
   */
  function parseLocalDateTime(dateStr, timeStr) {
    if (typeof dateStr !== "string" || typeof timeStr !== "string") {
      return { valid: false, date: null, dayUtcMs: 0 };
    }

    const dateMatch = DATE_REGEX.exec(dateStr.trim());
    const timeMatch = TIME_REGEX.exec(timeStr.trim());
    if (!dateMatch || !timeMatch) {
      return { valid: false, date: null, dayUtcMs: 0 };
    }

    const year = Number(dateMatch[1]);
    const month = Number(dateMatch[2]);
    const day = Number(dateMatch[3]);
    const hour = Number(timeMatch[1]);
    const minute = Number(timeMatch[2]);

    if (
      month < 1 ||
      month > 12 ||
      day < 1 ||
      day > 31 ||
      hour < 0 ||
      hour > 23 ||
      minute < 0 ||
      minute > 59
    ) {
      return { valid: false, date: null, dayUtcMs: 0 };
    }

    const date = new Date(year, month - 1, day, hour, minute, 0, 0);
    // Kiểm tra chống tràn ngày (VD: 31/02)
    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month - 1 ||
      date.getDate() !== day ||
      date.getHours() !== hour ||
      date.getMinutes() !== minute
    ) {
      return { valid: false, date: null, dayUtcMs: 0 };
    }

    const dayUtcMs = Date.UTC(year, month - 1, day);
    return { valid: true, date, dayUtcMs };
  }

  /**
   * Kiểm tra hợp lệ khoảng thời gian gửi xe (hỗ trợ qua đêm / nhiều ngày)
   * @param {object} params
   * @returns {{ valid: boolean, error: string, totalMinutes: number, overnightNights: number }}
   */
  function validateParkingDuration(params = {}) {
    const {
      checkinDate = "",
      checkinTime = "",
      checkoutDate = "",
      checkoutTime = "",
    } = params;

    if (!String(checkinDate).trim() || !String(checkinTime).trim()) {
      return {
        valid: false,
        error: MESSAGES.CHECKIN_REQUIRED,
        totalMinutes: 0,
        overnightNights: 0,
      };
    }

    if (!String(checkoutDate).trim() || !String(checkoutTime).trim()) {
      return {
        valid: false,
        error: MESSAGES.CHECKOUT_REQUIRED,
        totalMinutes: 0,
        overnightNights: 0,
      };
    }

    const start = parseLocalDateTime(String(checkinDate), String(checkinTime));
    const end = parseLocalDateTime(String(checkoutDate), String(checkoutTime));

    if (!start.valid || !end.valid) {
      return {
        valid: false,
        error: MESSAGES.DATETIME_INVALID,
        totalMinutes: 0,
        overnightNights: 0,
      };
    }

    const diffMs = end.date.getTime() - start.date.getTime();
    if (diffMs < 0) {
      return {
        valid: false,
        error: MESSAGES.CHECKOUT_BEFORE_CHECKIN,
        totalMinutes: 0,
        overnightNights: 0,
      };
    }

    if (diffMs === 0) {
      return {
        valid: false,
        error: MESSAGES.CHECKOUT_EQUAL_CHECKIN,
        totalMinutes: 0,
        overnightNights: 0,
      };
    }

    const maxDurationMs = LIMITS.MAX_PARKING_DAYS * MS_PER_DAY;
    if (diffMs > maxDurationMs) {
      return {
        valid: false,
        error: MESSAGES.DURATION_MAX_EXCEEDED,
        totalMinutes: 0,
        overnightNights: 0,
      };
    }

    const totalMinutes = Math.round(diffMs / MS_PER_MINUTE);
    const overnightNights = Math.max(
      0,
      Math.round((end.dayUtcMs - start.dayUtcMs) / MS_PER_DAY),
    );

    return {
      valid: true,
      error: "",
      totalMinutes,
      overnightNights,
    };
  }

  const ParkingValidation = {
    validateVehicle,
    parseLocalDateTime,
    validateParkingDuration,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = ParkingValidation;
  }
  MFC.ParkingValidation = ParkingValidation;
})(typeof globalThis !== "undefined" ? globalThis : window);