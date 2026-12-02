(function (root) {
  "use strict";

  const MFC = (root.MFC = root.MFC || {});

  const CinemaConstants =
    typeof module !== "undefined" && module.exports
      ? require("./constants.js")
      : MFC.CinemaConstants;

  const { SEAT_NAMES, TICKET_LIMITS, MESSAGES } = CinemaConstants;

  /**
   * Kiểm tra loại ghế hợp lệ
   * @param {string} seat
   * @returns {{ valid: boolean, message: string }}
   */
  function validateSeat(seat) {
    if (typeof seat !== "string" || seat.trim() === "") {
      return { valid: false, message: MESSAGES.SEAT_REQUIRED };
    }

    const key = seat.trim();
    if (!Object.prototype.hasOwnProperty.call(SEAT_NAMES, key)) {
      return { valid: false, message: MESSAGES.SEAT_INVALID };
    }

    return { valid: true, message: "" };
  }

  /**
   * Kiểm tra số lượng vé hợp lệ (số nguyên từ 1 đến 10)
   * @param {string|number} rawQty
   * @returns {{ valid: boolean, value?: number, message: string }}
   */
  function validateTicketQuantity(rawQty) {
    if (rawQty === undefined || rawQty === null) {
      return { valid: false, message: MESSAGES.QTY_REQUIRED };
    }

    const str = String(rawQty).trim();
    if (str === "") {
      return { valid: false, message: MESSAGES.QTY_REQUIRED };
    }

    if (str.includes(".") || str.includes(",")) {
      return { valid: false, message: MESSAGES.QTY_INTEGER };
    }

    if (!/^[+-]?\d+$/.test(str)) {
      return { valid: false, message: MESSAGES.QTY_INVALID };
    }

    const qty = Number(str);
    if (!Number.isSafeInteger(qty)) {
      return { valid: false, message: MESSAGES.QTY_INVALID };
    }

    if (qty < TICKET_LIMITS.MIN_QTY) {
      return { valid: false, message: MESSAGES.QTY_MIN };
    }

    if (qty > TICKET_LIMITS.MAX_QTY) {
      return { valid: false, message: MESSAGES.QTY_MAX };
    }

    return { valid: true, value: qty, message: "" };
  }

  const CinemaValidation = {
    validateSeat,
    validateTicketQuantity,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = CinemaValidation;
  }
  MFC.CinemaValidation = CinemaValidation;
})(typeof globalThis !== "undefined" ? globalThis : window);