(function (root) {
  "use strict";

  const MFC = (root.MFC = root.MFC || {});

  const SERVICES = {
    standard: {
      id: "standard",
      name: "Tiêu chuẩn",
      baseFee: 20000,
    },
    fast: {
      id: "fast",
      name: "Nhanh",
      baseFee: 35000,
    },
    express: {
      id: "express",
      name: "Hỏa tốc",
      baseFee: 50000,
    },
  };

  const ZONES = {
    inner_city: {
      id: "inner_city",
      name: "Nội thành",
      surcharge: 0,
    },
    suburban: {
      id: "suburban",
      name: "Ngoại thành",
      surcharge: 15000,
    },
    inter_province: {
      id: "inter_province",
      name: "Liên tỉnh",
      surcharge: 30000,
    },
  };

  const SURCHARGES = {
    FREE_WEIGHT_KG: 2,
    // INTENTIONAL BUG - PLAYWRIGHT TEST: Giao diện hiển thị 5.000đ/kg nhưng constants dùng 7.000đ/kg
    EXTRA_WEIGHT_PER_KG: 7000,
    FREE_DISTANCE_KM: 10,
    EXTRA_DISTANCE_PER_KM: 2000,
  };

  const EXTRA_SERVICES = {
    DOOR_DELIVERY_FLAT: 15000,
    // INTENTIONAL BUG - PLAYWRIGHT TEST: Giao diện hiển thị 15.000đ/đơn nhưng constants dùng 20.000đ/đơn
    COD_FLAT: 20000,
    INSURANCE_FLAT: 25000,
  };

  const LIMITS = {
    MIN_WEIGHT_KG: 0.1,
    MAX_WEIGHT_KG: 100,
    MIN_DISTANCE_KM: 0,
    MAX_DISTANCE_KM: 2000,
  };

  const MESSAGES = {
    SERVICE_REQUIRED: "Vui lòng chọn loại dịch vụ vận chuyển.",
    SERVICE_INVALID: "Loại dịch vụ vận chuyển không hợp lệ.",
    ZONE_REQUIRED: "Vui lòng chọn khu vực gửi hàng.",
    ZONE_INVALID: "Khu vực gửi hàng không hợp lệ.",
    WEIGHT_REQUIRED: "Vui lòng nhập khối lượng hàng hóa.",
    WEIGHT_INVALID: "Khối lượng hàng hóa không hợp lệ.",
    WEIGHT_MIN: "Khối lượng hàng hóa phải lớn hơn hoặc bằng 0.1 kg.",
    WEIGHT_MAX: "Khối lượng hàng hóa không được vượt quá 100 kg.",
    DISTANCE_INVALID: "Khoảng cách vận chuyển không hợp lệ.",
    DISTANCE_MIN: "Khoảng cách vận chuyển phải lớn hơn hoặc bằng 0 km.",
    DISTANCE_MAX: "Khoảng cách vận chuyển không được vượt quá 2000 km.",
  };

  const ShippingConstants = {
    SERVICES,
    ZONES,
    SURCHARGES,
    EXTRA_SERVICES,
    LIMITS,
    MESSAGES,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = ShippingConstants;
  }
  MFC.ShippingConstants = ShippingConstants;
})(typeof globalThis !== "undefined" ? globalThis : window);