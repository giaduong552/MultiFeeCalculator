(function (root) {
  "use strict";

  const MFC = (root.MFC = root.MFC || {});

  const ShippingConstants =
    typeof module !== "undefined" && module.exports
      ? require("./constants.js")
      : MFC.ShippingConstants;

  const { SERVICES, ZONES, LIMITS, MESSAGES } = ShippingConstants;

  const DECIMAL_REGEX = /^[+-]?\d+(\.\d+)?$/;

  /**
   * Kiểm tra loại dịch vụ vận chuyển
   * @param {string} serviceId
   * @returns {{ valid: boolean, error: string, service: object|null }}
   */
  function validateService(serviceId) {
    if (typeof serviceId !== "string" || serviceId.trim() === "") {
      return { valid: false, error: MESSAGES.SERVICE_REQUIRED, service: null };
    }

    const key = serviceId.trim();
    if (!Object.prototype.hasOwnProperty.call(SERVICES, key)) {
      return { valid: false, error: MESSAGES.SERVICE_INVALID, service: null };
    }

    return { valid: true, error: "", service: SERVICES[key] };
  }

  /**
   * Kiểm tra khu vực gửi hàng
   * @param {string} zoneId
   * @returns {{ valid: boolean, error: string, zone: object|null }}
   */
  function validateZone(zoneId) {
    if (typeof zoneId !== "string" || zoneId.trim() === "") {
      return { valid: false, error: MESSAGES.ZONE_REQUIRED, zone: null };
    }

    const key = zoneId.trim();
    if (!Object.prototype.hasOwnProperty.call(ZONES, key)) {
      return { valid: false, error: MESSAGES.ZONE_INVALID, zone: null };
    }

    return { valid: true, error: "", zone: ZONES[key] };
  }

  /**
   * Kiểm tra khối lượng hàng hóa (0.1 kg -> 100 kg, cho phép số thập phân dùng dấu chấm)
   * @param {string|number} rawWeight
   * @returns {{ valid: boolean, error: string, value: number|null }}
   */
  function validateWeight(rawWeight) {
    if (rawWeight === null || rawWeight === undefined) {
      return { valid: false, error: MESSAGES.WEIGHT_REQUIRED, value: null };
    }

    const str = String(rawWeight);

    if (str.trim() === "") {
      return { valid: false, error: MESSAGES.WEIGHT_REQUIRED, value: null };
    }

    if (/\s/.test(str) || !DECIMAL_REGEX.test(str)) {
      return { valid: false, error: MESSAGES.WEIGHT_INVALID, value: null };
    }

    const num = Number(str);
    if (!Number.isFinite(num)) {
      return { valid: false, error: MESSAGES.WEIGHT_INVALID, value: null };
    }

    if (num < LIMITS.MIN_WEIGHT_KG) {
      return { valid: false, error: MESSAGES.WEIGHT_MIN, value: null };
    }

    if (num > LIMITS.MAX_WEIGHT_KG) {
      return { valid: false, error: MESSAGES.WEIGHT_MAX, value: null };
    }

    return { valid: true, error: "", value: num };
  }

  /**
   * Kiểm tra khoảng cách vận chuyển (tùy chọn: nếu bỏ trống mặc định 0 km; nếu nhập phải từ 0 -> 2000 km)
   * @param {string|number} rawDistance
   * @returns {{ valid: boolean, error: string, value: number, isProvided: boolean }}
   */
  function validateDistance(rawDistance) {
    if (rawDistance === null || rawDistance === undefined) {
      return { valid: true, error: "", value: 0, isProvided: false };
    }

    const str = String(rawDistance);

    if (str.trim() === "") {
      return { valid: true, error: "", value: 0, isProvided: false };
    }

    if (/\s/.test(str) || !DECIMAL_REGEX.test(str)) {
      return {
        valid: false,
        error: MESSAGES.DISTANCE_INVALID,
        value: 0,
        isProvided: true,
      };
    }

    const num = Number(str);
    if (!Number.isFinite(num)) {
      return {
        valid: false,
        error: MESSAGES.DISTANCE_INVALID,
        value: 0,
        isProvided: true,
      };
    }

    if (num < LIMITS.MIN_DISTANCE_KM) {
      return {
        valid: false,
        error: MESSAGES.DISTANCE_MIN,
        value: 0,
        isProvided: true,
      };
    }

    if (num > LIMITS.MAX_DISTANCE_KM) {
      return {
        valid: false,
        error: MESSAGES.DISTANCE_MAX,
        value: 0,
        isProvided: true,
      };
    }

    return { valid: true, error: "", value: num, isProvided: true };
  }

  const ShippingValidation = {
    validateService,
    validateZone,
    validateWeight,
    validateDistance,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = ShippingValidation;
  }
  MFC.ShippingValidation = ShippingValidation;
})(typeof globalThis !== "undefined" ? globalThis : window);