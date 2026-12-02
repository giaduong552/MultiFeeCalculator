const { test, expect } = require("./extension.fixture");

test.describe("Black-box Testing - Module Tính phí vận chuyển (shipping)", () => {
  test.beforeEach(async ({ sidePanelPage }) => {
    await sidePanelPage.getByTestId("tool-selector").selectOption("shipping");
    await expect(sidePanelPage.getByTestId("module-shipping")).toBeVisible();
  });

  test.afterEach(async ({ sidePanelPage }, testInfo) => {
    if (sidePanelPage && !sidePanelPage.isClosed()) {
      const match = testInfo.title.match(/^(TC-[A-Z]+-BB-\d+)/);
      const fileName = match ? `${match[1]}.png` : "ui-evidence.png";
      const screenshotPath = testInfo.outputPath(fileName);
      await sidePanelPage.screenshot({ path: screenshotPath, fullPage: true });
      await testInfo.attach("ui-evidence", {
        path: screenshotPath,
        contentType: "image/png",
      });
    }
  });

  test("TC-SHIPPING-BB-01: Kiểm tra trạng thái giao diện mặc định khi mở module Vận chuyển", async ({
    sidePanelPage,
  }) => {
    await expect(sidePanelPage.getByTestId("shipping-service-select")).toHaveValue("");
    await expect(sidePanelPage.getByTestId("shipping-base-price")).toHaveText("0đ");
    await expect(sidePanelPage.getByTestId("shipping-zone-select")).toHaveValue("");
    await expect(sidePanelPage.getByTestId("shipping-weight-input")).toHaveValue("");
    await expect(sidePanelPage.getByTestId("shipping-distance-input")).toHaveValue("");
    await expect(sidePanelPage.getByTestId("shipping-service-door")).not.toBeChecked();
    await expect(sidePanelPage.getByTestId("shipping-service-cod")).not.toBeChecked();
    await expect(sidePanelPage.getByTestId("shipping-service-insurance")).not.toBeChecked();
    await expect(sidePanelPage.getByTestId("shipping-invoice-empty")).toBeVisible();
    await expect(sidePanelPage.getByTestId("shipping-invoice-content")).toBeHidden();
  });

  test("TC-SHIPPING-BB-02: Validation - Bỏ trống đồng thời loại dịch vụ, khu vực và khối lượng", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("shipping-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("shipping-service-error")).toHaveText(
      "Vui lòng chọn loại dịch vụ vận chuyển.",
    );
    await expect(sidePanelPage.getByTestId("shipping-zone-error")).toHaveText(
      "Vui lòng chọn khu vực gửi hàng.",
    );
    await expect(sidePanelPage.getByTestId("shipping-weight-error")).toHaveText(
      "Vui lòng nhập khối lượng hàng hóa.",
    );
    await expect(sidePanelPage.getByTestId("shipping-distance-error")).toHaveText("");
    await expect(sidePanelPage.getByTestId("shipping-invoice-content")).toBeHidden();
  });

  test("TC-SHIPPING-BB-03: BVA - Khối lượng = 0 kg (ngoài biên dưới < 0.1 kg)", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("shipping-service-select").selectOption("standard");
    await sidePanelPage.getByTestId("shipping-zone-select").selectOption("inner_city");
    await sidePanelPage.getByTestId("shipping-weight-input").fill("0");
    await sidePanelPage.getByTestId("shipping-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("shipping-weight-error")).toHaveText(
      "Khối lượng hàng hóa phải lớn hơn hoặc bằng 0.1 kg.",
    );
    await expect(sidePanelPage.getByTestId("shipping-invoice-content")).toBeHidden();
  });

  test("TC-SHIPPING-BB-04: BVA - Khối lượng = 100.1 kg (ngoài biên trên > 100 kg)", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("shipping-service-select").selectOption("standard");
    await sidePanelPage.getByTestId("shipping-zone-select").selectOption("inner_city");
    await sidePanelPage.getByTestId("shipping-weight-input").fill("100.1");
    await sidePanelPage.getByTestId("shipping-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("shipping-weight-error")).toHaveText(
      "Khối lượng hàng hóa không được vượt quá 100 kg.",
    );
    await expect(sidePanelPage.getByTestId("shipping-invoice-content")).toBeHidden();
  });

  test("TC-SHIPPING-BB-05: EP - Khối lượng sai định dạng (dấu phẩy thập phân 2,5 hoặc chữ abc)", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("shipping-service-select").selectOption("standard");
    await sidePanelPage.getByTestId("shipping-zone-select").selectOption("inner_city");
    await sidePanelPage.getByTestId("shipping-weight-input").fill("2,5");
    await sidePanelPage.getByTestId("shipping-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("shipping-weight-error")).toHaveText(
      "Khối lượng hàng hóa không hợp lệ.",
    );

    await sidePanelPage.getByTestId("shipping-weight-input").fill("abc");
    await expect(sidePanelPage.getByTestId("shipping-weight-error")).toHaveText(
      "Khối lượng hàng hóa không hợp lệ.",
    );
    await expect(sidePanelPage.getByTestId("shipping-invoice-content")).toBeHidden();
  });

  test("TC-SHIPPING-BB-06: BVA - Khoảng cách âm (-1 km) và vượt biên trên (2000.5 km)", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("shipping-service-select").selectOption("standard");
    await sidePanelPage.getByTestId("shipping-zone-select").selectOption("inner_city");
    await sidePanelPage.getByTestId("shipping-weight-input").fill("1");
    await sidePanelPage.getByTestId("shipping-distance-input").fill("-1");
    await sidePanelPage.getByTestId("shipping-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("shipping-distance-error")).toHaveText(
      "Khoảng cách vận chuyển phải lớn hơn hoặc bằng 0 km.",
    );

    await sidePanelPage.getByTestId("shipping-distance-input").fill("2000.5");
    await sidePanelPage.getByTestId("shipping-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("shipping-distance-error")).toHaveText(
      "Khoảng cách vận chuyển không được vượt quá 2000 km.",
    );
    await expect(sidePanelPage.getByTestId("shipping-invoice-content")).toBeHidden();
  });

  test("TC-SHIPPING-BB-07: EP - Khoảng cách chứa ký tự chữ không hợp lệ (15km)", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("shipping-service-select").selectOption("standard");
    await sidePanelPage.getByTestId("shipping-zone-select").selectOption("inner_city");
    await sidePanelPage.getByTestId("shipping-weight-input").fill("1.5");
    await sidePanelPage.getByTestId("shipping-distance-input").fill("15km");
    await sidePanelPage.getByTestId("shipping-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("shipping-distance-error")).toHaveText(
      "Khoảng cách vận chuyển không hợp lệ.",
    );
    await expect(sidePanelPage.getByTestId("shipping-invoice-content")).toBeHidden();
  });

  test("TC-SHIPPING-BB-08: BVA - Khối lượng tại biên dưới hợp lệ (0.1 kg) và bỏ trống khoảng cách", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("shipping-service-select").selectOption("standard");
    await expect(sidePanelPage.getByTestId("shipping-base-price")).toHaveText("20.000đ");

    await sidePanelPage.getByTestId("shipping-zone-select").selectOption("inner_city");
    await sidePanelPage.getByTestId("shipping-weight-input").fill("0.1");
    await sidePanelPage.getByTestId("shipping-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("shipping-invoice-content")).toBeVisible();
    await expect(sidePanelPage.getByTestId("shipping-inv-service-name")).toHaveText("Tiêu chuẩn");
    await expect(sidePanelPage.getByTestId("shipping-inv-zone-name")).toHaveText("Nội thành");
    await expect(sidePanelPage.getByTestId("shipping-inv-weight")).toHaveText("0.1 kg");
    await expect(sidePanelPage.getByTestId("shipping-inv-distance")).toHaveText("Không nhập (0 km)");
    await expect(sidePanelPage.getByTestId("shipping-inv-weight-fee")).toHaveText("0đ");
    await expect(sidePanelPage.getByTestId("shipping-inv-distance-fee")).toHaveText("0đ");
    await expect(sidePanelPage.getByTestId("shipping-total-payment")).toHaveText("20.000đ");
  });

  test("TC-SHIPPING-BB-09: BVA - Khối lượng đúng ngưỡng miễn phụ phí (2 kg) và khoảng cách tại biên 0 km", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("shipping-service-select").selectOption("standard");
    await sidePanelPage.getByTestId("shipping-zone-select").selectOption("inner_city");
    await sidePanelPage.getByTestId("shipping-weight-input").fill("2");
    await sidePanelPage.getByTestId("shipping-distance-input").fill("0");
    await sidePanelPage.getByTestId("shipping-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("shipping-inv-weight")).toHaveText("2 kg");
    await expect(sidePanelPage.getByTestId("shipping-inv-distance")).toHaveText("0 km");
    await expect(sidePanelPage.getByTestId("shipping-inv-weight-fee")).toHaveText("0đ");
    await expect(sidePanelPage.getByTestId("shipping-inv-distance-fee")).toHaveText("0đ");
    await expect(sidePanelPage.getByTestId("shipping-total-payment")).toHaveText("20.000đ");
  });

  test("TC-SHIPPING-BB-10: BVA - Khối lượng vừa vượt ngưỡng (2.1 kg -> làm tròn 1 kg × 5.000đ) [BUG-SHIPPING-01]", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("shipping-service-select").selectOption("standard");
    await sidePanelPage.getByTestId("shipping-zone-select").selectOption("inner_city");
    await sidePanelPage.getByTestId("shipping-weight-input").fill("2.1");
    await sidePanelPage.getByTestId("shipping-calculate-btn").click();

    // Đặc tả nghiệp vụ: vượt 0.1 kg -> làm tròn lên 1 kg × 5.000đ = 5.000đ -> Tổng = 25.000đ
    await expect(sidePanelPage.getByTestId("shipping-inv-weight-fee")).toHaveText("5.000đ");
    await expect(sidePanelPage.getByTestId("shipping-total-payment")).toHaveText("25.000đ");
  });

  test("TC-SHIPPING-BB-11: BVA - Khối lượng tại biên trên hợp lệ (100 kg -> vượt 98 kg × 5.000đ) [BUG-SHIPPING-01]", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("shipping-service-select").selectOption("standard");
    await sidePanelPage.getByTestId("shipping-zone-select").selectOption("inner_city");
    await sidePanelPage.getByTestId("shipping-weight-input").fill("100");
    await sidePanelPage.getByTestId("shipping-calculate-btn").click();

    // Đặc tả nghiệp vụ: vượt 98 kg × 5.000đ = 490.000đ -> Tổng = 510.000đ
    await expect(sidePanelPage.getByTestId("shipping-inv-weight-fee")).toHaveText("490.000đ");
    await expect(sidePanelPage.getByTestId("shipping-total-payment")).toHaveText("510.000đ");
  });

  test("TC-SHIPPING-BB-12: BVA - Khoảng cách đúng ngưỡng miễn phí (10 km) với dịch vụ Nhanh và khu vực Ngoại thành", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("shipping-service-select").selectOption("fast");
    await expect(sidePanelPage.getByTestId("shipping-base-price")).toHaveText("35.000đ");

    await sidePanelPage.getByTestId("shipping-zone-select").selectOption("suburban");
    await sidePanelPage.getByTestId("shipping-weight-input").fill("1.8");
    await sidePanelPage.getByTestId("shipping-distance-input").fill("10");
    await sidePanelPage.getByTestId("shipping-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("shipping-inv-service-name")).toHaveText("Nhanh");
    await expect(sidePanelPage.getByTestId("shipping-inv-zone-name")).toHaveText("Ngoại thành");
    await expect(sidePanelPage.getByTestId("shipping-inv-zone-fee")).toHaveText("15.000đ");
    await expect(sidePanelPage.getByTestId("shipping-inv-distance-fee")).toHaveText("0đ");
    await expect(sidePanelPage.getByTestId("shipping-total-payment")).toHaveText("50.000đ");
  });

  test("TC-SHIPPING-BB-13: BVA - Khoảng cách vừa vượt ngưỡng (10.2 km -> làm tròn 1 km × 2.000đ) với Hỏa tốc & Liên tỉnh", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("shipping-service-select").selectOption("express");
    await expect(sidePanelPage.getByTestId("shipping-base-price")).toHaveText("50.000đ");

    await sidePanelPage.getByTestId("shipping-zone-select").selectOption("inter_province");
    await sidePanelPage.getByTestId("shipping-weight-input").fill("2");
    await sidePanelPage.getByTestId("shipping-distance-input").fill("10.2");
    await sidePanelPage.getByTestId("shipping-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("shipping-inv-service-name")).toHaveText("Hỏa tốc");
    await expect(sidePanelPage.getByTestId("shipping-inv-zone-name")).toHaveText("Liên tỉnh");
    await expect(sidePanelPage.getByTestId("shipping-inv-base-fee")).toHaveText("50.000đ");
    await expect(sidePanelPage.getByTestId("shipping-inv-zone-fee")).toHaveText("30.000đ");
    await expect(sidePanelPage.getByTestId("shipping-inv-distance-fee")).toHaveText("2.000đ");
    await expect(sidePanelPage.getByTestId("shipping-total-payment")).toHaveText("82.000đ");
  });

  test("TC-SHIPPING-BB-14: BVA - Khoảng cách tại biên trên hợp lệ (2000 km -> vượt 1990 km × 2.000đ = 3.980.000đ)", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("shipping-service-select").selectOption("standard");
    await sidePanelPage.getByTestId("shipping-zone-select").selectOption("inner_city");
    await sidePanelPage.getByTestId("shipping-weight-input").fill("1.5");
    await sidePanelPage.getByTestId("shipping-distance-input").fill("2000");
    await sidePanelPage.getByTestId("shipping-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("shipping-inv-distance")).toHaveText("2000 km");
    await expect(sidePanelPage.getByTestId("shipping-inv-distance-fee")).toHaveText("3.980.000đ");
    await expect(sidePanelPage.getByTestId("shipping-total-payment")).toHaveText("4.000.000đ");
  });

  test("TC-SHIPPING-BB-15: Dịch vụ bổ sung Giao hàng tận nơi (+15.000đ/đơn) cho đơn Tiêu chuẩn Nội thành", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("shipping-service-select").selectOption("standard");
    await sidePanelPage.getByTestId("shipping-zone-select").selectOption("inner_city");
    await sidePanelPage.getByTestId("shipping-weight-input").fill("1");
    await sidePanelPage.getByTestId("shipping-service-door").check();
    await sidePanelPage.getByTestId("shipping-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("shipping-inv-door-fee")).toHaveText("15.000đ");
    await expect(sidePanelPage.getByTestId("shipping-total-payment")).toHaveText("35.000đ");
  });

  test("TC-SHIPPING-BB-16: Kiểm tra phí dịch vụ Thu hộ COD đúng 15.000đ/đơn [BUG-SHIPPING-02]", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("shipping-service-select").selectOption("standard");
    await sidePanelPage.getByTestId("shipping-zone-select").selectOption("inner_city");
    await sidePanelPage.getByTestId("shipping-weight-input").fill("1");
    await sidePanelPage.getByTestId("shipping-service-cod").check();
    await sidePanelPage.getByTestId("shipping-calculate-btn").click();

    // Đặc tả nghiệp vụ: COD = 15.000đ/đơn -> Tổng = 35.000đ
    await expect(sidePanelPage.getByTestId("shipping-inv-cod-fee")).toHaveText("15.000đ");
    await expect(sidePanelPage.getByTestId("shipping-total-payment")).toHaveText("35.000đ");
  });

  test("TC-SHIPPING-BB-17: Dịch vụ Bảo hiểm hàng hóa (+25.000đ) kết hợp Giao tận nơi (+15.000đ) cho đơn Nhanh Ngoại thành", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("shipping-service-select").selectOption("fast");
    await sidePanelPage.getByTestId("shipping-zone-select").selectOption("suburban");
    await sidePanelPage.getByTestId("shipping-weight-input").fill("2");
    await sidePanelPage.getByTestId("shipping-distance-input").fill("10");
    await sidePanelPage.getByTestId("shipping-service-door").check();
    await sidePanelPage.getByTestId("shipping-service-insurance").check();
    await sidePanelPage.getByTestId("shipping-calculate-btn").click();

    // 35.000 + 15.000 + 15.000 + 25.000 = 90.000đ
    await expect(sidePanelPage.getByTestId("shipping-inv-door-fee")).toHaveText("15.000đ");
    await expect(sidePanelPage.getByTestId("shipping-inv-insurance-fee")).toHaveText("25.000đ");
    await expect(sidePanelPage.getByTestId("shipping-total-payment")).toHaveText("90.000đ");
  });

  test("TC-SHIPPING-BB-18: Decision Table - Tổ hợp Hỏa tốc + Liên tỉnh + 2 kg + 15.5 km + Giao tận nơi + Bảo hiểm", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("shipping-service-select").selectOption("express");
    await sidePanelPage.getByTestId("shipping-zone-select").selectOption("inter_province");
    await sidePanelPage.getByTestId("shipping-weight-input").fill("2");
    await sidePanelPage.getByTestId("shipping-distance-input").fill("15.5");
    await sidePanelPage.getByTestId("shipping-service-door").check();
    await sidePanelPage.getByTestId("shipping-service-insurance").check();
    await sidePanelPage.getByTestId("shipping-calculate-btn").click();

    // 50.000 + 30.000 + 0 + (6 km × 2.000 = 12.000) + 15.000 + 25.000 = 132.000đ
    await expect(sidePanelPage.getByTestId("shipping-inv-distance-fee")).toHaveText("12.000đ");
    await expect(sidePanelPage.getByTestId("shipping-total-payment")).toHaveText("132.000đ");
  });

  test("TC-SHIPPING-BB-19: Decision Table - Tổ hợp đầy đủ Hỏa tốc + Liên tỉnh + 4.2 kg + 12.5 km + Cả 3 dịch vụ [BUG-SHIPPING-01 & BUG-SHIPPING-02]", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("shipping-service-select").selectOption("express");
    await sidePanelPage.getByTestId("shipping-zone-select").selectOption("inter_province");
    await sidePanelPage.getByTestId("shipping-weight-input").fill("4.2");
    await sidePanelPage.getByTestId("shipping-distance-input").fill("12.5");
    await sidePanelPage.getByTestId("shipping-service-door").check();
    await sidePanelPage.getByTestId("shipping-service-cod").check();
    await sidePanelPage.getByTestId("shipping-service-insurance").check();
    await sidePanelPage.getByTestId("shipping-calculate-btn").click();

    // Đặc tả: 50.000 + (3 kg × 5.000 = 15.000) + 30.000 + (3 km × 2.000 = 6.000) + 15.000 + 15.000 + 25.000 = 156.000đ
    await expect(sidePanelPage.getByTestId("shipping-inv-weight-fee")).toHaveText("15.000đ");
    await expect(sidePanelPage.getByTestId("shipping-inv-cod-fee")).toHaveText("15.000đ");
    await expect(sidePanelPage.getByTestId("shipping-total-payment")).toHaveText("156.000đ");
  });

  test("TC-SHIPPING-BB-20: UI State & Reset - Ẩn hóa đơn khi bật toggle và đặt lại bằng nút ĐẶT LẠI / Header Reset", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("shipping-service-select").selectOption("fast");
    await sidePanelPage.getByTestId("shipping-zone-select").selectOption("suburban");
    await sidePanelPage.getByTestId("shipping-weight-input").fill("1.5");
    await sidePanelPage.getByTestId("shipping-distance-input").fill("8");
    await sidePanelPage.getByTestId("shipping-calculate-btn").click();
    await expect(sidePanelPage.getByTestId("shipping-invoice-content")).toBeVisible();

    // Bật toggle dịch vụ -> hóa đơn tự ẩn
    await sidePanelPage.getByTestId("shipping-service-door").check();
    await expect(sidePanelPage.getByTestId("shipping-invoice-content")).toBeHidden();
    await expect(sidePanelPage.getByTestId("shipping-invoice-empty")).toBeVisible();

    // Nhấn nút ĐẶT LẠI của module
    await sidePanelPage.getByTestId("shipping-reset-btn").click();
    await expect(sidePanelPage.getByTestId("shipping-service-select")).toHaveValue("");
    await expect(sidePanelPage.getByTestId("shipping-base-price")).toHaveText("0đ");
    await expect(sidePanelPage.getByTestId("shipping-zone-select")).toHaveValue("");
    await expect(sidePanelPage.getByTestId("shipping-weight-input")).toHaveValue("");
    await expect(sidePanelPage.getByTestId("shipping-distance-input")).toHaveValue("");
    await expect(sidePanelPage.getByTestId("shipping-service-door")).not.toBeChecked();

    // Kiểm tra thêm nút Reset trên Header
    await sidePanelPage.getByTestId("shipping-service-select").selectOption("express");
    await sidePanelPage.getByTestId("header-reset-btn").click();
    await expect(sidePanelPage.getByTestId("shipping-service-select")).toHaveValue("");
    await expect(sidePanelPage.getByTestId("shipping-base-price")).toHaveText("0đ");
  });
});
