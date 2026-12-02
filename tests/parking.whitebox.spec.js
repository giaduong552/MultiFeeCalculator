const { test, expect } = require("@playwright/test");

const ParkingConstants = require("../sidepanel/modules/parking/constants.js");
const ParkingValidation = require("../sidepanel/modules/parking/validation.js");
const ParkingCalculator = require("../sidepanel/modules/parking/calculator.js");

const { VEHICLES, MESSAGES } = ParkingConstants;
const { validateVehicle, parseLocalDateTime, validateParkingDuration } =
  ParkingValidation;
const {
  calculateBilledHours,
  formatDurationText,
  calculateBaseFee,
  calculateOvernightFee,
  calculateOvertimeFee,
  calculateCoveredFee,
  calculateMonthlyDiscount,
  calculateParkingTotal,
} = ParkingCalculator;

test.describe("White-box Testing - Module Tính phí gửi xe (parking)", () => {
  test("TC-PARKING-WB-01: validateVehicle - nhánh input rỗng hoặc null", () => {
    expect(validateVehicle("")).toEqual({
      valid: false,
      error: MESSAGES.VEHICLE_REQUIRED,
      vehicle: null,
    });
    expect(validateVehicle(null).error).toBe(MESSAGES.VEHICLE_REQUIRED);
  });

  test("TC-PARKING-WB-02: validateVehicle - nhánh loại phương tiện không tồn tại", () => {
    const res = validateVehicle("bus_45");
    expect(res.valid).toBe(false);
    expect(res.error).toBe(MESSAGES.VEHICLE_INVALID);
    expect(res.vehicle).toBeNull();
  });

  test("TC-PARKING-WB-03: validateVehicle - nhánh hợp lệ có trim khoảng trắng", () => {
    const res = validateVehicle(" motorbike ");
    expect(res.valid).toBe(true);
    expect(res.error).toBe("");
    expect(res.vehicle.id).toBe("motorbike");
    expect(res.vehicle.hourlyRate).toBe(5000);
  });

  test("TC-PARKING-WB-04: parseLocalDateTime - nhánh sai định dạng ngày hoặc giờ", () => {
    expect(parseLocalDateTime("01-12-2026", "08:00").valid).toBe(false);
    expect(parseLocalDateTime("2026-12-01", "25:00").valid).toBe(false);
    expect(parseLocalDateTime(null, "08:00").valid).toBe(false);
  });

  test("TC-PARKING-WB-05: parseLocalDateTime - nhánh chống tràn ngày lịch (30/02)", () => {
    const res = parseLocalDateTime("2026-02-30", "10:00");
    expect(res.valid).toBe(false);
    expect(res.date).toBeNull();
  });

  test("TC-PARKING-WB-06: parseLocalDateTime - nhánh hợp lệ trả về Date và dayUtcMs", () => {
    const res = parseLocalDateTime("2026-12-01", "08:30");
    expect(res.valid).toBe(true);
    expect(res.date.getHours()).toBe(8);
    expect(res.date.getMinutes()).toBe(30);
    expect(res.dayUtcMs).toBe(Date.UTC(2026, 11, 1));
  });

  test("TC-PARKING-WB-07: validateParkingDuration - nhánh thiếu thông tin check-in hoặc check-out", () => {
    const missingIn = validateParkingDuration({
      checkinDate: "",
      checkinTime: "08:00",
      checkoutDate: "2026-12-01",
      checkoutTime: "10:00",
    });
    expect(missingIn.valid).toBe(false);
    expect(missingIn.error).toBe(MESSAGES.CHECKIN_REQUIRED);

    const missingOut = validateParkingDuration({
      checkinDate: "2026-12-01",
      checkinTime: "08:00",
      checkoutDate: "2026-12-01",
      checkoutTime: "",
    });
    expect(missingOut.valid).toBe(false);
    expect(missingOut.error).toBe(MESSAGES.CHECKOUT_REQUIRED);
  });

  test("TC-PARKING-WB-08: validateParkingDuration - nhánh giờ ra nhỏ hơn hoặc bằng giờ vào", () => {
    const before = validateParkingDuration({
      checkinDate: "2026-12-01",
      checkinTime: "10:00",
      checkoutDate: "2026-12-01",
      checkoutTime: "09:00",
    });
    expect(before.valid).toBe(false);
    expect(before.error).toBe(MESSAGES.CHECKOUT_BEFORE_CHECKIN);

    const equal = validateParkingDuration({
      checkinDate: "2026-12-01",
      checkinTime: "10:00",
      checkoutDate: "2026-12-01",
      checkoutTime: "10:00",
    });
    expect(equal.valid).toBe(false);
    expect(equal.error).toBe(MESSAGES.CHECKOUT_EQUAL_CHECKIN);
  });

  test("TC-PARKING-WB-09: validateParkingDuration - nhánh vượt quá giới hạn tối đa 30 ngày", () => {
    const exceeded = validateParkingDuration({
      checkinDate: "2026-12-01",
      checkinTime: "08:00",
      checkoutDate: "2026-12-31",
      checkoutTime: "08:01",
    });
    expect(exceeded.valid).toBe(false);
    expect(exceeded.error).toBe(MESSAGES.DURATION_MAX_EXCEEDED);
  });

  test("TC-PARKING-WB-10: validateParkingDuration - nhánh hợp lệ gửi qua đêm (1 đêm, 480 phút)", () => {
    const res = validateParkingDuration({
      checkinDate: "2026-12-01",
      checkinTime: "22:00",
      checkoutDate: "2026-12-02",
      checkoutTime: "06:00",
    });
    expect(res.valid).toBe(true);
    expect(res.totalMinutes).toBe(480);
    expect(res.overnightNights).toBe(1);
  });

  test("TC-PARKING-WB-11: calculateBilledHours - nhánh <= 0 trả về 0 và nhánh < 60 phút tối thiểu 1 giờ", () => {
    expect(calculateBilledHours(0)).toBe(0);
    expect(calculateBilledHours(-30)).toBe(0);
    expect(calculateBilledHours(NaN)).toBe(0);
    expect(calculateBilledHours(30)).toBe(1);
  });

  test("TC-PARKING-WB-12: calculateBilledHours - nhánh giờ lẻ 90 phút phải làm tròn lên 2 giờ [BUG-PARKING-02]", () => {
    // Đặc tả: Math.ceil(90 / 60) = 2 giờ
    // Thực tế: calculator.js đang dùng Math.floor -> 1 giờ (FAIL có chủ đích)
    expect(calculateBilledHours(90)).toBe(2);
  });

  test("TC-PARKING-WB-13: formatDurationText - các nhánh 0 phút, chỉ phút, và ngày + giờ + phút", () => {
    expect(formatDurationText(0)).toBe("0 phút");
    expect(formatDurationText(45)).toBe("45 phút");
    expect(formatDurationText(24 * 60 + 2 * 60 + 30)).toBe(
      "1 ngày 2 giờ 30 phút",
    );
  });

  test("TC-PARKING-WB-14: calculateBaseFee - kiểm tra đơn giá giờ Ô tô 7 chỗ đúng 30.000đ/giờ [BUG-PARKING-01]", () => {
    expect(calculateBaseFee(null, 2)).toBe(0);
    // Đặc tả: 30.000 * 2 = 60.000đ
    // Thực tế: constants.js đang đặt 35.000 -> 70.000đ (FAIL có chủ đích)
    expect(calculateBaseFee(VEHICLES.car_7, 2)).toBe(60000);
  });

  test("TC-PARKING-WB-15: calculateOvernightFee - nhánh 0 đêm trả về 0 và nhánh 2 đêm cho ô tô 4 chỗ", () => {
    expect(calculateOvernightFee(VEHICLES.car_4, 0)).toBe(0);
    expect(calculateOvernightFee(VEHICLES.car_4, 2)).toBe(100000);
  });

  test("TC-PARKING-WB-16: calculateOvertimeFee - nhánh trong ngưỡng (<= 8h) và vượt ngưỡng (> 8h)", () => {
    expect(calculateOvertimeFee(8)).toBe(0);
    expect(calculateOvertimeFee(10)).toBe(10000);
  });

  test("TC-PARKING-WB-17: calculateCoveredFee - phủ 2 nhánh có và không có mái che", () => {
    expect(calculateCoveredFee(false)).toBe(0);
    expect(calculateCoveredFee(true)).toBe(10000);
  });

  test("TC-PARKING-WB-18: calculateMonthlyDiscount - nhánh không vé tháng, subTotal <= 0 và giảm 50%", () => {
    expect(calculateMonthlyDiscount(false, 100000)).toBe(0);
    expect(calculateMonthlyDiscount(true, 0)).toBe(0);
    expect(calculateMonthlyDiscount(true, 100000)).toBe(50000);
  });

  test("TC-PARKING-WB-19: calculateParkingTotal - luồng đầy đủ xe máy 10h tròn + mái che + vé tháng", () => {
    const res = calculateParkingTotal({
      vehicleId: "motorbike",
      checkinDate: "2026-12-01",
      checkinTime: "08:00",
      checkoutDate: "2026-12-01",
      checkoutTime: "18:00",
      isCovered: true,
      isMonthly: true,
    });

    expect(res.valid).toBe(true);
    expect(res.data.billedHours).toBe(10);
    expect(res.data.baseFee).toBe(50000);
    expect(res.data.overtimeFee).toBe(10000);
    expect(res.data.coveredFee).toBe(10000);
    expect(res.data.subTotal).toBe(70000);
    expect(res.data.monthlyDiscount).toBe(35000);
    expect(res.data.totalPayment).toBe(35000);
  });

  test("TC-PARKING-WB-20: calculateParkingTotal - ô tô 7 chỗ gửi 1h30p [BUG-PARKING-01 & BUG-PARKING-02]", () => {
    const res = calculateParkingTotal({
      vehicleId: "car_7",
      checkinDate: "2026-12-01",
      checkinTime: "08:00",
      checkoutDate: "2026-12-01",
      checkoutTime: "09:30",
      isCovered: false,
      isMonthly: false,
    });

    // Đặc tả: 1h30p -> làm tròn 2h × 30.000đ = 60.000đ
    // Thực tế: 1h × 35.000đ = 35.000đ (FAIL có chủ đích)
    expect(res.valid).toBe(true);
    expect(res.data.billedHours).toBe(2);
    expect(res.data.totalPayment).toBe(60000);
  });
});