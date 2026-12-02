(function (root) {
  "use strict";

  const MFC = (root.MFC = root.MFC || {});

  let initialized = false;
  let state = null;
  let els = null;

  /**
   * Định dạng số tiền theo chuẩn Việt Nam (VD: 1.400.000đ)
   * @param {number} amount
   * @returns {string}
   */
  function formatCurrency(amount) {
    const num = Number(amount) || 0;
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ";
  }

  function queryElements() {
    return {
      vehicleSelect: document.getElementById("rental-vehicle-select"),
      vehicleError: document.getElementById("rental-vehicle-error"),
      unitPriceDisplay: document.getElementById("rental-unit-price"),
      rentalDaysInput: document.getElementById("rental-days-input"),
      daysError: document.getElementById("rental-days-error"),

      cbInsurance: document.getElementById("rental-service-insurance"),
      cbDelivery: document.getElementById("rental-service-delivery"),
      cbDriver: document.getElementById("rental-service-driver"),
      rowDriver: document.getElementById("rental-row-driver"),

      discountInput: document.getElementById("rental-discount-input"),
      applyDiscountBtn: document.getElementById("rental-apply-discount-btn"),
      discountMessage: document.getElementById("rental-discount-message"),

      calculateBtn: document.getElementById("rental-calculate-btn"),
      resetBtn: document.getElementById("rental-reset-btn"),

      invoiceEmpty: document.getElementById("rental-invoice-empty"),
      invoiceContent: document.getElementById("rental-invoice-content"),

      invVehicleName: document.getElementById("rental-inv-vehicle-name"),
      invUnitPrice: document.getElementById("rental-inv-unit-price"),
      invRentalDays: document.getElementById("rental-inv-days"),
      invRentalFee: document.getElementById("rental-inv-rental-fee"),
      invInsuranceFee: document.getElementById("rental-inv-insurance-fee"),
      invDeliveryFee: document.getElementById("rental-inv-delivery-fee"),
      invDriverFee: document.getElementById("rental-inv-driver-fee"),
      invTotalExtraFee: document.getElementById("rental-inv-total-extra-fee"),
      invDiscountCode: document.getElementById("rental-inv-discount-code"),
      invDiscountAmount: document.getElementById("rental-inv-discount-amount"),
      invTotalPayment: document.getElementById("rental-total-payment"),
    };
  }

  function hideInvoiceOnDataChange() {
    if (!els) return;
    state.invoice = null;
    els.invoiceContent.style.display = "none";
    els.invoiceEmpty.style.display = "flex";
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

  function setFieldError(inputEl, errorEl, message) {
    if (!errorEl) return;
    errorEl.textContent = message || "";
    if (inputEl) {
      inputEl.classList.toggle("input-error", Boolean(message));
    }
  }

  function revalidateAppliedDiscount() {
    const { validateVehicle, validateRentalDays } = MFC.RentalValidation;
    const { validateDiscountCode } = MFC.RentalDiscount;
    const { calculateRentalFee } = MFC.RentalCalculator;

    const rawCode = els.discountInput.value;
    if (!state.appliedDiscountCode && rawCode.trim() === "") {
      return;
    }

    const codeToCheck = state.appliedDiscountCode || rawCode;
    if (!codeToCheck || codeToCheck.trim() === "") {
      return;
    }

    const vCheck = validateVehicle(els.vehicleSelect.value);
    const dCheck = validateRentalDays(els.rentalDaysInput.value);
    const currentRentalFee =
      vCheck.valid && dCheck.valid
        ? calculateRentalFee(vCheck.vehicle.id, dCheck.days)
        : 0;

    const dResult = validateDiscountCode(codeToCheck, currentRentalFee);
    if (!dResult.valid) {
      state.appliedDiscountCode = "";
      renderDiscountBanner("error", dResult.message);
    } else if (!dResult.isEmpty) {
      state.appliedDiscountCode = dResult.code;
      renderDiscountBanner("success", dResult.message);
    }
  }

  function handleVehicleChange() {
    const { validateVehicle } = MFC.RentalValidation;
    const selectedId = els.vehicleSelect.value;
    state.vehicleId = selectedId;
    hideInvoiceOnDataChange();

    const vCheck = validateVehicle(selectedId);
    if (vCheck.valid) {
      setFieldError(els.vehicleSelect, els.vehicleError, "");
      els.unitPriceDisplay.textContent = `${formatCurrency(vCheck.vehicle.price)}/ngày`;

      if (vCheck.vehicle.type === "car") {
        // Khi chuyển sang ô tô: bật tùy chọn thuê tài xế nhưng không tự tick
        els.cbDriver.disabled = false;
        els.rowDriver.classList.remove("disabled");
        state.driverDisabled = false;
      } else {
        // Xe máy: vô hiệu hóa và tự động bỏ chọn thuê tài xế
        els.cbDriver.checked = false;
        els.cbDriver.disabled = true;
        els.rowDriver.classList.add("disabled");
        state.driver = false;
        state.driverDisabled = true;
      }
    } else {
      els.unitPriceDisplay.textContent = "0đ/ngày";
      els.cbDriver.checked = false;
      els.cbDriver.disabled = true;
      els.rowDriver.classList.add("disabled");
      state.driver = false;
      state.driverDisabled = true;
    }

    revalidateAppliedDiscount();
  }

  function handleDaysInput() {
    const { validateRentalDays } = MFC.RentalValidation;
    state.rentalDays = els.rentalDaysInput.value;
    hideInvoiceOnDataChange();

    const dCheck = validateRentalDays(els.rentalDaysInput.value);
    if (dCheck.valid) {
      setFieldError(els.rentalDaysInput, els.daysError, "");
    } else if (els.rentalDaysInput.value.trim() !== "") {
      setFieldError(els.rentalDaysInput, els.daysError, dCheck.error);
    } else {
      setFieldError(els.rentalDaysInput, els.daysError, "");
    }

    revalidateAppliedDiscount();
  }

  function handleApplyDiscount() {
    const { validateVehicle, validateRentalDays } = MFC.RentalValidation;
    const { validateDiscountCode } = MFC.RentalDiscount;
    const { calculateRentalFee } = MFC.RentalCalculator;

    hideInvoiceOnDataChange();
    const rawCode = els.discountInput.value;

    if (!rawCode || rawCode.trim() === "") {
      state.appliedDiscountCode = "";
      renderDiscountBanner("", "");
      return;
    }

    const vCheck = validateVehicle(els.vehicleSelect.value);
    const dCheck = validateRentalDays(els.rentalDaysInput.value);
    const currentRentalFee =
      vCheck.valid && dCheck.valid
        ? calculateRentalFee(vCheck.vehicle.id, dCheck.days)
        : 0;

    const result = validateDiscountCode(rawCode, currentRentalFee);
    if (result.valid && !result.isEmpty) {
      state.appliedDiscountCode = result.code;
      renderDiscountBanner("success", result.message);
    } else {
      state.appliedDiscountCode = "";
      renderDiscountBanner("error", result.message);
    }
  }

  function handleCalculate() {
    const { validateVehicle, validateRentalDays } = MFC.RentalValidation;
    const { validateDiscountCode } = MFC.RentalDiscount;
    const { calculateRentalFee, calculateTotalFee } = MFC.RentalCalculator;

    const vCheck = validateVehicle(els.vehicleSelect.value);
    const dCheck = validateRentalDays(els.rentalDaysInput.value);

    setFieldError(
      els.vehicleSelect,
      els.vehicleError,
      vCheck.valid ? "" : vCheck.error,
    );
    setFieldError(
      els.rentalDaysInput,
      els.daysError,
      dCheck.valid ? "" : dCheck.error,
    );

    if (!vCheck.valid || !dCheck.valid) {
      hideInvoiceOnDataChange();
      return;
    }

    const rentalFee = calculateRentalFee(vCheck.vehicle.id, dCheck.days);
    const rawDiscount = els.discountInput.value;

    let codeForCalc = "";
    if (rawDiscount.trim() !== "") {
      const dValidation = validateDiscountCode(rawDiscount, rentalFee);
      if (!dValidation.valid) {
        state.appliedDiscountCode = "";
        renderDiscountBanner("error", dValidation.message);
        hideInvoiceOnDataChange();
        return;
      }
      state.appliedDiscountCode = dValidation.code;
      codeForCalc = dValidation.code;
      renderDiscountBanner("success", dValidation.message);
    } else {
      state.appliedDiscountCode = "";
      renderDiscountBanner("", "");
    }

    const calcResult = calculateTotalFee({
      vehicleId: els.vehicleSelect.value,
      rentalDays: els.rentalDaysInput.value,
      insurance: els.cbInsurance.checked,
      delivery: els.cbDelivery.checked,
      driver: els.cbDriver.checked,
      discountCode: codeForCalc,
    });

    if (!calcResult.valid || !calcResult.data) {
      hideInvoiceOnDataChange();
      return;
    }

    const { data } = calcResult;
    state.invoice = data;

    els.invVehicleName.textContent = data.vehicleName;
    els.invUnitPrice.textContent = `${formatCurrency(data.unitPrice)}/ngày`;
    els.invRentalDays.textContent = `${data.rentalDays} ngày`;
    els.invRentalFee.textContent = formatCurrency(data.rentalFee);

    els.invInsuranceFee.textContent = formatCurrency(data.insuranceFee);
    els.invDeliveryFee.textContent = formatCurrency(data.deliveryFee);
    els.invDriverFee.textContent = formatCurrency(data.driverFee);
    els.invTotalExtraFee.textContent = formatCurrency(data.totalExtraFee);

    els.invDiscountCode.textContent = data.discountCode;
    els.invDiscountAmount.textContent = formatCurrency(data.discountAmount);
    els.invTotalPayment.textContent = formatCurrency(data.totalPayment);

    els.invoiceEmpty.style.display = "none";
    els.invoiceContent.style.display = "block";
  }

  function reset() {
    if (!els) return;
    state = MFC.RentalCalculator.resetCalculator();

    els.vehicleSelect.value = "";
    els.rentalDaysInput.value = "";
    els.unitPriceDisplay.textContent = "0đ/ngày";

    els.cbInsurance.checked = false;
    els.cbDelivery.checked = false;
    els.cbDriver.checked = false;
    els.cbDriver.disabled = true;
    els.rowDriver.classList.add("disabled");

    els.discountInput.value = "";
    setFieldError(els.vehicleSelect, els.vehicleError, "");
    setFieldError(els.rentalDaysInput, els.daysError, "");
    renderDiscountBanner("", "");

    els.invoiceContent.style.display = "none";
    els.invoiceEmpty.style.display = "flex";
  }

  function init() {
    if (initialized) return;
    els = queryElements();
    if (!els.vehicleSelect || !els.calculateBtn) return;

    initialized = true;
    state = MFC.RentalCalculator.resetCalculator();

    els.vehicleSelect.addEventListener("change", handleVehicleChange);
    els.rentalDaysInput.addEventListener("input", handleDaysInput);

    els.cbInsurance.addEventListener("change", () => {
      state.insurance = els.cbInsurance.checked;
      hideInvoiceOnDataChange();
    });

    els.cbDelivery.addEventListener("change", () => {
      state.delivery = els.cbDelivery.checked;
      hideInvoiceOnDataChange();
    });

    els.cbDriver.addEventListener("change", () => {
      if (els.cbDriver.disabled) {
        els.cbDriver.checked = false;
        return;
      }
      state.driver = els.cbDriver.checked;
      hideInvoiceOnDataChange();
    });

    els.discountInput.addEventListener("input", () => {
      state.appliedDiscountCode = "";
      hideInvoiceOnDataChange();
      if (els.discountInput.value.trim() === "") {
        renderDiscountBanner("", "");
      }
    });

    els.applyDiscountBtn.addEventListener("click", handleApplyDiscount);
    els.calculateBtn.addEventListener("click", handleCalculate);
    els.resetBtn.addEventListener("click", reset);
  }

  MFC.RentalUI = {
    init,
    reset,
  };
})(typeof globalThis !== "undefined" ? globalThis : window);