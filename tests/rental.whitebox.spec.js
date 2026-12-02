const { test, expect } = require("@playwright/test");

const RentalConstants = require("../sidepanel/modules/rental/constants.js");
const RentalValidation = require("../sidepanel/modules/rental/validation.js");
const RentalDiscount = require("../sidepanel/modules/rental/discount.js");
const RentalCalculator = require("../sidepanel/modules/rental/calculator.js");

const { MESSAGES } = RentalConstants;
const { validateVehicle, validateRentalDays } = RentalValidation;
const { validateDiscountCode, calculateDiscount } = RentalDiscount;
const {
  calculateRentalFee,
  calculateInsuranceFee,
  calculateDeliveryFee,
  calculateDriverFee,
  calculateTotalFee,
  resetCalculator,
} = RentalCalculator;

test.describe("White-box Testing - Module Tính phí thuê xe (rental)", () => {
  test("TC-RENTAL-WB-01: validateVehicle - nhánh input rỗng hoặc không phải chuỗi", () => {
    expect(validateVehicle("")).toEqual({
      valid: false,
      error: MESSAGES.VEHICLE_REQUIRED,
      vehicle: null,
    });
    expect(validateVehicle("   ")).toEqual({
      valid: false,
      error: MESSAGES.VEHICLE_REQUIRED,
      vehicle: null,
    });
    expect(validateVehicle(null)).toEqual({
      valid: false,
      error: MESSAGES.VEHICLE_REQUIRED,
      vehicle: null,
    });
  });

  test("TC-RENTAL-WB-02: validateVehicle - nhánh mã loại xe không tồn tại trong VEHICLES", () => {
    const res = validateVehicle("truck_16");
    expect(res.valid).toBe(false);
    expect(res.error).toBe(MESSAGES.VEHICLE_REQUIRED);
    expect(res.vehicle).toBeNull();
  });

  test("TC-RENTAL-WB-03: validateVehicle - nhánh hợp lệ và có khoảng trắng thừa đầu cuối", () => {
    const res = validateVehicle("  car_4  ");
    expect(res.valid).toBe(true);
    expect(res.error).toBe("");
    expect(res.vehicle.id).toBe("car_4");
    expect(res.vehicle.type).toBe("car");
  });

  test("TC-RENTAL-WB-04: validateRentalDays - nhánh null, undefined hoặc chuỗi rỗng", () => {
    expect(validateRentalDays(null).error).toBe(MESSAGES.DAYS_REQUIRED);
    expect(validateRentalDays(undefined).error).toBe(MESSAGES.DAYS_REQUIRED);
    expect(validateRentalDays("   ").error).toBe(MESSAGES.DAYS_REQUIRED);
  });

  test("TC-RENTAL-WB-05: validateRentalDays - nhánh chứa khoảng trắng ở đầu/cuối/giữa", () => {
    expect(validateRentalDays(" 3").error).toBe(MESSAGES.DAYS_INVALID);
    expect(validateRentalDays("3 ").error).toBe(MESSAGES.DAYS_INVALID);
    expect(validateRentalDays("1 2").error).toBe(MESSAGES.DAYS_INVALID);
  });

  test("TC-RENTAL-WB-06: validateRentalDays - nhánh số thập phân dùng dấu chấm hoặc dấu phẩy", () => {
    expect(validateRentalDays("2.5").error).toBe(MESSAGES.DAYS_INTEGER);
    expect(validateRentalDays("3,5").error).toBe(MESSAGES.DAYS_INTEGER);
    expect(validateRentalDays("1.0").error).toBe(MESSAGES.DAYS_INTEGER);
  });

  test("TC-RENTAL-WB-07: validateRentalDays - nhánh ký tự không phải số nguyên", () => {
    expect(validateRentalDays("abc").error).toBe(MESSAGES.DAYS_INVALID);
    expect(validateRentalDays("5d").error).toBe(MESSAGES.DAYS_INVALID);
    expect(validateRentalDays("1e2").error).toBe(MESSAGES.DAYS_INVALID);
  });

  test("TC-RENTAL-WB-08: validateRentalDays - nhánh ngoài biên dưới (< 1) và ngoài biên trên (> 30)", () => {
    expect(validateRentalDays("0")).toEqual({
      valid: false,
      error: MESSAGES.DAYS_MIN,
      days: null,
    });
    expect(validateRentalDays("-5")).toEqual({
      valid: false,
      error: MESSAGES.DAYS_MIN,
      days: null,
    });
    expect(validateRentalDays("31")).toEqual({
      valid: false,
      error: MESSAGES.DAYS_MAX,
      days: null,
    });
  });

  test("TC-RENTAL-WB-09: validateRentalDays - nhánh hợp lệ tại biên dưới (1) và biên trên (30)", () => {
    expect(validateRentalDays("1")).toEqual({ valid: true, error: "", days: 1 });
    expect(validateRentalDays(30)).toEqual({ valid: true, error: "", days: 30 });
  });

  test("TC-RENTAL-WB-10: validateDiscountCode - nhánh mã rỗng hoặc null trả về isEmpty = true", () => {
    expect(validateDiscountCode(null, 500000)).toEqual({
      valid: true,
      code: "",
      message: "",
      isEmpty: true,
    });
    expect(validateDiscountCode("   ", 500000).isEmpty).toBe(true);
  });

  test("TC-RENTAL-WB-11: validateDiscountCode - nhánh mã giảm giá không tồn tại", () => {
    const res = validateDiscountCode("khongtontai", 500000);
    expect(res.valid).toBe(false);
    expect(res.code).toBe("KHONGTONTAI");
    expect(res.message).toBe(MESSAGES.DISCOUNT_INVALID);
  });

  test("TC-RENTAL-WB-12: validateDiscountCode - nhánh FIXED100 chưa đủ minRentalFee (< 500.000đ)", () => {
    const resLow = validateDiscountCode("FIXED100", 499000);
    expect(resLow.valid).toBe(false);
    expect(resLow.message).toBe(MESSAGES.DISCOUNT_NOT_ELIGIBLE);

    const resZero = validateDiscountCode("SALE20", 0);
    expect(resZero.valid).toBe(false);
    expect(resZero.message).toBe(MESSAGES.DISCOUNT_NOT_ELIGIBLE);
  });

  test("TC-RENTAL-WB-13: calculateDiscount - nhánh SALE20 chạm trần giảm tối đa 1.000.000đ", () => {
    // 20% của 10.000.000đ = 2.000.000đ -> bị giới hạn tối đa 1.000.000đ
    expect(calculateDiscount(10000000, "sale20")).toBe(1000000);
    expect(calculateDiscount(0, "SALE20")).toBe(0);
  });

  test("TC-RENTAL-WB-14: calculateDiscount - kiểm tra mã SALE10 giảm đúng 10% [BUG-RENTAL-03]", () => {
    // Đặc tả: SALE10 giảm 10% (1.000.000 * 0.10 = 100.000đ)
    // Thực tế: constants.js đang đặt 0.05 -> 50.000đ (FAIL có chủ đích)
    expect(calculateDiscount(1000000, "SALE10")).toBe(100000);
  });

  test("TC-RENTAL-WB-15: calculateRentalFee - kiểm tra đơn giá Xe tay ga (scooter) đúng 180.000đ/ngày [BUG-RENTAL-01]", () => {
    // Đặc tả: 180.000 * 2 = 360.000đ
    // Thực tế: constants.js đang đặt 190.000 -> 380.000đ (FAIL có chủ đích)
    expect(calculateRentalFee("scooter", 2)).toBe(360000);
  });

  test("TC-RENTAL-WB-16: calculateInsuranceFee - kiểm tra phí bảo hiểm đúng 50.000đ/ngày [BUG-RENTAL-02]", () => {
    expect(calculateInsuranceFee(false, 3)).toBe(0);
    // Đặc tả: 50.000 * 3 = 150.000đ
    // Thực tế: constants.js đang đặt 60.000 -> 180.000đ (FAIL có chủ đích)
    expect(calculateInsuranceFee(true, 3)).toBe(150000);
  });

  test("TC-RENTAL-WB-17: calculateDeliveryFee - phủ cả 2 nhánh chọn và không chọn giao xe", () => {
    expect(calculateDeliveryFee(false)).toBe(0);
    expect(calculateDeliveryFee(true)).toBe(100000);
  });

  test("TC-RENTAL-WB-18: calculateDriverFee - nhánh xe máy trả về 0, nhánh ô tô tính 300.000đ/ngày", () => {
    expect(calculateDriverFee(false, "car_4", 2)).toBe(0);
    expect(calculateDriverFee(true, "manual_bike", 2)).toBe(0);
    expect(calculateDriverFee(true, "car_4", 2)).toBe(600000);
  });

  test("TC-RENTAL-WB-19: calculateTotalFee - nhánh dữ liệu đầu vào hoặc mã giảm giá không hợp lệ", () => {
    const badInput = calculateTotalFee({ vehicleId: "", rentalDays: "0" });
    expect(badInput.valid).toBe(false);
    expect(badInput.data).toBeNull();
    expect(badInput.errors.vehicle).toBe(MESSAGES.VEHICLE_REQUIRED);
    expect(badInput.errors.rentalDays).toBe(MESSAGES.DAYS_MIN);

    const badDiscount = calculateTotalFee({
      vehicleId: "manual_bike",
      rentalDays: "2",
      discountCode: "WRONG",
    });
    expect(badDiscount.valid).toBe(false);
    expect(badDiscount.errors.discount).toBe(MESSAGES.DISCOUNT_INVALID);
  });

  test("TC-RENTAL-WB-20: calculateTotalFee luồng đầy đủ (car_4 + delivery + driver + FIXED100) và resetCalculator", () => {
    const res = calculateTotalFee({
      vehicleId: "car_4",
      rentalDays: "2",
      insurance: false,
      delivery: true,
      driver: true,
      discountCode: "fixed100",
    });

    expect(res.valid).toBe(true);
    expect(res.data.rentalFee).toBe(1400000);
    expect(res.data.deliveryFee).toBe(100000);
    expect(res.data.driverFee).toBe(600000);
    expect(res.data.totalExtraFee).toBe(700000);
    expect(res.data.discountCode).toBe("FIXED100");
    expect(res.data.discountAmount).toBe(100000);
    expect(res.data.totalPayment).toBe(2000000);

    const resetState = resetCalculator();
    expect(resetState.vehicleId).toBe("");
    expect(resetState.driverDisabled).toBe(true);
    expect(resetState.invoice).toBeNull();
  });
});