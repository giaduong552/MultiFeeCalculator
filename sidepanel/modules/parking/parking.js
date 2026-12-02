(function (root) {
  "use strict";

  const MFC = (root.MFC = root.MFC || {});

  let initialized = false;
  let els = null;

  /**
   * Định dạng số tiền chuẩn Việt Nam (VD: 45.000đ)
   * @param {number} amount
   * @returns {string}
   */
  function formatCurrency(amount) {
    const num = Math.round(Number(amount) || 0);
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ";
  }

  function queryElements() {
    return {
      vehicleSelect: document.getElementById("parking-vehicle-select"),
      vehicleError: document.getElementById("parking-vehicle-error"),
      unitPriceDisplay: document.getElementById("parking-unit-price"),

      checkinDate: document.getElementById("parking-checkin-date"),
      checkinTime: document.getElementById("parking-checkin-time"),
      checkoutDate: document.getElementById("parking-checkout-date"),
      checkoutTime: document.getElementById("parking-checkout-time"),
      timeError: document.getElementById("parking-time-error"),

      cbCovered: document.getElementById("parking-service-covered"),
      cbMonthly: document.getElementById("parking-service-monthly"),

      calculateBtn: document.getElementById("parking-calculate-btn"),
      resetBtn: document.getElementById("parking-reset-btn"),

      invoiceEmpty: document.getElementById("parking-invoice-empty"),
      invoiceContent: document.getElementById("parking-invoice-content"),

      invVehicleName: document.getElementById("parking-inv-vehicle-name"),
      invUnitPrice: document.getElementById("parking-inv-unit-price"),
      invDuration: document.getElementById("parking-inv-duration"),
      invBilledHours: document.getElementById("parking-inv-billed-hours"),
      invBaseFee: document.getElementById("parking-inv-base-fee"),
      invOvernightFee: document.getElementById("parking-inv-overnight-fee"),
      invOvertimeFee: document.getElementById("parking-inv-overtime-fee"),
      invCoveredFee: document.getElementById("parking-inv-covered-fee"),
      invMonthlyDiscount: document.getElementById(
        "parking-inv-monthly-discount",
      ),
      invTotalPayment: document.getElementById("parking-total-payment"),
    };
  }

  function setFieldError(inputEls, errorEl, message) {
    if (errorEl) {
      errorEl.textContent = message || "";
    }
    const list = Array.isArray(inputEls) ? inputEls : [inputEls];
    list.forEach((el) => {
      if (el) {
        el.classList.toggle("input-error", Boolean(message));
      }
    });
  }

  function hideInvoiceOnDataChange() {
    if (!els) return;
    els.invoiceContent.style.display = "none";
    els.invoiceEmpty.style.display = "flex";
  }

  function getTimeInputs() {
    return [
      els.checkinDate,
      els.checkinTime,
      els.checkoutDate,
      els.checkoutTime,
    ];
  }

  function handleVehicleChange() {
    const { validateVehicle } = MFC.ParkingValidation;
    hideInvoiceOnDataChange();

    const vCheck = validateVehicle(els.vehicleSelect.value);
    if (vCheck.valid) {
      setFieldError(els.vehicleSelect, els.vehicleError, "");
      els.unitPriceDisplay.textContent = `${formatCurrency(vCheck.vehicle.hourlyRate)}/giờ`;
    } else {
      els.unitPriceDisplay.textContent = "0đ/giờ";
    }
  }

  function handleTimeInput() {
    hideInvoiceOnDataChange();
    setFieldError(getTimeInputs(), els.timeError, "");
  }

  function handleCalculate() {
    const { calculateParkingTotal } = MFC.ParkingCalculator;

    const result = calculateParkingTotal({
      vehicleId: els.vehicleSelect.value,
      checkinDate: els.checkinDate.value,
      checkinTime: els.checkinTime.value,
      checkoutDate: els.checkoutDate.value,
      checkoutTime: els.checkoutTime.value,
      isCovered: els.cbCovered.checked,
      isMonthly: els.cbMonthly.checked,
    });

    setFieldError(els.vehicleSelect, els.vehicleError, result.errors.vehicle);
    setFieldError(getTimeInputs(), els.timeError, result.errors.time);

    if (!result.valid || !result.data) {
      hideInvoiceOnDataChange();
      return;
    }

    const { data } = result;
    els.invVehicleName.textContent = data.vehicleName;
    els.invUnitPrice.textContent = `${formatCurrency(data.hourlyRate)}/giờ`;
    els.invDuration.textContent = data.durationText;
    els.invBilledHours.textContent = `${data.billedHours} giờ`;
    els.invBaseFee.textContent = formatCurrency(data.baseFee);

    els.invOvernightFee.textContent =
      data.overnightNights > 0
        ? `${formatCurrency(data.overnightFee)} (${data.overnightNights} đêm)`
        : "0đ";
    els.invOvertimeFee.textContent = formatCurrency(data.overtimeFee);
    els.invCoveredFee.textContent = formatCurrency(data.coveredFee);
    els.invMonthlyDiscount.textContent =
      data.monthlyDiscount > 0
        ? `-${formatCurrency(data.monthlyDiscount)}`
        : "0đ";
    els.invTotalPayment.textContent = formatCurrency(data.totalPayment);

    els.invoiceEmpty.style.display = "none";
    els.invoiceContent.style.display = "block";
  }

  function reset() {
    if (!els) return;

    els.vehicleSelect.value = "";
    els.unitPriceDisplay.textContent = "0đ/giờ";

    els.checkinDate.value = "";
    els.checkinTime.value = "";
    els.checkoutDate.value = "";
    els.checkoutTime.value = "";

    els.cbCovered.checked = false;
    els.cbMonthly.checked = false;

    setFieldError(els.vehicleSelect, els.vehicleError, "");
    setFieldError(getTimeInputs(), els.timeError, "");

    els.invoiceContent.style.display = "none";
    els.invoiceEmpty.style.display = "flex";
  }

  function init() {
    if (initialized) return;
    els = queryElements();
    if (!els.vehicleSelect || !els.calculateBtn) return;

    initialized = true;

    els.vehicleSelect.addEventListener("change", handleVehicleChange);
    getTimeInputs().forEach((inputEl) => {
      if (inputEl) {
        inputEl.addEventListener("input", handleTimeInput);
        inputEl.addEventListener("change", handleTimeInput);
      }
    });

    els.cbCovered.addEventListener("change", hideInvoiceOnDataChange);
    els.cbMonthly.addEventListener("change", hideInvoiceOnDataChange);

    els.calculateBtn.addEventListener("click", handleCalculate);
    els.resetBtn.addEventListener("click", reset);
  }

  MFC.ParkingUI = {
    init,
    reset,
  };
})(typeof globalThis !== "undefined" ? globalThis : window);