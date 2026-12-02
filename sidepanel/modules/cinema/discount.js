(function (root) {
  "use strict";

  const MFC = (root.MFC = root.MFC || {});

  const CinemaConstants =
    typeof module !== "undefined" && module.exports
      ? require("./constants.js")
      : MFC.CinemaConstants;

  const { DISCOUNTS, MESSAGES } = CinemaConstants;

  /**
   * Kiểm tra và tính số tiền giảm của mã giảm giá vé xem phim
   * @param {string} rawCode
   * @param {number} currentSubTotal
   * @returns {{ valid: boolean, code: string, amount: number, message: string, isEmpty: boolean }}
   */
  function validateDiscountCode(rawCode, currentSubTotal = 0) {
    if (rawCode === null || rawCode === undefined) {
      return { valid: true, code: "", amount: 0, message: "", isEmpty: true };
    }

    const code = String(rawCode).trim().toUpperCase();
    if (code === "") {
      return { valid: true, code: "", amount: 0, message: "", isEmpty: true };
    }

    if (!Object.prototype.hasOwnProperty.call(DISCOUNTS, code)) {
      return {
        valid: false,
        code: "",
        amount: 0,
        message: MESSAGES.DISCOUNT_INVALID,
        isEmpty: false,
      };
    }

    const discountRule = DISCOUNTS[code];
    const safeSubTotal =
      typeof currentSubTotal === "number" && !Number.isNaN(currentSubTotal)
        ? Math.max(0, currentSubTotal)
        : 0;

    if (discountRule.type === "fixed") {
      if (safeSubTotal < discountRule.minOrder) {
        return {
          valid: false,
          code: "",
          amount: 0,
          message: MESSAGES.DISCOUNT_NOT_ELIGIBLE,
          isEmpty: false,
        };
      }

      return {
        valid: true,
        code,
        amount: discountRule.value,
        message: MESSAGES.DISCOUNT_SUCCESS,
        isEmpty: false,
      };
    }

    if (discountRule.type === "percent") {
      let calcDiscount = Math.round(safeSubTotal * discountRule.value);
      if (discountRule.max && calcDiscount > discountRule.max) {
        calcDiscount = discountRule.max;
      }

      return {
        valid: true,
        code,
        amount: calcDiscount,
        message: MESSAGES.DISCOUNT_SUCCESS,
        isEmpty: false,
      };
    }

    return {
      valid: false,
      code: "",
      amount: 0,
      message: MESSAGES.DISCOUNT_INVALID,
      isEmpty: false,
    };
  }

  const CinemaDiscount = {
    validateDiscountCode,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = CinemaDiscount;
  }
  MFC.CinemaDiscount = CinemaDiscount;
})(typeof globalThis !== "undefined" ? globalThis : window);