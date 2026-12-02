const { test, expect } = require("./extension.fixture");

test.describe("Black-box Testing - Module Tính tiền vé xem phim (cinema)", () => {
  test.beforeEach(async ({ sidePanelPage }) => {
    await sidePanelPage.getByTestId("tool-selector").selectOption("cinema");
    await expect(sidePanelPage.getByTestId("module-cinema")).toBeVisible();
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

  test("TC-CINEMA-BB-01: Kiểm tra trạng thái giao diện mặc định khi mở module Vé xem phim", async ({
    sidePanelPage,
  }) => {
    await expect(sidePanelPage.getByTestId("cinema-seat-select")).toHaveValue("");
    await expect(sidePanelPage.getByTestId("cinema-unit-price")).toHaveText("0đ/vé");
    await expect(sidePanelPage.getByTestId("cinema-quantity-input")).toHaveValue("1");
    await expect(sidePanelPage.getByTestId("cinema-service-imax")).not.toBeChecked();
    await expect(sidePanelPage.getByTestId("cinema-service-combo")).not.toBeChecked();
    await expect(sidePanelPage.getByTestId("cinema-service-student")).not.toBeChecked();
    await expect(sidePanelPage.getByTestId("cinema-service-student")).toBeEnabled();
    await expect(sidePanelPage.getByTestId("cinema-discount-input")).toHaveValue("");
    await expect(sidePanelPage.getByTestId("cinema-discount-message")).toBeHidden();
    await expect(sidePanelPage.getByTestId("cinema-invoice-empty")).toBeVisible();
    await expect(sidePanelPage.getByTestId("cinema-invoice-content")).toBeHidden();
  });

  test("TC-CINEMA-BB-02: Validation - Không chọn loại ghế và xóa trống số lượng vé", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("cinema-quantity-input").fill("");
    await sidePanelPage.getByTestId("cinema-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("cinema-seat-error")).toHaveText(
      "Vui lòng chọn loại ghế.",
    );
    await expect(sidePanelPage.getByTestId("cinema-quantity-error")).toHaveText(
      "Vui lòng nhập số lượng vé.",
    );
    await expect(sidePanelPage.getByTestId("cinema-invoice-content")).toBeHidden();
  });

  test("TC-CINEMA-BB-03: BVA - Số lượng vé = 0 (ngoài biên dưới)", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("cinema-seat-select").selectOption("seat_standard");
    await sidePanelPage.getByTestId("cinema-quantity-input").fill("0");
    await sidePanelPage.getByTestId("cinema-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("cinema-quantity-error")).toHaveText(
      "Số lượng vé phải lớn hơn hoặc bằng 1.",
    );
    await expect(sidePanelPage.getByTestId("cinema-invoice-content")).toBeHidden();
  });

  test("TC-CINEMA-BB-04: BVA - Số lượng vé = 11 (ngoài biên trên)", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("cinema-seat-select").selectOption("seat_standard");
    await sidePanelPage.getByTestId("cinema-quantity-input").fill("11");
    await sidePanelPage.getByTestId("cinema-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("cinema-quantity-error")).toHaveText(
      "Số lượng vé không được vượt quá 10 vé.",
    );
    await expect(sidePanelPage.getByTestId("cinema-invoice-content")).toBeHidden();
  });

  test("TC-CINEMA-BB-05: EP - Số lượng vé là số nguyên âm (-2)", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("cinema-seat-select").selectOption("seat_standard");
    await sidePanelPage.getByTestId("cinema-quantity-input").fill("-2");
    await sidePanelPage.getByTestId("cinema-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("cinema-quantity-error")).toHaveText(
      "Số lượng vé phải lớn hơn hoặc bằng 1.",
    );
    await expect(sidePanelPage.getByTestId("cinema-invoice-content")).toBeHidden();
  });

  test("TC-CINEMA-BB-06: EP - Số lượng vé là số thập phân (2.5)", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("cinema-seat-select").selectOption("seat_standard");
    await sidePanelPage.getByTestId("cinema-quantity-input").fill("2.5");
    await sidePanelPage.getByTestId("cinema-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("cinema-quantity-error")).toHaveText(
      "Số lượng vé phải là số nguyên.",
    );
    await expect(sidePanelPage.getByTestId("cinema-invoice-content")).toBeHidden();
  });

  test("TC-CINEMA-BB-07: EP - Số lượng vé chứa ký tự chữ (abc)", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("cinema-seat-select").selectOption("seat_standard");
    await sidePanelPage.getByTestId("cinema-quantity-input").fill("abc");
    await sidePanelPage.getByTestId("cinema-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("cinema-quantity-error")).toHaveText(
      "Số lượng vé không hợp lệ.",
    );
    await expect(sidePanelPage.getByTestId("cinema-invoice-content")).toBeHidden();
  });

  test("TC-CINEMA-BB-08: BVA - Đặt Ghế tiêu chuẩn tại biên dưới hợp lệ (1 vé)", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("cinema-seat-select").selectOption("seat_standard");
    await expect(sidePanelPage.getByTestId("cinema-unit-price")).toHaveText("80.000đ/vé");

    await sidePanelPage.getByTestId("cinema-quantity-input").fill("1");
    await sidePanelPage.getByTestId("cinema-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("cinema-invoice-content")).toBeVisible();
    await expect(sidePanelPage.getByTestId("cinema-inv-seat-name")).toHaveText("Ghế tiêu chuẩn");
    await expect(sidePanelPage.getByTestId("cinema-inv-unit-price")).toHaveText("80.000đ");
    await expect(sidePanelPage.getByTestId("cinema-inv-quantity")).toHaveText("1 vé");
    await expect(sidePanelPage.getByTestId("cinema-inv-base-total")).toHaveText("80.000đ");
    await expect(sidePanelPage.getByTestId("cinema-inv-discount-code")).toHaveText("Không áp dụng");
    await expect(sidePanelPage.getByTestId("cinema-total-payment")).toHaveText("80.000đ");
  });

  test("TC-CINEMA-BB-09: BVA - Đặt Ghế tiêu chuẩn tại biên trên hợp lệ (10 vé)", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("cinema-seat-select").selectOption("seat_standard");
    await sidePanelPage.getByTestId("cinema-quantity-input").fill("10");
    await sidePanelPage.getByTestId("cinema-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("cinema-invoice-content")).toBeVisible();
    await expect(sidePanelPage.getByTestId("cinema-inv-quantity")).toHaveText("10 vé");
    await expect(sidePanelPage.getByTestId("cinema-inv-base-total")).toHaveText("800.000đ");
    await expect(sidePanelPage.getByTestId("cinema-total-payment")).toHaveText("800.000đ");
  });

  test("TC-CINEMA-BB-10: Kiểm tra đơn giá và tiền vé Ghế VIP cho 2 vé [BUG-CINEMA-01]", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("cinema-seat-select").selectOption("seat_vip");
    await sidePanelPage.getByTestId("cinema-quantity-input").fill("2");
    await sidePanelPage.getByTestId("cinema-calculate-btn").click();

    // Đặc tả nghiệp vụ: Ghế VIP 100.000đ/vé -> 2 vé = 200.000đ
    await expect(sidePanelPage.getByTestId("cinema-unit-price")).toHaveText("100.000đ/vé");
    await expect(sidePanelPage.getByTestId("cinema-inv-unit-price")).toHaveText("100.000đ");
    await expect(sidePanelPage.getByTestId("cinema-inv-base-total")).toHaveText("200.000đ");
    await expect(sidePanelPage.getByTestId("cinema-total-payment")).toHaveText("200.000đ");
  });

  test("TC-CINEMA-BB-11: Ràng buộc nghiệp vụ - Ghế Sweetbox tự vô hiệu hóa Ưu đãi HSSV U22 và tính đúng 180.000đ/vé", async ({
    sidePanelPage,
  }) => {
    const studentToggle = sidePanelPage.getByTestId("cinema-service-student");

    await sidePanelPage.getByTestId("cinema-seat-select").selectOption("seat_standard");
    await studentToggle.check();
    await expect(studentToggle).toBeChecked();

    // Chuyển sang Sweetbox -> tự bỏ chọn và vô hiệu hóa HSSV U22
    await sidePanelPage.getByTestId("cinema-seat-select").selectOption("seat_sweetbox");
    await expect(sidePanelPage.getByTestId("cinema-unit-price")).toHaveText("180.000đ/vé");
    await expect(studentToggle).toBeDisabled();
    await expect(studentToggle).not.toBeChecked();

    await sidePanelPage.getByTestId("cinema-quantity-input").fill("2");
    await sidePanelPage.getByTestId("cinema-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("cinema-inv-seat-name")).toHaveText("Ghế Sweetbox");
    await expect(sidePanelPage.getByTestId("cinema-inv-discount-student")).toHaveText("0đ");
    await expect(sidePanelPage.getByTestId("cinema-total-payment")).toHaveText("360.000đ");
  });

  test("TC-CINEMA-BB-12: Kiểm tra phụ thu Suất chiếu 3D / IMAX (40.000đ/vé) cho 2 vé Ghế tiêu chuẩn [BUG-CINEMA-02]", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("cinema-seat-select").selectOption("seat_standard");
    await sidePanelPage.getByTestId("cinema-quantity-input").fill("2");
    await sidePanelPage.getByTestId("cinema-service-imax").check();
    await sidePanelPage.getByTestId("cinema-calculate-btn").click();

    // Đặc tả nghiệp vụ: Vé gốc 160.000đ + IMAX (40.000đ × 2 = 80.000đ) = 240.000đ
    await expect(sidePanelPage.getByTestId("cinema-inv-fee-imax")).toHaveText("80.000đ");
    await expect(sidePanelPage.getByTestId("cinema-total-payment")).toHaveText("240.000đ");
  });

  test("TC-CINEMA-BB-13: Dịch vụ Combo Bắp Nước Family (70.000đ cố định/lần đặt) cho 3 vé Ghế tiêu chuẩn", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("cinema-seat-select").selectOption("seat_standard");
    await sidePanelPage.getByTestId("cinema-quantity-input").fill("3");
    await sidePanelPage.getByTestId("cinema-service-combo").check();
    await sidePanelPage.getByTestId("cinema-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("cinema-inv-base-total")).toHaveText("240.000đ");
    await expect(sidePanelPage.getByTestId("cinema-inv-fee-combo")).toHaveText("70.000đ");
    await expect(sidePanelPage.getByTestId("cinema-total-payment")).toHaveText("310.000đ");
  });

  test("TC-CINEMA-BB-14: Ưu đãi HSSV U22 giảm 20% tiền vé gốc (không giảm phí Combo) cho 2 vé Ghế tiêu chuẩn", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("cinema-seat-select").selectOption("seat_standard");
    await sidePanelPage.getByTestId("cinema-quantity-input").fill("2");
    await sidePanelPage.getByTestId("cinema-service-combo").check();
    await sidePanelPage.getByTestId("cinema-service-student").check();
    await sidePanelPage.getByTestId("cinema-calculate-btn").click();

    // Tiền vé gốc: 160.000đ, HSSV giảm 20% = -32.000đ, Combo = 70.000đ -> Tổng = 198.000đ
    await expect(sidePanelPage.getByTestId("cinema-inv-base-total")).toHaveText("160.000đ");
    await expect(sidePanelPage.getByTestId("cinema-inv-discount-student")).toHaveText("-32.000đ");
    await expect(sidePanelPage.getByTestId("cinema-inv-fee-combo")).toHaveText("70.000đ");
    await expect(sidePanelPage.getByTestId("cinema-total-payment")).toHaveText("198.000đ");
  });

  test("TC-CINEMA-BB-15: Kiểm tra mã giảm giá CINE10 giảm đúng 10% cho 5 vé Ghế tiêu chuẩn [BUG-CINEMA-03]", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("cinema-seat-select").selectOption("seat_standard");
    await sidePanelPage.getByTestId("cinema-quantity-input").fill("5");
    await sidePanelPage.getByTestId("cinema-discount-input").fill("CINE10");
    await sidePanelPage.getByTestId("cinema-apply-discount-btn").click();

    await expect(sidePanelPage.getByTestId("cinema-discount-message")).toHaveText(
      "Áp dụng mã giảm giá thành công.",
    );

    await sidePanelPage.getByTestId("cinema-calculate-btn").click();

    // Đặc tả nghiệp vụ: 10% của 400.000đ = 40.000đ -> Tổng = 360.000đ
    await expect(sidePanelPage.getByTestId("cinema-inv-discount-code")).toHaveText("CINE10");
    await expect(sidePanelPage.getByTestId("cinema-inv-discount-amount")).toHaveText("-40.000đ");
    await expect(sidePanelPage.getByTestId("cinema-total-payment")).toHaveText("360.000đ");
  });

  test("TC-CINEMA-BB-16: Áp dụng mã CINE20 (chữ thường, chạm trần giảm tối đa 200.000đ) cho 6 vé Ghế Sweetbox", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("cinema-seat-select").selectOption("seat_sweetbox");
    await sidePanelPage.getByTestId("cinema-quantity-input").fill("6");
    await sidePanelPage.getByTestId("cinema-discount-input").fill("cine20");
    await sidePanelPage.getByTestId("cinema-apply-discount-btn").click();
    await sidePanelPage.getByTestId("cinema-calculate-btn").click();

    // 6 × 180.000đ = 1.080.000đ; 20% = 216.000đ -> giới hạn trần 200.000đ -> Tổng = 880.000đ
    await expect(sidePanelPage.getByTestId("cinema-inv-discount-code")).toHaveText("CINE20");
    await expect(sidePanelPage.getByTestId("cinema-inv-discount-amount")).toHaveText("-200.000đ");
    await expect(sidePanelPage.getByTestId("cinema-total-payment")).toHaveText("880.000đ");
  });

  test("TC-CINEMA-BB-17: BVA & Decision Table - Điều kiện đơn tối thiểu 200.000đ của mã FIXED50 và tự đồng bộ khi tăng vé", async ({
    sidePanelPage,
  }) => {
    // 2 vé tiêu chuẩn = 160.000đ (< 200.000đ) -> chưa đủ điều kiện
    await sidePanelPage.getByTestId("cinema-seat-select").selectOption("seat_standard");
    await sidePanelPage.getByTestId("cinema-quantity-input").fill("2");
    await sidePanelPage.getByTestId("cinema-discount-input").fill("FIXED50");
    await sidePanelPage.getByTestId("cinema-apply-discount-btn").click();

    await expect(sidePanelPage.getByTestId("cinema-discount-message")).toHaveText(
      "Đơn hàng chưa đủ điều kiện áp dụng mã giảm giá.",
    );

    // Tăng lên 3 vé = 240.000đ (>= 200.000đ) -> tự đồng bộ sang thành công
    await sidePanelPage.getByTestId("cinema-quantity-input").fill("3");
    await expect(sidePanelPage.getByTestId("cinema-discount-message")).toHaveText(
      "Áp dụng mã giảm giá thành công.",
    );

    await sidePanelPage.getByTestId("cinema-calculate-btn").click();
    await expect(sidePanelPage.getByTestId("cinema-inv-discount-code")).toHaveText("FIXED50");
    await expect(sidePanelPage.getByTestId("cinema-inv-discount-amount")).toHaveText("-50.000đ");
    await expect(sidePanelPage.getByTestId("cinema-total-payment")).toHaveText("190.000đ");
  });

  test("TC-CINEMA-BB-18: Validation - Nhập mã giảm giá không tồn tại báo lỗi và chặn xuất hóa đơn", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("cinema-seat-select").selectOption("seat_standard");
    await sidePanelPage.getByTestId("cinema-quantity-input").fill("3");
    await sidePanelPage.getByTestId("cinema-discount-input").fill("INVALID99");
    await sidePanelPage.getByTestId("cinema-calculate-btn").click();

    await expect(sidePanelPage.getByTestId("cinema-discount-message")).toHaveText(
      "Mã giảm giá không hợp lệ.",
    );
    await expect(sidePanelPage.getByTestId("cinema-invoice-content")).toBeHidden();
  });

  test("TC-CINEMA-BB-19: Decision Table - Tổ hợp đầy đủ Ghế VIP (3 vé) + IMAX + Combo + HSSV U22 + CINE10 [BUG-CINEMA-01/02/03]", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("cinema-seat-select").selectOption("seat_vip");
    await sidePanelPage.getByTestId("cinema-quantity-input").fill("3");
    await sidePanelPage.getByTestId("cinema-service-imax").check();
    await sidePanelPage.getByTestId("cinema-service-combo").check();
    await sidePanelPage.getByTestId("cinema-service-student").check();
    await sidePanelPage.getByTestId("cinema-discount-input").fill("CINE10");
    await sidePanelPage.getByTestId("cinema-apply-discount-btn").click();
    await sidePanelPage.getByTestId("cinema-calculate-btn").click();

    // Đặc tả: Base 300.000đ - HSSV 60.000đ + IMAX 120.000đ + Combo 70.000đ = 430.000đ; CINE10 (-43.000đ) -> 387.000đ
    await expect(sidePanelPage.getByTestId("cinema-inv-base-total")).toHaveText("300.000đ");
    await expect(sidePanelPage.getByTestId("cinema-inv-fee-imax")).toHaveText("120.000đ");
    await expect(sidePanelPage.getByTestId("cinema-inv-discount-student")).toHaveText("-60.000đ");
    await expect(sidePanelPage.getByTestId("cinema-inv-discount-amount")).toHaveText("-43.000đ");
    await expect(sidePanelPage.getByTestId("cinema-total-payment")).toHaveText("387.000đ");
  });

  test("TC-CINEMA-BB-20: UI State & Reset - Tự ẩn hóa đơn khi đổi dữ liệu và đặt lại bằng nút ĐẶT LẠI / Header Reset", async ({
    sidePanelPage,
  }) => {
    await sidePanelPage.getByTestId("cinema-seat-select").selectOption("seat_sweetbox");
    await sidePanelPage.getByTestId("cinema-quantity-input").fill("2");
    await sidePanelPage.getByTestId("cinema-service-combo").check();
    await sidePanelPage.getByTestId("cinema-calculate-btn").click();
    await expect(sidePanelPage.getByTestId("cinema-invoice-content")).toBeVisible();

    // Thay đổi số lượng vé -> hóa đơn tự động ẩn
    await sidePanelPage.getByTestId("cinema-quantity-input").fill("3");
    await expect(sidePanelPage.getByTestId("cinema-invoice-content")).toBeHidden();
    await expect(sidePanelPage.getByTestId("cinema-invoice-empty")).toBeVisible();

    // Nhấn nút ĐẶT LẠI của module
    await sidePanelPage.getByTestId("cinema-reset-btn").click();
    await expect(sidePanelPage.getByTestId("cinema-seat-select")).toHaveValue("");
    await expect(sidePanelPage.getByTestId("cinema-unit-price")).toHaveText("0đ/vé");
    await expect(sidePanelPage.getByTestId("cinema-quantity-input")).toHaveValue("1");
    await expect(sidePanelPage.getByTestId("cinema-service-combo")).not.toBeChecked();
    await expect(sidePanelPage.getByTestId("cinema-service-student")).toBeEnabled();

    // Kiểm tra thêm nút Reset trên Header
    await sidePanelPage.getByTestId("cinema-seat-select").selectOption("seat_standard");
    await sidePanelPage.getByTestId("header-reset-btn").click();
    await expect(sidePanelPage.getByTestId("cinema-seat-select")).toHaveValue("");
    await expect(sidePanelPage.getByTestId("cinema-unit-price")).toHaveText("0đ/vé");
  });
});
