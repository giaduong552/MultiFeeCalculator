const { test, expect } = require("./extension.fixture");

test.describe("Black-box Testing - Module Tính phí thuê xe (rental)", () => {
  test.beforeEach(async ({ sidePanelPage }) => {
    await sidePanelPage.getByTestId("tool-selector").selectOption("rental");
    await expect(sidePanelPage.getByTestId("module-rental")).toBeVisible();
  });

  test("TC-RENTAL-BB-01: Kiểm tra trạng thái giao diện mặc định khi mở module Thuê xe", async ({
    sidePanelPage,
  }) => {
    await expect(sidePanelPage.getByTestId("rental-vehicle-select")).toHaveValue("");
    await expect(sidePanelPage.getByTestId("rental-unit-price")).toHaveText("0đ/ngày");
    await expect(sidePanelPage.getByTestId("rental-days-input")).toHaveValue("");
    await expect(sidePanelPage.getByTestId("rental-service-driver")).toBeDisabled();
    await expect(sidePanelPage.getByTestId("rental-invoice-empty")).toBeVisible();
    await expect(sidePanelPage.getByTestId("rental-invoice-content")).toBeHidden();
  });

  test("TC-RENTAL-BB-02: Validation - Không chọn loại xe và để trống số ngày thuê", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("rental-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("rental-vehicle-error")).toHaveText(
      "Vui lòng chọn loại xe.",
    );
    await expect(sidePanelPage.getByTestId("rental-days-error")).toHaveText(
      "Vui lòng nhập số ngày thuê.",
    );
    await expect(sidePanelPage.getByTestId("rental-invoice-content")).toBeHidden();
  });

  test("TC-RENTAL-BB-03: BVA - Số ngày thuê = 0 (ngoài biên dưới)", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("rental-vehicle-select").selectOption("manual_bike");
    await sidePanelPage.getByTestId("rental-days-input").fill("0");
    await sidePanelPage.getByTestId("rental-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("rental-days-error")).toHaveText(
      "Số ngày thuê phải lớn hơn hoặc bằng 1.",
    );
    await expect(sidePanelPage.getByTestId("rental-invoice-content")).toBeHidden();
  });

  test("TC-RENTAL-BB-04: BVA - Số ngày thuê = 31 (ngoài biên trên)", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("rental-vehicle-select").selectOption("manual_bike");
    await sidePanelPage.getByTestId("rental-days-input").fill("31");
    await sidePanelPage.getByTestId("rental-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("rental-days-error")).toHaveText(
      "Số ngày thuê không được vượt quá 30 ngày.",
    );
    await expect(sidePanelPage.getByTestId("rental-invoice-content")).toBeHidden();
  });

  test("TC-RENTAL-BB-05: EP - Số ngày thuê là số thập phân (2.5)", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("rental-vehicle-select").selectOption("manual_bike");
    await sidePanelPage.getByTestId("rental-days-input").fill("2.5");
    await sidePanelPage.getByTestId("rental-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("rental-days-error")).toHaveText(
      "Số ngày thuê phải là số nguyên.",
    );
    await expect(sidePanelPage.getByTestId("rental-invoice-content")).toBeHidden();
  });

  test("TC-RENTAL-BB-06: EP - Số ngày thuê chứa ký tự chữ (abc)", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("rental-vehicle-select").selectOption("manual_bike");
    await sidePanelPage.getByTestId("rental-days-input").fill("abc");
    await sidePanelPage.getByTestId("rental-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("rental-days-error")).toHaveText(
      "Số ngày thuê không hợp lệ.",
    );
    await expect(sidePanelPage.getByTestId("rental-invoice-content")).toBeHidden();
  });

  test("TC-RENTAL-BB-07: BVA - Thuê Xe số tại biên dưới (1 ngày)", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("rental-vehicle-select").selectOption("manual_bike");
    await expect(sidePanelPage.getByTestId("rental-unit-price")).toHaveText("120.000đ/ngày");

    await sidePanelPage.getByTestId("rental-days-input").fill("1");
    await sidePanelPage.getByTestId("rental-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("rental-invoice-content")).toBeVisible();
    await expect(sidePanelPage.getByTestId("rental-inv-vehicle-name")).toHaveText("Xe số");
    await expect(sidePanelPage.getByTestId("rental-inv-rental-fee")).toHaveText("120.000đ");
    await expect(sidePanelPage.getByTestId("rental-total-payment")).toHaveText("120.000đ");
  });

  test("TC-RENTAL-BB-08: BVA - Thuê Xe số tại biên trên (30 ngày)", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("rental-vehicle-select").selectOption("manual_bike");
    await sidePanelPage.getByTestId("rental-days-input").fill("30");
    await sidePanelPage.getByTestId("rental-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("rental-inv-days")).toHaveText("30 ngày");
    await expect(sidePanelPage.getByTestId("rental-inv-rental-fee")).toHaveText("3.600.000đ");
    await expect(sidePanelPage.getByTestId("rental-total-payment")).toHaveText("3.600.000đ");
  });

  test("TC-RENTAL-BB-09: Kiểm tra đơn giá và tiền thuê Xe tay ga 2 ngày [BUG-RENTAL-01]", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("rental-vehicle-select").selectOption("scooter");
    await sidePanelPage.getByTestId("rental-days-input").fill("2");
    await sidePanelPage.getByTestId("rental-calculate-btn").click();

    // Đặc tả UI: Xe tay ga 180.000đ/ngày -> 2 ngày = 360.000đ (FAIL có chủ đích)
    await expect(sidePanelPage.getByTestId("rental-unit-price")).toHaveText("180.000đ/ngày");
    await expect(sidePanelPage.getByTestId("rental-total-payment")).toHaveText("360.000đ");
  });

  test("TC-RENTAL-BB-10: Tính phí Ô tô 4 chỗ 3 ngày không chọn dịch vụ bổ sung", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("rental-vehicle-select").selectOption("car_4");
    await expect(sidePanelPage.getByTestId("rental-unit-price")).toHaveText("700.000đ/ngày");

    await sidePanelPage.getByTestId("rental-days-input").fill("3");
    await sidePanelPage.getByTestId("rental-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("rental-inv-vehicle-name")).toHaveText("Ô tô 4 chỗ");
    await expect(sidePanelPage.getByTestId("rental-inv-rental-fee")).toHaveText("2.100.000đ");
    await expect(sidePanelPage.getByTestId("rental-inv-total-extra-fee")).toHaveText("0đ");
    await expect(sidePanelPage.getByTestId("rental-total-payment")).toHaveText("2.100.000đ");
  });

  test("TC-RENTAL-BB-11: Kiểm tra phí Bảo hiểm xe cho Xe số 3 ngày [BUG-RENTAL-02]", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("rental-vehicle-select").selectOption("manual_bike");
    await sidePanelPage.getByTestId("rental-days-input").fill("3");
    await sidePanelPage.getByTestId("rental-service-insurance").check();
    await sidePanelPage.getByTestId("rental-calculate-btn").click();

    // Đặc tả UI: Bảo hiểm 50.000đ/ngày × 3 = 150.000đ -> Tổng = 510.000đ (FAIL có chủ đích)
    await expect(sidePanelPage.getByTestId("rental-inv-insurance-fee")).toHaveText("150.000đ");
    await expect(sidePanelPage.getByTestId("rental-total-payment")).toHaveText("510.000đ");
  });

  test("TC-RENTAL-BB-12: Dịch vụ Giao xe tận nơi (100.000đ cố định) cho Xe số 2 ngày", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("rental-vehicle-select").selectOption("manual_bike");
    await sidePanelPage.getByTestId("rental-days-input").fill("2");
    await sidePanelPage.getByTestId("rental-service-delivery").check();
    await sidePanelPage.getByTestId("rental-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("rental-inv-delivery-fee")).toHaveText("100.000đ");
    await expect(sidePanelPage.getByTestId("rental-inv-total-extra-fee")).toHaveText("100.000đ");
    await expect(sidePanelPage.getByTestId("rental-total-payment")).toHaveText("340.000đ");
  });

  test("TC-RENTAL-BB-13: Ràng buộc nghiệp vụ - Thuê tài xế chỉ bật cho Ô tô và tự bỏ chọn khi đổi sang Xe máy", async ({
    sidePanelPage,
  }) => {
    const driverToggle = sidePanelPage.getByTestId("rental-service-driver");

    await sidePanelPage.getByTestId("rental-vehicle-select").selectOption("manual_bike");
    await expect(driverToggle).toBeDisabled();

    await sidePanelPage.getByTestId("rental-vehicle-select").selectOption("car_4");
    await expect(driverToggle).toBeEnabled();
    await expect(driverToggle).not.toBeChecked();

    await driverToggle.check();
    await expect(driverToggle).toBeChecked();

    await sidePanelPage.getByTestId("rental-vehicle-select").selectOption("scooter");
    await expect(driverToggle).toBeDisabled();
    await expect(driverToggle).not.toBeChecked();
  });

  test("TC-RENTAL-BB-14: Dịch vụ Thuê tài xế (300.000đ/ngày) cho Ô tô 7 chỗ 2 ngày", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("rental-vehicle-select").selectOption("car_7");
    await sidePanelPage.getByTestId("rental-days-input").fill("2");
    await sidePanelPage.getByTestId("rental-service-driver").check();
    await sidePanelPage.getByTestId("rental-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("rental-inv-rental-fee")).toHaveText("2.000.000đ");
    await expect(sidePanelPage.getByTestId("rental-inv-driver-fee")).toHaveText("600.000đ");
    await expect(sidePanelPage.getByTestId("rental-total-payment")).toHaveText("2.600.000đ");
  });

  test("TC-RENTAL-BB-15: Kiểm tra mã giảm giá SALE10 giảm đúng 10% cho Ô tô 7 chỗ 1 ngày [BUG-RENTAL-03]", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("rental-vehicle-select").selectOption("car_7");
    await sidePanelPage.getByTestId("rental-days-input").fill("1");
    await sidePanelPage.getByTestId("rental-discount-input").fill("SALE10");
    await sidePanelPage.getByTestId("rental-apply-discount-btn").click();

    await expect(sidePanelPage.getByTestId("rental-discount-message")).toHaveText(
      "Áp dụng mã giảm giá thành công.",
    );

    await sidePanelPage.getByTestId("rental-calculate-btn").click();

    // Đặc tả: SALE10 giảm 10% của 1.000.000đ = 100.000đ -> Tổng = 900.000đ (FAIL có chủ đích)
    await expect(sidePanelPage.getByTestId("rental-inv-discount-amount")).toHaveText("100.000đ");
    await expect(sidePanelPage.getByTestId("rental-total-payment")).toHaveText("900.000đ");
  });

  test("TC-RENTAL-BB-16: Áp dụng mã giảm giá SALE20 (20%) cho Ô tô 4 chỗ 2 ngày", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("rental-vehicle-select").selectOption("car_4");
    await sidePanelPage.getByTestId("rental-days-input").fill("2");
    await sidePanelPage.getByTestId("rental-discount-input").fill("sale20");
    await sidePanelPage.getByTestId("rental-apply-discount-btn").click();
    await sidePanelPage.getByTestId("rental-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("rental-inv-discount-code")).toHaveText("SALE20");
    await expect(sidePanelPage.getByTestId("rental-inv-discount-amount")).toHaveText("280.000đ");
    await expect(sidePanelPage.getByTestId("rental-total-payment")).toHaveText("1.120.000đ");
  });

  test("TC-RENTAL-BB-17: Kiểm tra điều kiện đơn tối thiểu 500.000đ của mã FIXED100", async ({
    sidePanelPage,
  }) => {
    // 2 ngày xe số = 240.000đ (< 500.000đ) -> Chưa đủ điều kiện
    await sidePanelPage.getByTestId("rental-vehicle-select").selectOption("manual_bike");
    await sidePanelPage.getByTestId("rental-days-input").fill("2");
    await sidePanelPage.getByTestId("rental-discount-input").fill("FIXED100");
    await sidePanelPage.getByTestId("rental-apply-discount-btn").click();

    await expect(sidePanelPage.getByTestId("rental-discount-message")).toHaveText(
      "Đơn thuê xe chưa đủ điều kiện áp dụng mã giảm giá.",
    );

    // Đổi sang 5 ngày xe số = 600.000đ (>= 500.000đ) -> Hợp lệ
    await sidePanelPage.getByTestId("rental-days-input").fill("5");
    await expect(sidePanelPage.getByTestId("rental-discount-message")).toHaveText(
      "Áp dụng mã giảm giá thành công.",
    );

    await sidePanelPage.getByTestId("rental-calculate-btn").click();
    await expect(sidePanelPage.getByTestId("rental-inv-discount-amount")).toHaveText("100.000đ");
    await expect(sidePanelPage.getByTestId("rental-total-payment")).toHaveText("500.000đ");
  });

  test("TC-RENTAL-BB-18: Nhập mã giảm giá không tồn tại báo lỗi và không hiển thị hóa đơn", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("rental-vehicle-select").selectOption("car_4");
    await sidePanelPage.getByTestId("rental-days-input").fill("2");
    await sidePanelPage.getByTestId("rental-discount-input").fill("INVALID99");
    await sidePanelPage.getByTestId("rental-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("rental-discount-message")).toHaveText(
      "Mã giảm giá không hợp lệ.",
    );
    await expect(sidePanelPage.getByTestId("rental-invoice-content")).toBeHidden();
  });

  test("TC-RENTAL-BB-19: Tổ hợp đầy đủ Xe tay ga 5 ngày + Bảo hiểm + Giao xe + SALE10 [BUG-RENTAL-01/02/03]", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("rental-vehicle-select").selectOption("scooter");
    await sidePanelPage.getByTestId("rental-days-input").fill("5");
    await sidePanelPage.getByTestId("rental-service-insurance").check();
    await sidePanelPage.getByTestId("rental-service-delivery").check();
    await sidePanelPage.getByTestId("rental-discount-input").fill("SALE10");
    await sidePanelPage.getByTestId("rental-apply-discount-btn").click();
    await sidePanelPage.getByTestId("rental-calculate-btn").click();

    // Đặc tả: 900.000 + 250.000 + 100.000 - 90.000 = 1.160.000đ (FAIL có chủ đích)
    await expect(sidePanelPage.getByTestId("rental-inv-rental-fee")).toHaveText("900.000đ");
    await expect(sidePanelPage.getByTestId("rental-inv-insurance-fee")).toHaveText("250.000đ");
    await expect(sidePanelPage.getByTestId("rental-inv-discount-amount")).toHaveText("90.000đ");
    await expect(sidePanelPage.getByTestId("rental-total-payment")).toHaveText("1.160.000đ");
  });

  test("TC-RENTAL-BB-20: Ẩn hóa đơn khi thay đổi dữ liệu và nút ĐẶT LẠI khôi phục form", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("rental-vehicle-select").selectOption("car_4");
    await sidePanelPage.getByTestId("rental-days-input").fill("2");
    await sidePanelPage.getByTestId("rental-service-delivery").check();
    await sidePanelPage.getByTestId("rental-calculate-btn").click();
    await expect(sidePanelPage.getByTestId("rental-invoice-content")).toBeVisible();

    // Thay đổi dữ liệu -> hóa đơn tự ẩn
    await sidePanelPage.getByTestId("rental-days-input").fill("3");
    await expect(sidePanelPage.getByTestId("rental-invoice-content")).toBeHidden();
    await expect(sidePanelPage.getByTestId("rental-invoice-empty")).toBeVisible();

    // Nhấn ĐẶT LẠI -> xóa trắng toàn bộ form
    await sidePanelPage.getByTestId("rental-reset-btn").click();
    await expect(sidePanelPage.getByTestId("rental-vehicle-select")).toHaveValue("");
    await expect(sidePanelPage.getByTestId("rental-days-input")).toHaveValue("");
    await expect(sidePanelPage.getByTestId("rental-unit-price")).toHaveText("0đ/ngày");
    await expect(sidePanelPage.getByTestId("rental-service-delivery")).not.toBeChecked();
    await expect(sidePanelPage.getByTestId("rental-service-driver")).toBeDisabled();
  });
});