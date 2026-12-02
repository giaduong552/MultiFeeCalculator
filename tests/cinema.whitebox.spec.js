const { test, expect } = require("@playwright/test");

const CinemaConstants = require("../sidepanel/modules/cinema/constants.js");
const CinemaValidation = require("../sidepanel/modules/cinema/validation.js");
const CinemaDiscount = require("../sidepanel/modules/cinema/discount.js");
const CinemaCalculator = require("../sidepanel/modules/cinema/calculator.js");

const { MESSAGES } = CinemaConstants;
const { validateSeat, validateTicketQuantity } = CinemaValidation;
const { validateDiscountCode } = CinemaDiscount;
const {
  calculateBaseTicketFee,
  calculateImaxFee,
  calculateComboFee,
  calculateStudentDiscount,
  calculateSubTotal,
  calculateBookingTotal,
} = CinemaCalculator;

test.describe("White-box Testing - Module Tính tiền vé xem phim (cinema)", () => {
  test("TC-CINEMA-WB-01: validateSeat (validation.js:18-29) - phủ điều kiện phức không phải chuỗi hoặc chuỗi rỗng", () => {
    expect(validateSeat(null)).toEqual({
      valid: false,
      message: MESSAGES.SEAT_REQUIRED,
    });
    expect(validateSeat(123)).toEqual({
      valid: false,
      message: MESSAGES.SEAT_REQUIRED,
    });
    expect(validateSeat("")).toEqual({
      valid: false,
      message: MESSAGES.SEAT_REQUIRED,
    });
    expect(validateSeat("   ")).toEqual({
      valid: false,
      message: MESSAGES.SEAT_REQUIRED,
    });
  });

  test("TC-CINEMA-WB-02: validateSeat (validation.js:18-29) - nhánh mã ghế không tồn tại và chống kế thừa prototype", () => {
    expect(validateSeat("seat_deluxe")).toEqual({
      valid: false,
      message: MESSAGES.SEAT_INVALID,
    });
    expect(validateSeat("toString")).toEqual({
      valid: false,
      message: MESSAGES.SEAT_INVALID,
    });
  });

  test("TC-CINEMA-WB-03: validateSeat (validation.js:18-29) - nhánh hợp lệ cho 3 loại ghế và trim khoảng trắng", () => {
    expect(validateSeat("  seat_standard  ")).toEqual({ valid: true, message: "" });
    expect(validateSeat("seat_vip")).toEqual({ valid: true, message: "" });
    expect(validateSeat("seat_sweetbox")).toEqual({ valid: true, message: "" });
  });

  test("TC-CINEMA-WB-04: validateTicketQuantity (validation.js:36-68) - nhánh undefined, null hoặc chuỗi khoảng trắng", () => {
    expect(validateTicketQuantity(undefined)).toEqual({
      valid: false,
      message: MESSAGES.QTY_REQUIRED,
    });
    expect(validateTicketQuantity(null)).toEqual({
      valid: false,
      message: MESSAGES.QTY_REQUIRED,
    });
    expect(validateTicketQuantity("   ")).toEqual({
      valid: false,
      message: MESSAGES.QTY_REQUIRED,
    });
  });

  test("TC-CINEMA-WB-05: validateTicketQuantity (validation.js:36-68) - phủ điều kiện phức chứa dấu chấm hoặc dấu phẩy thập phân", () => {
    expect(validateTicketQuantity("2.5")).toEqual({
      valid: false,
      message: MESSAGES.QTY_INTEGER,
    });
    expect(validateTicketQuantity("3,0")).toEqual({
      valid: false,
      message: MESSAGES.QTY_INTEGER,
    });
  });

  test("TC-CINEMA-WB-06: validateTicketQuantity (validation.js:36-68) - nhánh sai regex số nguyên và vượt Number.isSafeInteger", () => {
    expect(validateTicketQuantity("abc")).toEqual({
      valid: false,
      message: MESSAGES.QTY_INVALID,
    });
    expect(validateTicketQuantity("1 2")).toEqual({
      valid: false,
      message: MESSAGES.QTY_INVALID,
    });
    // Chuỗi toàn chữ số vượt MAX_SAFE_INTEGER vượt qua regex nhưng bị chặn ở dòng 55-57
    expect(validateTicketQuantity("99999999999999999")).toEqual({
      valid: false,
      message: MESSAGES.QTY_INVALID,
    });
  });

  test("TC-CINEMA-WB-07: validateTicketQuantity (validation.js:36-68) - nhánh ngoài biên dưới (< 1) và ngoài biên trên (> 10)", () => {
    expect(validateTicketQuantity("0")).toEqual({
      valid: false,
      message: MESSAGES.QTY_MIN,
    });
    expect(validateTicketQuantity(-3)).toEqual({
      valid: false,
      message: MESSAGES.QTY_MIN,
    });
    expect(validateTicketQuantity("11")).toEqual({
      valid: false,
      message: MESSAGES.QTY_MAX,
    });
  });

  test("TC-CINEMA-WB-08: validateTicketQuantity (validation.js:36-68) - nhánh hợp lệ tại biên 1, 10, dấu dương và khoảng trắng hai đầu", () => {
    expect(validateTicketQuantity("1")).toEqual({ valid: true, value: 1, message: "" });
    expect(validateTicketQuantity(10)).toEqual({ valid: true, value: 10, message: "" });
    expect(validateTicketQuantity(" +5 ")).toEqual({ valid: true, value: 5, message: "" });
  });

  test("TC-CINEMA-WB-09: validateDiscountCode (discount.js:19-87) - nhánh mã null, undefined, rỗng và tham số mặc định currentSubTotal", () => {
    expect(validateDiscountCode(null)).toEqual({
      valid: true,
      code: "",
      amount: 0,
      message: "",
      isEmpty: true,
    });
    expect(validateDiscountCode(undefined, 250000).isEmpty).toBe(true);
    expect(validateDiscountCode("   ", 250000).isEmpty).toBe(true);
  });

  test("TC-CINEMA-WB-10: validateDiscountCode (discount.js:19-87) - nhánh mã không tồn tại và kiểm tra hasOwnProperty", () => {
    const invalidRes = validateDiscountCode("unknown", 300000);
    expect(invalidRes).toEqual({
      valid: false,
      code: "",
      amount: 0,
      message: MESSAGES.DISCOUNT_INVALID,
      isEmpty: false,
    });
    expect(validateDiscountCode("constructor", 300000).valid).toBe(false);
  });

  test("TC-CINEMA-WB-11: validateDiscountCode (discount.js:19-87) - nhánh type fixed (FIXED50) với safeSubTotal không hợp lệ, thiếu điều kiện và đủ điều kiện", () => {
    expect(validateDiscountCode("FIXED50", 199999)).toEqual({
      valid: false,
      code: "",
      amount: 0,
      message: MESSAGES.DISCOUNT_NOT_ELIGIBLE,
      isEmpty: false,
    });
    // Kiểm tra nhánh chuẩn hóa safeSubTotal khi truyền NaN hoặc số âm
    expect(validateDiscountCode("FIXED50", NaN).valid).toBe(false);
    expect(validateDiscountCode("FIXED50", -100000).valid).toBe(false);

    expect(validateDiscountCode(" fixed50 ", 200000)).toEqual({
      valid: true,
      code: "FIXED50",
      amount: 50000,
      message: MESSAGES.DISCOUNT_SUCCESS,
      isEmpty: false,
    });
  });

  test("TC-CINEMA-WB-12: validateDiscountCode (discount.js:19-87) - nhánh type percent (CINE20) dưới mức trần và chạm mức trần max 200.000đ", () => {
    const normalRes = validateDiscountCode("cine20", 500000);
    expect(normalRes.valid).toBe(true);
    expect(normalRes.code).toBe("CINE20");
    expect(normalRes.amount).toBe(100000);

    const cappedRes = validateDiscountCode("CINE20", 1500000);
    expect(cappedRes.valid).toBe(true);
    expect(cappedRes.amount).toBe(200000);
  });

  test("TC-CINEMA-WB-13: validateDiscountCode (discount.js:19-87) - kiểm tra mã CINE10 giảm đúng 10% [BUG-CINEMA-03]", () => {
    // Đặc tả nghiệp vụ: CINE10 giảm 10% của 400.000đ = 40.000đ (constants.js dòng 31 đang đặt 0.05 -> 20.000đ)
    const res = validateDiscountCode("CINE10", 400000);
    expect(res.valid).toBe(true);
    expect(res.amount).toBe(40000);
  });

  test("TC-CINEMA-WB-14: calculateBaseTicketFee (calculator.js:19-21) - nhánh ghế hợp lệ (standard, sweetbox) và fallback ghế lạ trả về 0", () => {
    expect(calculateBaseTicketFee("seat_standard", 3)).toBe(240000);
    expect(calculateBaseTicketFee("seat_sweetbox", 2)).toBe(360000);
    expect(calculateBaseTicketFee("unknown_seat", 4)).toBe(0);
  });

  test("TC-CINEMA-WB-15: calculateBaseTicketFee (calculator.js:19-21) - kiểm tra đơn giá Ghế VIP đúng 100.000đ/vé [BUG-CINEMA-01]", () => {
    // Đặc tả nghiệp vụ: 100.000 × 3 = 300.000đ (constants.js dòng 9 đang đặt 110.000 -> 330.000đ)
    expect(calculateBaseTicketFee("seat_vip", 3)).toBe(300000);
  });

  test("TC-CINEMA-WB-16: calculateImaxFee (calculator.js:30-32) - phủ nhánh false và nhánh true đơn giá IMAX 40.000đ/vé [BUG-CINEMA-02]", () => {
    expect(calculateImaxFee(false, 2)).toBe(0);
    // Đặc tả nghiệp vụ: 40.000 × 2 = 80.000đ (constants.js dòng 12 đang đặt 50.000 -> 100.000đ)
    expect(calculateImaxFee(true, 2)).toBe(80000);
  });

  test("TC-CINEMA-WB-17: calculateComboFee & calculateStudentDiscount (calculator.js:39-53) - phủ toàn bộ nhánh combo và 3 đường cơ sở HSSV", () => {
    expect(calculateComboFee(false)).toBe(0);
    expect(calculateComboFee(true)).toBe(70000);

    // Đường 1: Ghế Sweetbox luôn trả về 0 dù bật isStudent = true
    expect(calculateStudentDiscount(true, 360000, "seat_sweetbox")).toBe(0);
    // Đường 2: Ghế thường nhưng không chọn HSSV
    expect(calculateStudentDiscount(false, 160000, "seat_standard")).toBe(0);
    // Đường 3: Ghế thường có chọn HSSV (giảm 20%)
    expect(calculateStudentDiscount(true, 160000, "seat_standard")).toBe(32000);
  });

  test("TC-CINEMA-WB-18: calculateSubTotal (calculator.js:60-71) - tính tạm tính chuẩn cho seat_standard kết hợp Combo và HSSV U22", () => {
    const subTotal = calculateSubTotal({
      seat: "seat_standard",
      qty: 2,
      isImax: false,
      isCombo: true,
      isStudent: true,
    });
    // 160.000 - 32.000 + 0 + 70.000 = 198.000đ
    expect(subTotal).toBe(198000);
  });

  test("TC-CINEMA-WB-19: calculateBookingTotal (calculator.js:78-108) - phủ nhánh fallback discountAmount không hợp lệ và chặn âm Math.max(0, ...)", () => {
    const fallbackRes = calculateBookingTotal({
      seat: "seat_standard",
      qty: 1,
      isImax: false,
      isCombo: false,
      isStudent: false,
      discountAmount: undefined,
    });
    expect(fallbackRes.discountAmount).toBe(0);
    expect(fallbackRes.finalPayment).toBe(80000);

    const clampZeroRes = calculateBookingTotal({
      seat: "seat_standard",
      qty: 1,
      isImax: false,
      isCombo: false,
      isStudent: false,
      discountAmount: 200000,
    });
    expect(clampZeroRes.subTotal).toBe(80000);
    expect(clampZeroRes.finalPayment).toBe(0);
  });

  test("TC-CINEMA-WB-20: calculateBookingTotal (calculator.js:78-108) - luồng tích hợp Ghế VIP + IMAX + Combo + HSSV [BUG-CINEMA-01 & BUG-CINEMA-02]", () => {
    const bill = calculateBookingTotal({
      seat: "seat_vip",
      qty: 2,
      isImax: true,
      isCombo: true,
      isStudent: true,
      discountAmount: 31000,
    });

    // Đặc tả nghiệp vụ: baseFee = 200.000, student = 40.000, imax = 80.000, combo = 70.000 -> subTotal = 310.000 -> final = 279.000
    expect(bill.baseFee).toBe(200000);
    expect(bill.imaxFee).toBe(80000);
    expect(bill.studentDiscount).toBe(40000);
    expect(bill.subTotal).toBe(310000);
    expect(bill.finalPayment).toBe(279000);
  });
});
