(function (root) {
  "use strict";

  const MFC = (root.MFC = root.MFC || {});

  const VEHICLES = {
    motorbike: {
      id: "motorbike",
      name: "Xe máy",
      hourlyRate: 5000,
      overnightRate: 20000,
    },
    car_4: {
      id: "car_4",
      name: "Ô tô 4 chỗ",
      hourlyRate: 20000,
      overnightRate: 50000,
    },
    car_7: {
      id: "car_7",
      name: "Ô tô 7 chỗ",
      // INTENTIONAL BUG - PLAYWRIGHT TEST: Giao diện hiển thị 30.000đ/giờ nhưng constants dùng 35.000đ/giờ
      hourlyRate: 35000,
      overnightRate: 70000,
    },
  };

  const SURCHARGES = {
    OVERTIME_THRESHOLD_HOURS: 8,
    OVERTIME_PER_HOUR: 5000,
    COVERED_FLAT: 10000,
    MONTHLY_DISCOUNT_RATE: 0.5,
  };

  const LIMITS = {
    MIN_BILLED_HOURS: 1,
    MAX_PARKING_DAYS: 30,
  };

  const MESSAGES = {
    VEHICLE_REQUIRED: "Vui lòng chọn loại phương tiện.",
    VEHICLE_INVALID: "Loại phương tiện không hợp lệ.",
    CHECKIN_REQUIRED: "Vui lòng nhập đầy đủ ngày gửi và giờ vào.",
    CHECKOUT_REQUIRED: "Vui lòng nhập đầy đủ ngày lấy xe và giờ ra.",
    DATETIME_INVALID: "Định dạng ngày hoặc giờ không hợp lệ.",
    CHECKOUT_BEFORE_CHECKIN:
      "Thời gian lấy xe không được nhỏ hơn thời gian gửi xe.",
    CHECKOUT_EQUAL_CHECKIN:
      "Thời gian lấy xe phải lớn hơn thời gian gửi xe.",
    DURATION_MAX_EXCEEDED: "Thời gian gửi xe không được vượt quá 30 ngày.",
  };

  const ParkingConstants = {
    VEHICLES,
    SURCHARGES,
    LIMITS,
    MESSAGES,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = ParkingConstants;
  }
  MFC.ParkingConstants = ParkingConstants;
})(typeof globalThis !== "undefined" ? globalThis : window);