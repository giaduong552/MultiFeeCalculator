(function (root) {
  "use strict";

  const MFC = (root.MFC = root.MFC || {});

  const ShippingConstants =
    typeof module !== "undefined" && module.exports
      ? require("./constants.js")
      : MFC.ShippingConstants;

  const ShippingValidation =
    typeof module !== "undefined" && module.exports
      ? require("./validation.js")
      : MFC.ShippingValidation;

  const { SURCHARGES, EXTRA_SERVICES } = ShippingConstants;
  const { validateService, validateZone, validateWeight, validateDistance } =
    ShippingValidation;

  /**
   * Tính phí cơ bản theo loại dịch vụ
   * @param {object} service
   * @returns {number}
   */
  function calculateBaseFee(service) {
    return service ? service.baseFee : 0;
  }

  /**
   * Tính phụ phí khối lượng: miễn phí <= 2 kg, phần vượt làm tròn lên theo từng kg × đơn giá
   * (INTENTIONAL BUG - PLAYWRIGHT TEST: Constants đang dùng EXTRA_WEIGHT_PER_KG = 7000 thay vì 5000)
   * @param {number} weightKg
   * @returns {number}
   */
  function calculateWeightFee(weightKg) {
    if (
      typeof weightKg !== "number" ||
      Number.isNaN(weightKg) ||
      weightKg <= SURCHARGES.FREE_WEIGHT_KG
    ) {
      return 0;
    }

    const extraKg = Math.ceil(weightKg - SURCHARGES.FREE_WEIGHT_KG);
    return extraKg * SURCHARGES.EXTRA_WEIGHT_PER_KG;
  }

  /**
   * Tính phụ phí khu vực vận chuyển
   * @param {object} zone
   * @returns {number}
   */
  function calculateZoneFee(zone) {
    return zone ? zone.surcharge : 0;
  }

  /**
   * Tính phụ phí khoảng cách: miễn phí <= 10 km, phần vượt làm tròn lên theo từng km × 2.000đ
   * @param {number} distanceKm
   * @returns {number}
   */
  function calculateDistanceFee(distanceKm) {
    if (
      typeof distanceKm !== "number" ||
      Number.isNaN(distanceKm) ||
      distanceKm <= SURCHARGES.FREE_DISTANCE_KM
    ) {
      return 0;
    }

    const extraKm = Math.ceil(distanceKm - SURCHARGES.FREE_DISTANCE_KM);
    return extraKm * SURCHARGES.EXTRA_DISTANCE_PER_KM;
  }

  /**
   * Tính phí giao hàng tận nơi (15.000đ/đơn)
   * @param {boolean} isDoor
   * @returns {number}
   */
  function calculateDoorFee(isDoor) {
    return isDoor ? EXTRA_SERVICES.DOOR_DELIVERY_FLAT : 0;
  }

  /**
   * Tính phí thu hộ COD
   * (INTENTIONAL BUG - PLAYWRIGHT TEST: Constants đang dùng COD_FLAT = 20000 thay vì 15000)
   * @param {boolean} isCod
   * @returns {number}
   */
  function calculateCodFee(isCod) {
    return isCod ? EXTRA_SERVICES.COD_FLAT : 0;
  }

  /**
   * Tính phí bảo hiểm hàng hóa (25.000đ/đơn)
   * @param {boolean} isInsurance
   * @returns {number}
   */
  function calculateInsuranceFee(isInsurance) {
    return isInsurance ? EXTRA_SERVICES.INSURANCE_FLAT : 0;
  }

  /**
   * Tính toàn bộ chi tiết hóa đơn phí vận chuyển
   * @param {object} params
   * @returns {object}
   */
  function calculateShippingTotal(params = {}) {
    const {
      serviceId = "",
      zoneId = "",
      weight = "",
      distance = "",
      isDoor = false,
      isCod = false,
      isInsurance = false,
    } = params;

    const sCheck = validateService(serviceId);
    const zCheck = validateZone(zoneId);
    const wCheck = validateWeight(weight);
    const dCheck = validateDistance(distance);

    if (!sCheck.valid || !zCheck.valid || !wCheck.valid || !dCheck.valid) {
      return {
        valid: false,
        errors: {
          service: sCheck.error,
          zone: zCheck.error,
          weight: wCheck.error,
          distance: dCheck.error,
        },
        data: null,
      };
    }

    const service = sCheck.service;
    const zone = zCheck.zone;
    const weightKg = wCheck.value;
    const distanceKm = dCheck.value;

    const baseFee = calculateBaseFee(service);
    const weightFee = calculateWeightFee(weightKg);
    const zoneFee = calculateZoneFee(zone);
    const distanceFee = calculateDistanceFee(distanceKm);

    const doorFee = calculateDoorFee(Boolean(isDoor));
    const codFee = calculateCodFee(Boolean(isCod));
    const insuranceFee = calculateInsuranceFee(Boolean(isInsurance));

    const totalExtraServiceFee = doorFee + codFee + insuranceFee;
    const totalPayment =
      baseFee + weightFee + zoneFee + distanceFee + totalExtraServiceFee;

    return {
      valid: true,
      errors: {
        service: "",
        zone: "",
        weight: "",
        distance: "",
      },
      data: {
        serviceId: service.id,
        serviceName: service.name,
        zoneId: zone.id,
        zoneName: zone.name,
        weightKg,
        distanceKm,
        distanceProvided: dCheck.isProvided,
        baseFee,
        weightFee,
        zoneFee,
        distanceFee,
        doorFee,
        codFee,
        insuranceFee,
        totalExtraServiceFee,
        totalPayment,
      },
    };
  }

  const ShippingCalculator = {
    calculateBaseFee,
    calculateWeightFee,
    calculateZoneFee,
    calculateDistanceFee,
    calculateDoorFee,
    calculateCodFee,
    calculateInsuranceFee,
    calculateShippingTotal,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = ShippingCalculator;
  }
  MFC.ShippingCalculator = ShippingCalculator;
})(typeof globalThis !== "undefined" ? globalThis : window);