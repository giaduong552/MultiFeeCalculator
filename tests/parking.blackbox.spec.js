const { test, expect } = require("./extension.fixture");

test.describe("Black-box Testing - Module Tính phí gửi xe (parking)", () => {
  test.beforeEach(async ({ sidePanelPage }) => {
    await sidePanelPage.getByTestId("tool-selector").selectOption("parking");
    await expect(sidePanelPage.getByTestId("module-parking")).toBeVisible();
  });

  test("TC-PARKING-BB-01: Kiểm tra trạng thái giao diện mặc định khi mở module Gửi xe", async ({
    sidePanelPage,
  }) => {
    await expect(sidePanelPage.getByTestId("parking-vehicle-select")).toHaveValue("");
    await expect(sidePanelPage.getByTestId("parking-unit-price")).toHaveText("0đ/giờ");
    await expect(sidePanelPage.getByTestId("parking-checkin-date")).toHaveValue("");
    await expect(sidePanelPage.getByTestId("parking-checkin-time")).toHaveValue("");
    await expect(sidePanelPage.getByTestId("parking-checkout-date")).toHaveValue("");
    await expect(sidePanelPage.getByTestId("parking-checkout-time")).toHaveValue("");
    await expect(sidePanelPage.getByTestId("parking-invoice-empty")).toBeVisible();
    await expect(sidePanelPage.getByTestId("parking-invoice-content")).toBeHidden();
  });

  test("TC-PARKING-BB-02: Validation - Không chọn phương tiện và bỏ trống thời gian gửi/lấy xe", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("parking-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("parking-vehicle-error")).toHaveText(
      "Vui lòng chọn loại phương tiện.",
    );
    await expect(sidePanelPage.getByTestId("parking-time-error")).toHaveText(
      "Vui lòng nhập đầy đủ ngày gửi và giờ vào.",
    );
    await expect(sidePanelPage.getByTestId("parking-invoice-content")).toBeHidden();
  });

  test("TC-PARKING-BB-03: Validation - Nhập thiếu thông tin ngày lấy xe và giờ ra", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("parking-vehicle-select").selectOption("motorbike");
    await sidePanelPage.getByTestId("parking-checkin-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkin-time").fill("08:00");
    await sidePanelPage.getByTestId("parking-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("parking-time-error")).toHaveText(
      "Vui lòng nhập đầy đủ ngày lấy xe và giờ ra.",
    );
    await expect(sidePanelPage.getByTestId("parking-invoice-content")).toBeHidden();
  });

  test("TC-PARKING-BB-04: Validation - Thời gian lấy xe nhỏ hơn thời gian gửi xe", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("parking-vehicle-select").selectOption("motorbike");
    await sidePanelPage.getByTestId("parking-checkin-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkin-time").fill("10:00");
    await sidePanelPage.getByTestId("parking-checkout-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkout-time").fill("09:00");
    await sidePanelPage.getByTestId("parking-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("parking-time-error")).toHaveText(
      "Thời gian lấy xe không được nhỏ hơn thời gian gửi xe.",
    );
    await expect(sidePanelPage.getByTestId("parking-invoice-content")).toBeHidden();
  });

  test("TC-PARKING-BB-05: BVA - Thời gian lấy xe trùng với thời gian gửi xe (0 phút)", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("parking-vehicle-select").selectOption("motorbike");
    await sidePanelPage.getByTestId("parking-checkin-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkin-time").fill("08:00");
    await sidePanelPage.getByTestId("parking-checkout-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkout-time").fill("08:00");
    await sidePanelPage.getByTestId("parking-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("parking-time-error")).toHaveText(
      "Thời gian lấy xe phải lớn hơn thời gian gửi xe.",
    );
    await expect(sidePanelPage.getByTestId("parking-invoice-content")).toBeHidden();
  });

  test("TC-PARKING-BB-06: BVA - Thời gian gửi xe vượt quá giới hạn tối đa 30 ngày", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("parking-vehicle-select").selectOption("motorbike");
    await sidePanelPage.getByTestId("parking-checkin-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkin-time").fill("08:00");
    await sidePanelPage.getByTestId("parking-checkout-date").fill("2026-12-31");
    await sidePanelPage.getByTestId("parking-checkout-time").fill("08:01");
    await sidePanelPage.getByTestId("parking-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("parking-time-error")).toHaveText(
      "Thời gian gửi xe không được vượt quá 30 ngày.",
    );
    await expect(sidePanelPage.getByTestId("parking-invoice-content")).toBeHidden();
  });

  test("TC-PARKING-BB-07: BVA - Thời gian gửi xe tại biên tối đa hợp lệ đúng 30 ngày", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("parking-vehicle-select").selectOption("motorbike");
    await sidePanelPage.getByTestId("parking-checkin-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkin-time").fill("08:00");
    await sidePanelPage.getByTestId("parking-checkout-date").fill("2026-12-31");
    await sidePanelPage.getByTestId("parking-checkout-time").fill("08:00");
    await sidePanelPage.getByTestId("parking-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("parking-invoice-content")).toBeVisible();
    await expect(sidePanelPage.getByTestId("parking-inv-duration")).toHaveText("30 ngày");
    await expect(sidePanelPage.getByTestId("parking-inv-billed-hours")).toHaveText("720 giờ");
  });

  test("TC-PARKING-BB-08: Tính phí Xe máy gửi tròn 2 giờ trong ngày không dịch vụ", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("parking-vehicle-select").selectOption("motorbike");
    await expect(sidePanelPage.getByTestId("parking-unit-price")).toHaveText("5.000đ/giờ");

    await sidePanelPage.getByTestId("parking-checkin-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkin-time").fill("08:00");
    await sidePanelPage.getByTestId("parking-checkout-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkout-time").fill("10:00");
    await sidePanelPage.getByTestId("parking-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("parking-inv-vehicle-name")).toHaveText("Xe máy");
    await expect(sidePanelPage.getByTestId("parking-inv-billed-hours")).toHaveText("2 giờ");
    await expect(sidePanelPage.getByTestId("parking-inv-base-fee")).toHaveText("10.000đ");
    await expect(sidePanelPage.getByTestId("parking-total-payment")).toHaveText("10.000đ");
  });

  test("TC-PARKING-BB-09: Kiểm tra làm tròn lên giờ lẻ khi gửi Xe máy 1 giờ 30 phút [BUG-PARKING-02]", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("parking-vehicle-select").selectOption("motorbike");
    await sidePanelPage.getByTestId("parking-checkin-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkin-time").fill("08:00");
    await sidePanelPage.getByTestId("parking-checkout-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkout-time").fill("09:30");
    await sidePanelPage.getByTestId("parking-calculate-btn").click();

    // Đặc tả: 1h30p làm tròn lên 2 giờ -> 10.000đ (FAIL có chủ đích)
    await expect(sidePanelPage.getByTestId("parking-inv-billed-hours")).toHaveText("2 giờ");
    await expect(sidePanelPage.getByTestId("parking-total-payment")).toHaveText("10.000đ");
  });

  test("TC-PARKING-BB-10: Tính phí Ô tô 4 chỗ gửi 3 giờ trong ngày", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("parking-vehicle-select").selectOption("car_4");
    await expect(sidePanelPage.getByTestId("parking-unit-price")).toHaveText("20.000đ/giờ");

    await sidePanelPage.getByTestId("parking-checkin-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkin-time").fill("09:00");
    await sidePanelPage.getByTestId("parking-checkout-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkout-time").fill("12:00");
    await sidePanelPage.getByTestId("parking-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("parking-inv-vehicle-name")).toHaveText("Ô tô 4 chỗ");
    await expect(sidePanelPage.getByTestId("parking-inv-base-fee")).toHaveText("60.000đ");
    await expect(sidePanelPage.getByTestId("parking-total-payment")).toHaveText("60.000đ");
  });

  test("TC-PARKING-BB-11: Kiểm tra đơn giá giờ và phí gửi Ô tô 7 chỗ trong 2 giờ [BUG-PARKING-01]", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("parking-vehicle-select").selectOption("car_7");
    await sidePanelPage.getByTestId("parking-checkin-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkin-time").fill("08:00");
    await sidePanelPage.getByTestId("parking-checkout-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkout-time").fill("10:00");
    await sidePanelPage.getByTestId("parking-calculate-btn").click();

    // Đặc tả UI: Ô tô 7 chỗ 30.000đ/giờ -> 2 giờ = 60.000đ (FAIL có chủ đích)
    await expect(sidePanelPage.getByTestId("parking-unit-price")).toHaveText("30.000đ/giờ");
    await expect(sidePanelPage.getByTestId("parking-total-payment")).toHaveText("60.000đ");
  });

  test("TC-PARKING-BB-12: BVA - Gửi Xe máy đúng ngưỡng 8 giờ (không phụ phí quá giờ)", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("parking-vehicle-select").selectOption("motorbike");
    await sidePanelPage.getByTestId("parking-checkin-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkin-time").fill("08:00");
    await sidePanelPage.getByTestId("parking-checkout-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkout-time").fill("16:00");
    await sidePanelPage.getByTestId("parking-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("parking-inv-billed-hours")).toHaveText("8 giờ");
    await expect(sidePanelPage.getByTestId("parking-inv-base-fee")).toHaveText("40.000đ");
    await expect(sidePanelPage.getByTestId("parking-inv-overtime-fee")).toHaveText("0đ");
    await expect(sidePanelPage.getByTestId("parking-total-payment")).toHaveText("40.000đ");
  });

  test("TC-PARKING-BB-13: BVA - Gửi Xe máy vượt ngưỡng quá giờ (10 giờ, phụ thu 2 giờ × 5.000đ)", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("parking-vehicle-select").selectOption("motorbike");
    await sidePanelPage.getByTestId("parking-checkin-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkin-time").fill("08:00");
    await sidePanelPage.getByTestId("parking-checkout-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkout-time").fill("18:00");
    await sidePanelPage.getByTestId("parking-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("parking-inv-billed-hours")).toHaveText("10 giờ");
    await expect(sidePanelPage.getByTestId("parking-inv-base-fee")).toHaveText("50.000đ");
    await expect(sidePanelPage.getByTestId("parking-inv-overtime-fee")).toHaveText("10.000đ");
    await expect(sidePanelPage.getByTestId("parking-total-payment")).toHaveText("60.000đ");
  });

  test("TC-PARKING-BB-14: Tính phí gửi Ô tô 4 chỗ qua đêm (1 đêm, tổng 8 giờ)", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("parking-vehicle-select").selectOption("car_4");
    await sidePanelPage.getByTestId("parking-checkin-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkin-time").fill("22:00");
    await sidePanelPage.getByTestId("parking-checkout-date").fill("2026-12-02");
    await sidePanelPage.getByTestId("parking-checkout-time").fill("06:00");
    await sidePanelPage.getByTestId("parking-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("parking-inv-base-fee")).toHaveText("160.000đ");
    await expect(sidePanelPage.getByTestId("parking-inv-overnight-fee")).toHaveText(
      "50.000đ (1 đêm)",
    );
    await expect(sidePanelPage.getByTestId("parking-inv-overtime-fee")).toHaveText("0đ");
    await expect(sidePanelPage.getByTestId("parking-total-payment")).toHaveText("210.000đ");
  });

  test("TC-PARKING-BB-15: Tính phí gửi Xe máy nhiều ngày qua 2 đêm (48 giờ)", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("parking-vehicle-select").selectOption("motorbike");
    await sidePanelPage.getByTestId("parking-checkin-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkin-time").fill("08:00");
    await sidePanelPage.getByTestId("parking-checkout-date").fill("2026-12-03");
    await sidePanelPage.getByTestId("parking-checkout-time").fill("08:00");
    await sidePanelPage.getByTestId("parking-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("parking-inv-duration")).toHaveText("2 ngày");
    await expect(sidePanelPage.getByTestId("parking-inv-base-fee")).toHaveText("240.000đ");
    await expect(sidePanelPage.getByTestId("parking-inv-overnight-fee")).toHaveText(
      "40.000đ (2 đêm)",
    );
    await expect(sidePanelPage.getByTestId("parking-inv-overtime-fee")).toHaveText("200.000đ");
    await expect(sidePanelPage.getByTestId("parking-total-payment")).toHaveText("480.000đ");
  });

  test("TC-PARKING-BB-16: Tùy chọn Khu vực có mái che (+10.000đ/lượt) cho Xe máy gửi 2 giờ", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("parking-vehicle-select").selectOption("motorbike");
    await sidePanelPage.getByTestId("parking-checkin-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkin-time").fill("08:00");
    await sidePanelPage.getByTestId("parking-checkout-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkout-time").fill("10:00");
    await sidePanelPage.getByTestId("parking-service-covered").check();
    await sidePanelPage.getByTestId("parking-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("parking-inv-covered-fee")).toHaveText("10.000đ");
    await expect(sidePanelPage.getByTestId("parking-total-payment")).toHaveText("20.000đ");
  });

  test("TC-PARKING-BB-17: Tùy chọn Khách hàng vé tháng (giảm 50%) cho Ô tô 4 chỗ + Mái che", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("parking-vehicle-select").selectOption("car_4");
    await sidePanelPage.getByTestId("parking-checkin-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkin-time").fill("08:00");
    await sidePanelPage.getByTestId("parking-checkout-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkout-time").fill("11:00");
    await sidePanelPage.getByTestId("parking-service-covered").check();
    await sidePanelPage.getByTestId("parking-service-monthly").check();
    await sidePanelPage.getByTestId("parking-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("parking-inv-base-fee")).toHaveText("60.000đ");
    await expect(sidePanelPage.getByTestId("parking-inv-covered-fee")).toHaveText("10.000đ");
    await expect(sidePanelPage.getByTestId("parking-inv-monthly-discount")).toHaveText("-35.000đ");
    await expect(sidePanelPage.getByTestId("parking-total-payment")).toHaveText("35.000đ");
  });

  test("TC-PARKING-BB-18: Tổ hợp Ô tô 7 chỗ gửi 2 giờ + Mái che + Vé tháng [BUG-PARKING-01]", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("parking-vehicle-select").selectOption("car_7");
    await sidePanelPage.getByTestId("parking-checkin-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkin-time").fill("08:00");
    await sidePanelPage.getByTestId("parking-checkout-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkout-time").fill("10:00");
    await sidePanelPage.getByTestId("parking-service-covered").check();
    await sidePanelPage.getByTestId("parking-service-monthly").check();
    await sidePanelPage.getByTestId("parking-calculate-btn").click();

    // Đặc tả: (60.000 + 10.000) × 50% = 35.000đ (FAIL có chủ đích)
    await expect(sidePanelPage.getByTestId("parking-inv-base-fee")).toHaveText("60.000đ");
    await expect(sidePanelPage.getByTestId("parking-total-payment")).toHaveText("35.000đ");
  });

  test("TC-PARKING-BB-19: Tổ hợp Xe máy gửi qua 1 đêm (10 giờ 15 phút) + Mái che + Vé tháng [BUG-PARKING-02]", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("parking-vehicle-select").selectOption("motorbike");
    await sidePanelPage.getByTestId("parking-checkin-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkin-time").fill("22:00");
    await sidePanelPage.getByTestId("parking-checkout-date").fill("2026-12-02");
    await sidePanelPage.getByTestId("parking-checkout-time").fill("08:15");
    await sidePanelPage.getByTestId("parking-service-covered").check();
    await sidePanelPage.getByTestId("parking-service-monthly").check();
    await sidePanelPage.getByTestId("parking-calculate-btn").click();

    // Đặc tả: 10h15p -> 11h => (55.000 + 20.000 + 15.000 + 10.000) × 50% = 50.000đ (FAIL có chủ đích)
    await expect(sidePanelPage.getByTestId("parking-inv-billed-hours")).toHaveText("11 giờ");
    await expect(sidePanelPage.getByTestId("parking-total-payment")).toHaveText("50.000đ");
  });

  test("TC-PARKING-BB-20: Tự động ẩn hóa đơn khi sửa thời gian và nút ĐẶT LẠI / Header Reset khôi phục form", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("parking-vehicle-select").selectOption("car_4");
    await sidePanelPage.getByTestId("parking-checkin-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkin-time").fill("08:00");
    await sidePanelPage.getByTestId("parking-checkout-date").fill("2026-12-01");
    await sidePanelPage.getByTestId("parking-checkout-time").fill("10:00");
    await sidePanelPage.getByTestId("parking-service-covered").check();
    await sidePanelPage.getByTestId("parking-calculate-btn").click();
    await expect(sidePanelPage.getByTestId("parking-invoice-content")).toBeVisible();

    // Sửa thời gian ra -> hóa đơn tự ẩn
    await sidePanelPage.getByTestId("parking-checkout-time").fill("11:00");
    await expect(sidePanelPage.getByTestId("parking-invoice-content")).toBeHidden();
    await expect(sidePanelPage.getByTestId("parking-invoice-empty")).toBeVisible();

    // Nhấn nút Reset trên Header -> xóa trắng toàn bộ form
    await sidePanelPage.getByTestId("header-reset-btn").click();
    await expect(sidePanelPage.getByTestId("parking-vehicle-select")).toHaveValue("");
    await expect(sidePanelPage.getByTestId("parking-unit-price")).toHaveText("0đ/giờ");
    await expect(sidePanelPage.getByTestId("parking-checkin-date")).toHaveValue("");
    await expect(sidePanelPage.getByTestId("parking-checkout-time")).toHaveValue("");
    await expect(sidePanelPage.getByTestId("parking-service-covered")).not.toBeChecked();
  });
});