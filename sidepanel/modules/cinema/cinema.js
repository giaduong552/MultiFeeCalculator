(function (root) {
  "use strict";

  const MFC = (root.MFC = root.MFC || {});

  let initialized = false;
  let els = null;
  let appliedDiscount = { code: "", amount: 0 };

  /**
   * Định dạng số tiền chuẩn Việt Nam (VD: 160.000đ) — độc lập với locale hệ điều hành
   * @param {number} amount
   * @returns {string}
   */
  function formatCurrency(amount) {
    const num = Math.round(Number(amount) || 0);
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ";
  }

  function queryElements() {
    return {
      seatSelect: document.getElementById("cinema-seat-select"),
      seatError: document.getElementById("cinema-seat-error"),
      unitPriceDisplay: document.getElementById("cinema-unit-price"),
      quantityInput: document.getElementById("cinema-quantity-input"),
      quantityError: document.getElementById("cinema-quantity-error"),

      cbImax: document.getElementById("cinema-service-imax"),
      cbCombo: document.getElementById("cinema-service-combo"),
      cbStudent: document.getElementById("cinema-service-student"),
      rowStudent: document.getElementById("cinema-row-student"),

      discountInput: document.getElementById("cinema-discount-input"),
      applyDiscountBtn: document.getElementById("cinema-apply-discount-btn"),
      discountMessage: document.getElementById("cinema-discount-message"),

      calculateBtn: document.getElementById("cinema-calculate-btn"),
      resetBtn: document.getElementById("cinema-reset-btn"),

      invoiceEmpty: document.getElementById("cinema-invoice-empty"),
      invoiceContent: document.getElementById("cinema-invoice-content"),

      invSeatName: document.getElementById("cinema-inv-seat-name"),
      invUnitPrice: document.getElementById("cinema-inv-unit-price"),
      invQuantity: document.getElementById("cinema-inv-quantity"),
      invBaseTotal: document.getElementById("cinema-inv-base-total"),
      invFeeImax: document.getElementById("cinema-inv-fee-imax"),
      invFeeCombo: document.getElementById("cinema-inv-fee-combo"),
      invDiscountStudent: document.getElementById("cinema-inv-discount-student"),
      invDiscountCode: document.getElementById("cinema-inv-discount-code"),
      invDiscountAmount: document.getElementById("cinema-inv-discount-amount"),
      invTotalPayment: document.getElementById("cinema-total-payment"),
    };
  }

  function setFieldError(inputEl, errorEl, message) {
    if (!errorEl) return;
    errorEl.textContent = message || "";
    if (inputEl) {
      inputEl.classList.toggle("input-error", Boolean(message));
    }
  }

  function renderDiscountBanner(type, message) {
    if (!els || !els.discountMessage) return;
    if (!message) {
      els.discountMessage.style.display = "none";
      els.discountMessage.textContent = "";
      els.discountMessage.className = "mfc-status-banner";
      return;
    }
    els.discountMessage.style.display = "flex";
    els.discountMessage.className = `mfc-status-banner ${type}`;
    els.discountMessage.textContent = message;
  }

  function hideInvoiceOnDataChange() {
    if (!els) return;
    els.invoiceContent.style.display = "none";
    els.invoiceEmpty.style.display = "flex";
  }

  function getCurrentSubTotal() {
    const { validateSeat, validateTicketQuantity } = MFC.CinemaValidation;
    const { calculateSubTotal } = MFC.CinemaCalculator;

    const seatCheck = validateSeat(els.seatSelect.value);
    const qtyCheck = validateTicketQuantity(els.quantityInput.value);

    if (!seatCheck.valid || !qtyCheck.valid) {
      return 0;
    }

    return calculateSubTotal({
      seat: els.seatSelect.value,
      qty: qtyCheck.value,
      isImax: els.cbImax.checked,
      isCombo: els.cbCombo.checked,
      isStudent: els.cbStudent.checked,
    });
  }

  /**
   * Đồng bộ lại trạng thái mã giảm giá khi người dùng đổi ghế, số lượng hoặc dịch vụ
   */
  function revalidateAppliedDiscount() {
    const { validateDiscountCode } = MFC.CinemaDiscount;
    const rawCode = els.discountInput.value;

    if (!appliedDiscount.code && rawCode.trim() === "") {
      return;
    }

    const codeToCheck = appliedDiscount.code || rawCode;
    if (!codeToCheck || codeToCheck.trim() === "") {
      return;
    }

    const result = validateDiscountCode(codeToCheck, getCurrentSubTotal());
    if (!result.valid) {
      appliedDiscount = { code: "", amount: 0 };
      renderDiscountBanner("error", result.message);
    } else if (!result.isEmpty) {
      appliedDiscount = { code: result.code, amount: result.amount };
      renderDiscountBanner("success", result.message);
    }
  }

  function handleSeatChange() {
    const { RATES } = MFC.CinemaConstants;
    const seat = els.seatSelect.value;

    setFieldError(els.seatSelect, els.seatError, "");
    hideInvoiceOnDataChange();

    if (seat && RATES[seat]) {
      els.unitPriceDisplay.textContent = `${formatCurrency(RATES[seat])}/vé`;
    } else {
      els.unitPriceDisplay.textContent = "0đ/vé";
    }

    // Ràng buộc nghiệp vụ: Ghế Sweetbox không áp dụng ưu đãi HSSV U22
    if (seat === "seat_sweetbox") {
      els.cbStudent.checked = false;
      els.cbStudent.disabled = true;
      els.rowStudent.classList.add("disabled");
    } else {
      els.cbStudent.disabled = false;
      els.rowStudent.classList.remove("disabled");
    }

    revalidateAppliedDiscount();
  }

  function handleQuantityInput() {
    const { validateTicketQuantity } = MFC.CinemaValidation;
    hideInvoiceOnDataChange();

    const qtyCheck = validateTicketQuantity(els.quantityInput.value);
    if (qtyCheck.valid) {
      setFieldError(els.quantityInput, els.quantityError, "");
    } else if (els.quantityInput.value.trim() !== "") {
      setFieldError(els.quantityInput, els.quantityError, qtyCheck.message);
    } else {
      setFieldError(els.quantityInput, els.quantityError, "");
    }

    revalidateAppliedDiscount();
  }

  function handleServiceChange() {
    if (els.cbStudent.disabled) {
      els.cbStudent.checked = false;
    }
    hideInvoiceOnDataChange();
    revalidateAppliedDiscount();
  }

  function handleApplyDiscount() {
    const { validateDiscountCode } = MFC.CinemaDiscount;
    hideInvoiceOnDataChange();

    const rawCode = els.discountInput.value;
    if (!rawCode || rawCode.trim() === "") {
      appliedDiscount = { code: "", amount: 0 };
      renderDiscountBanner("", "");
      return;
    }

    const result = validateDiscountCode(rawCode, getCurrentSubTotal());
    if (!result.valid) {
      appliedDiscount = { code: "", amount: 0 };
      renderDiscountBanner("error", result.message);
    } else if (!result.isEmpty) {
      appliedDiscount = { code: result.code, amount: result.amount };
      renderDiscountBanner("success", result.message);
    }
  }

  function handleCalculate() {
    const { RATES, SEAT_NAMES } = MFC.CinemaConstants;
    const { validateSeat, validateTicketQuantity } = MFC.CinemaValidation;
    const { validateDiscountCode } = MFC.CinemaDiscount;
    const { calculateSubTotal, calculateBookingTotal } = MFC.CinemaCalculator;

    const seat = els.seatSelect.value;
    const seatVal = validateSeat(seat);
    const qtyVal = validateTicketQuantity(els.quantityInput.value);

    setFieldError(
      els.seatSelect,
      els.seatError,
      seatVal.valid ? "" : seatVal.message,
    );
    setFieldError(
      els.quantityInput,
      els.quantityError,
      qtyVal.valid ? "" : qtyVal.message,
    );

    if (!seatVal.valid || !qtyVal.valid) {
      hideInvoiceOnDataChange();
      return;
    }

    const currentSubTotal = calculateSubTotal({
      seat,
      qty: qtyVal.value,
      isImax: els.cbImax.checked,
      isCombo: els.cbCombo.checked,
      isStudent: els.cbStudent.checked,
    });

    const rawDiscount = els.discountInput.value;
    if (rawDiscount.trim() !== "") {
      const dResult = validateDiscountCode(rawDiscount, currentSubTotal);
      if (!dResult.valid) {
        appliedDiscount = { code: "", amount: 0 };
        renderDiscountBanner("error", dResult.message);
        hideInvoiceOnDataChange();
        return;
      }
      appliedDiscount = { code: dResult.code, amount: dResult.amount };
      renderDiscountBanner("success", dResult.message);
    } else {
      appliedDiscount = { code: "", amount: 0 };
      renderDiscountBanner("", "");
    }

    const bill = calculateBookingTotal({
      seat,
      qty: qtyVal.value,
      isImax: els.cbImax.checked,
      isCombo: els.cbCombo.checked,
      isStudent: els.cbStudent.checked,
      discountAmount: appliedDiscount.amount,
    });

    els.invSeatName.textContent = SEAT_NAMES[seat];
    els.invUnitPrice.textContent = formatCurrency(RATES[seat]);
    els.invQuantity.textContent = `${qtyVal.value} vé`;
    els.invBaseTotal.textContent = formatCurrency(bill.baseFee);
    els.invFeeImax.textContent = formatCurrency(bill.imaxFee);
    els.invFeeCombo.textContent = formatCurrency(bill.comboFee);
    els.invDiscountStudent.textContent =
      bill.studentDiscount > 0 ? `-${formatCurrency(bill.studentDiscount)}` : "0đ";
    els.invDiscountCode.textContent = appliedDiscount.code || "Không áp dụng";
    els.invDiscountAmount.textContent =
      bill.discountAmount > 0 ? `-${formatCurrency(bill.discountAmount)}` : "0đ";
    els.invTotalPayment.textContent = formatCurrency(bill.finalPayment);

    els.invoiceEmpty.style.display = "none";
    els.invoiceContent.style.display = "block";
  }

  function reset() {
    if (!els) return;
    const { TICKET_LIMITS } = MFC.CinemaConstants;

    els.seatSelect.value = "";
    els.unitPriceDisplay.textContent = "0đ/vé";
    els.quantityInput.value = TICKET_LIMITS.DEFAULT_QTY;

    els.cbImax.checked = false;
    els.cbCombo.checked = false;
    els.cbStudent.checked = false;
    els.cbStudent.disabled = false;
    els.rowStudent.classList.remove("disabled");

    els.discountInput.value = "";
    appliedDiscount = { code: "", amount: 0 };

    setFieldError(els.seatSelect, els.seatError, "");
    setFieldError(els.quantityInput, els.quantityError, "");
    renderDiscountBanner("", "");

    els.invoiceContent.style.display = "none";
    els.invoiceEmpty.style.display = "flex";
  }

  function init() {
    if (initialized) return;
    els = queryElements();
    if (!els.seatSelect || !els.calculateBtn) return;

    initialized = true;

    els.seatSelect.addEventListener("change", handleSeatChange);
    els.quantityInput.addEventListener("input", handleQuantityInput);

    els.cbImax.addEventListener("change", handleServiceChange);
    els.cbCombo.addEventListener("change", handleServiceChange);
    els.cbStudent.addEventListener("change", handleServiceChange);

    els.discountInput.addEventListener("input", () => {
      appliedDiscount = { code: "", amount: 0 };
      hideInvoiceOnDataChange();
      if (els.discountInput.value.trim() === "") {
        renderDiscountBanner("", "");
      }
    });

    els.applyDiscountBtn.addEventListener("click", handleApplyDiscount);
    els.calculateBtn.addEventListener("click", handleCalculate);
    els.resetBtn.addEventListener("click", reset);
  }

  MFC.CinemaUI = {
    init,
    reset,
  };
})(typeof globalThis !== "undefined" ? globalThis : window);