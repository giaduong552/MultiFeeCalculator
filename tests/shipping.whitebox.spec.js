const { test, expect } = require("@playwright/test");

const ShippingConstants = require("../sidepanel/modules/shipping/constants.js");
const ShippingValidation = require("../sidepanel/modules/shipping/validation.js");
const ShippingCalculator = require("../sidepanel/modules/shipping/calculator.js");

const { SERVICES, ZONES, MESSAGES } = ShippingConstants;
const { validateService, validateZone, validateWeight, validateDistance } =
  ShippingValidation;
const {
  calculateBaseFee,
  calculateWeightFee,
  calculateZoneFee,
  calculateDistanceFee,
  calculateDoorFee,
  calculateCodFee,
  calculateInsuranceFee,
  calculateShippingTotal,
} = ShippingCalculator;

test.describe("White-box Testing - Module Tính phí vận chuyển (shipping)", () => {
  test("TC-SHIPPING-WB-01: validateService (validation.js:20-31) - phủ điều kiện phức không phải chuỗi hoặc chuỗi rỗng", () => {
    expect(validateService(null)).toEqual({
      valid: false,
      error: MESSAGES.SERVICE_REQUIRED,
      service: null,
    });
    expect(validateService(123).error).toBe(MESSAGES.SERVICE_REQUIRED);
    expect(validateService("").error).toBe(MESSAGES.SERVICE_REQUIRED);
    expect(validateService("   ").error).toBe(MESSAGES.SERVICE_REQUIRED);
  });

  test("TC-SHIPPING-WB-02: validateService (validation.js:20-31) - nhánh mã dịch vụ không tồn tại và nhánh hợp lệ có trim", () => {
    expect(validateService("drone")).toEqual({
      valid: false,
      error: MESSAGES.SERVICE_INVALID,
      service: null,
    });
    expect(validateService("toString").valid).toBe(false);

    const validRes = validateService("  express  ");
    expect(validRes.valid).toBe(true);
    expect(validRes.error).toBe("");
    expect(validRes.service).toEqual(SERVICES.express);
  });

  test("TC-SHIPPING-WB-03: validateZone (validation.js:38-49) - phủ điều kiện rỗng/không phải chuỗi và mã khu vực không hợp lệ", () => {
    expect(validateZone(undefined)).toEqual({
      valid: false,
      error: MESSAGES.ZONE_REQUIRED,
      zone: null,
    });
    expect(validateZone("   ").error).toBe(MESSAGES.ZONE_REQUIRED);
    expect(validateZone("international")).toEqual({
      valid: false,
      error: MESSAGES.ZONE_INVALID,
      zone: null,
    });
  });

  test("TC-SHIPPING-WB-04: validateZone (validation.js:38-49) - nhánh hợp lệ cho cả 3 khu vực kèm trim khoảng trắng", () => {
    expect(validateZone(" inner_city ").zone).toEqual(ZONES.inner_city);
    expect(validateZone("suburban").zone).toEqual(ZONES.suburban);
    expect(validateZone("inter_province").zone).toEqual(ZONES.inter_province);
  });

  test("TC-SHIPPING-WB-05: validateWeight (validation.js:56-85) - nhánh null, undefined, rỗng và chuỗi chỉ chứa khoảng trắng", () => {
    expect(validateWeight(null)).toEqual({
      valid: false,
      error: MESSAGES.WEIGHT_REQUIRED,
      value: null,
    });
    expect(validateWeight(undefined).error).toBe(MESSAGES.WEIGHT_REQUIRED);
    expect(validateWeight("").error).toBe(MESSAGES.WEIGHT_REQUIRED);
    expect(validateWeight("   ").error).toBe(MESSAGES.WEIGHT_REQUIRED);
  });

  test("TC-SHIPPING-WB-06: validateWeight (validation.js:56-85) - phủ điều kiện phức khoảng trắng / DECIMAL_REGEX và tràn Number.isFinite", () => {
    expect(validateWeight(" 2.5").error).toBe(MESSAGES.WEIGHT_INVALID);
    expect(validateWeight("2,5").error).toBe(MESSAGES.WEIGHT_INVALID);
    expect(validateWeight("abc").error).toBe(MESSAGES.WEIGHT_INVALID);
    // Chuỗi 310 chữ số vượt qua DECIMAL_REGEX nhưng Number(str) = Infinity -> phủ nhánh dòng 72-74
    expect(validateWeight("9".repeat(310))).toEqual({
      valid: false,
      error: MESSAGES.WEIGHT_INVALID,
      value: null,
    });
  });

  test("TC-SHIPPING-WB-07: validateWeight (validation.js:56-85) - nhánh ngoài biên dưới (< 0.1) và ngoài biên trên (> 100)", () => {
    expect(validateWeight("0")).toEqual({
      valid: false,
      error: MESSAGES.WEIGHT_MIN,
      value: null,
    });
    expect(validateWeight("-1.5").error).toBe(MESSAGES.WEIGHT_MIN);
    expect(validateWeight("100.01")).toEqual({
      valid: false,
      error: MESSAGES.WEIGHT_MAX,
      value: null,
    });
  });

  test("TC-SHIPPING-WB-08: validateWeight (validation.js:56-85) - nhánh hợp lệ tại biên dưới 0.1, biên trên 100 và số thập phân", () => {
    expect(validateWeight("0.1")).toEqual({ valid: true, error: "", value: 0.1 });
    expect(validateWeight(100)).toEqual({ valid: true, error: "", value: 100 });
    expect(validateWeight("2.75")).toEqual({ valid: true, error: "", value: 2.75 });
  });

  test("TC-SHIPPING-WB-09: validateDistance (validation.js:92-141) - nhánh tùy chọn bỏ trống trả về value = 0 và isProvided = false", () => {
    expect(validateDistance(null)).toEqual({
      valid: true,
      error: "",
      value: 0,
      isProvided: false,
    });
    expect(validateDistance(undefined).isProvided).toBe(false);
    expect(validateDistance("   ")).toEqual({
      valid: true,
      error: "",
      value: 0,
      isProvided: false,
    });
  });

  test("TC-SHIPPING-WB-10: validateDistance (validation.js:92-141) - phủ điều kiện khoảng trắng / DECIMAL_REGEX và tràn Number.isFinite", () => {
    expect(validateDistance("10 km")).toEqual({
      valid: false,
      error: MESSAGES.DISTANCE_INVALID,
      value: 0,
      isProvided: true,
    });
    expect(validateDistance("10,5").error).toBe(MESSAGES.DISTANCE_INVALID);
    // Chuỗi 310 chữ số vượt qua DECIMAL_REGEX nhưng Number(str) = Infinity -> phủ nhánh dòng 113-119
    expect(validateDistance("9".repeat(310))).toEqual({
      valid: false,
      error: MESSAGES.DISTANCE_INVALID,
      value: 0,
      isProvided: true,
    });
  });

  test("TC-SHIPPING-WB-11: validateDistance (validation.js:92-141) - nhánh ngoài biên (< 0, > 2000) và hợp lệ tại biên 0, 2000", () => {
    expect(validateDistance("-0.1").error).toBe(MESSAGES.DISTANCE_MIN);
    expect(validateDistance("2000.1").error).toBe(MESSAGES.DISTANCE_MAX);
    expect(validateDistance("0")).toEqual({
      valid: true,
      error: "",
      value: 0,
      isProvided: true,
    });
    expect(validateDistance(2000)).toEqual({
      valid: true,
      error: "",
      value: 2000,
      isProvided: true,
    });
  });

  test("TC-SHIPPING-WB-12: calculateBaseFee & calculateZoneFee (calculator.js:25-27, 53-55) - phủ nhánh đối tượng hợp lệ và nhánh null/undefined", () => {
    expect(calculateBaseFee(null)).toBe(0);
    expect(calculateBaseFee(SERVICES.standard)).toBe(20000);
    expect(calculateZoneFee(undefined)).toBe(0);
    expect(calculateZoneFee(ZONES.inter_province)).toBe(30000);
  });

  test("TC-SHIPPING-WB-13: calculateWeightFee (calculator.js:35-46) - phủ đủ 3 toán hạng điều kiện phức trả về 0 (không phải number, NaN, <= 2 kg)", () => {
    expect(calculateWeightFee("5")).toBe(0);
    expect(calculateWeightFee(NaN)).toBe(0);
    expect(calculateWeightFee(0)).toBe(0);
    expect(calculateWeightFee(2)).toBe(0);
  });

  test("TC-SHIPPING-WB-14: calculateWeightFee (calculator.js:35-46) - kiểm tra làm tròn lên và đơn giá 5.000đ/kg vượt ngưỡng [BUG-SHIPPING-01]", () => {
    // Đặc tả nghiệp vụ: vượt 3 kg × 5.000đ = 15.000đ (constants.js dòng 45 đang đặt 7.000 -> 21.000đ)
    expect(calculateWeightFee(5)).toBe(15000);
  });

  test("TC-SHIPPING-WB-15: calculateDistanceFee (calculator.js:62-73) - phủ điều kiện phức trả về 0 và nhánh vượt 10 km làm tròn lên × 2.000đ/km", () => {
    expect(calculateDistanceFee("15")).toBe(0);
    expect(calculateDistanceFee(NaN)).toBe(0);
    expect(calculateDistanceFee(10)).toBe(0);
    expect(calculateDistanceFee(10.1)).toBe(2000);
    expect(calculateDistanceFee(15)).toBe(10000);
  });

  test("TC-SHIPPING-WB-16: calculateDoorFee & calculateInsuranceFee (calculator.js:80-82, 99-101) - phủ cả 2 nhánh true/false", () => {
    expect(calculateDoorFee(false)).toBe(0);
    expect(calculateDoorFee(true)).toBe(15000);
    expect(calculateInsuranceFee(false)).toBe(0);
    expect(calculateInsuranceFee(true)).toBe(25000);
  });

  test("TC-SHIPPING-WB-17: calculateCodFee (calculator.js:90-92) - phủ nhánh false và kiểm tra phí COD đúng 15.000đ [BUG-SHIPPING-02]", () => {
    expect(calculateCodFee(false)).toBe(0);
    // Đặc tả nghiệp vụ: COD_FLAT = 15.000đ (constants.js dòng 53 đang đặt 20.000đ)
    expect(calculateCodFee(true)).toBe(15000);
  });

  test("TC-SHIPPING-WB-18: calculateShippingTotal (calculator.js:108-182) - phủ tham số mặc định và từng toán hạng lỗi đầu vào", () => {
    const emptyCall = calculateShippingTotal();
    expect(emptyCall.valid).toBe(false);
    expect(emptyCall.data).toBeNull();
    expect(emptyCall.errors.service).toBe(MESSAGES.SERVICE_REQUIRED);

    // Phủ các toán hạng còn lại của (!sCheck.valid || !zCheck.valid || !wCheck.valid || !dCheck.valid)
    expect(
      calculateShippingTotal({ serviceId: "standard", zoneId: "", weight: "1" }).valid,
    ).toBe(false);
    expect(
      calculateShippingTotal({ serviceId: "standard", zoneId: "inner_city", weight: "" })
        .valid,
    ).toBe(false);
    expect(
      calculateShippingTotal({
        serviceId: "standard",
        zoneId: "inner_city",
        weight: "1",
        distance: "-5",
      }).valid,
    ).toBe(false);
  });

  test("TC-SHIPPING-WB-19: calculateShippingTotal (calculator.js:108-182) - luồng hợp lệ đầy đủ không dính bug (fast + suburban + 2 kg + door + insurance)", () => {
    const res = calculateShippingTotal({
      serviceId: "fast",
      zoneId: "suburban",
      weight: "2",
      distance: "",
      isDoor: true,
      isCod: false,
      isInsurance: true,
    });

    expect(res.valid).toBe(true);
    expect(res.data.distanceProvided).toBe(false);
    expect(res.data.baseFee).toBe(35000);
    expect(res.data.zoneFee).toBe(15000);
    expect(res.data.weightFee).toBe(0);
    expect(res.data.distanceFee).toBe(0);
    expect(res.data.totalExtraServiceFee).toBe(40000);
    expect(res.data.totalPayment).toBe(90000);
  });

  test("TC-SHIPPING-WB-20: calculateShippingTotal (calculator.js:108-182) - luồng tích hợp có phụ phí khối lượng & COD [BUG-SHIPPING-01 & BUG-SHIPPING-02]", () => {
    const res = calculateShippingTotal({
      serviceId: "standard",
      zoneId: "inner_city",
      weight: "4.3",
      distance: "12.2",
      isDoor: true,
      isCod: true,
      isInsurance: false,
    });

    // Đặc tả nghiệp vụ: 20.000 + (3 × 5.000 = 15.000) + 0 + (3 × 2.000 = 6.000) + 15.000 + 15.000 = 71.000đ
    expect(res.valid).toBe(true);
    expect(res.data.weightFee).toBe(15000);
    expect(res.data.distanceFee).toBe(6000);
    expect(res.data.codFee).toBe(15000);
    expect(res.data.totalPayment).toBe(71000);
  });
});
