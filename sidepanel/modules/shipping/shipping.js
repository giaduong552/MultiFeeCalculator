(function (root) {
  "use strict";

  const MFC = (root.MFC = root.MFC || {});

  let initialized = false;
  let els = null;

  /**
   * Định dạng số tiền chuẩn Việt Nam (VD: 55.000đ)
   * @param {number} amount
   * @returns {string}
   */
  function formatCurrency(amount) {
    const num = Math.round(Number(amount) || 0);
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ";
  }

  function queryElements() {
    return {
      serviceSelect: document.getElementById("shipping-service-select"),
      serviceError: document.getElementById("shipping-service-error"),
      basePriceDisplay: document.getElementById("shipping-base-price"),

      zoneSelect: document.getElementById("shipping-zone-select"),
      zoneError: document.getElementById("shipping-zone-error"),

      weightInput: document.getElementById("shipping-weight-input"),
      weightError: document.getElementById("shipping-weight-error"),

      distanceInput: document.getElementById("shipping-distance-input"),
      distanceError: document.getElementById("shipping-distance-error"),

      cbDoor: document.getElementById("shipping-service-door"),
      cbCod: document.getElementById("shipping-service-cod"),
      cbInsurance: document.getElementById("shipping-service-insurance"),

      calculateBtn: document.getElementById("shipping-calculate-btn"),
      resetBtn: document.getElementById("shipping-reset-btn"),

      invoiceEmpty: document.getElementById("shipping-invoice-empty"),
      invoiceContent: document.getElementById("shipping-invoice-content"),

      invServiceName: document.getElementById("shipping-inv-service-name"),
      invZoneName: document.getElementById("shipping-inv-zone-name"),
      invWeight: document.getElementById("shipping-inv-weight"),
      invDistance: document.getElementById("shipping-inv-distance"),
      invBaseFee: document.getElementById("shipping-inv-base-fee"),
      invWeightFee: document.getElementById("shipping-inv-weight-fee"),
      invZoneFee: document.getElementById("shipping-inv-zone-fee"),
      invDistanceFee: document.getElementById("shipping-inv-distance-fee"),
      invDoorFee: document.getElementById("shipping-inv-door-fee"),
      invCodFee: document.getElementById("shipping-inv-cod-fee"),
      invInsuranceFee: document.getElementById("shipping-inv-insurance-fee"),
      invTotalPayment: document.getElementById("shipping-total-payment"),
    };
  }

  function setFieldError(inputEl, errorEl, message) {
    if (errorEl) {
      errorEl.textContent = message || "";
    }
    if (inputEl) {
      inputEl.classList.toggle("input-error", Boolean(message));
    }
  }

  function hideInvoiceOnDataChange() {
    if (!els) return;
    els.invoiceContent.style.display = "none";
    els.invoiceEmpty.style.display = "flex";
  }

  function handleServiceChange() {
    const { validateService } = MFC.ShippingValidation;
    hideInvoiceOnDataChange();

    const sCheck = validateService(els.serviceSelect.value);
    if (sCheck.valid) {
      setFieldError(els.serviceSelect, els.serviceError, "");
      els.basePriceDisplay.textContent = formatCurrency(sCheck.service.baseFee);
    } else {
      els.basePriceDisplay.textContent = "0đ";
    }
  }

  function handleZoneChange() {
    const { validateZone } = MFC.ShippingValidation;
    hideInvoiceOnDataChange();

    const zCheck = validateZone(els.zoneSelect.value);
    if (zCheck.valid) {
      setFieldError(els.zoneSelect, els.zoneError, "");
    }
  }

  function handleWeightInput() {
    const { validateWeight } = MFC.ShippingValidation;
    hideInvoiceOnDataChange();

    const wCheck = validateWeight(els.weightInput.value);
    if (wCheck.valid) {
      setFieldError(els.weightInput, els.weightError, "");
    } else if (els.weightInput.value.trim() !== "") {
      setFieldError(els.weightInput, els.weightError, wCheck.error);
    } else {
      setFieldError(els.weightInput, els.weightError, "");
    }
  }

  function handleDistanceInput() {
    const { validateDistance } = MFC.ShippingValidation;
    hideInvoiceOnDataChange();

    const dCheck = validateDistance(els.distanceInput.value);
    if (dCheck.valid) {
      setFieldError(els.distanceInput, els.distanceError, "");
    } else {
      setFieldError(els.distanceInput, els.distanceError, dCheck.error);
    }
  }

  function handleCalculate() {
    const { calculateShippingTotal } = MFC.ShippingCalculator;

    const result = calculateShippingTotal({
      serviceId: els.serviceSelect.value,
      zoneId: els.zoneSelect.value,
      weight: els.weightInput.value,
      distance: els.distanceInput.value,
      isDoor: els.cbDoor.checked,
      isCod: els.cbCod.checked,
      isInsurance: els.cbInsurance.checked,
    });

    setFieldError(els.serviceSelect, els.serviceError, result.errors.service);
    setFieldError(els.zoneSelect, els.zoneError, result.errors.zone);
    setFieldError(els.weightInput, els.weightError, result.errors.weight);
    setFieldError(els.distanceInput, els.distanceError, result.errors.distance);

    if (!result.valid || !result.data) {
      hideInvoiceOnDataChange();
      return;
    }

    const { data } = result;
    els.invServiceName.textContent = data.serviceName;
    els.invZoneName.textContent = data.zoneName;
    els.invWeight.textContent = `${data.weightKg} kg`;
    els.invDistance.textContent = data.distanceProvided
      ? `${data.distanceKm} km`
      : "Không nhập (0 km)";
    els.invBaseFee.textContent = formatCurrency(data.baseFee);

    els.invWeightFee.textContent = formatCurrency(data.weightFee);
    els.invZoneFee.textContent = formatCurrency(data.zoneFee);
    els.invDistanceFee.textContent = formatCurrency(data.distanceFee);

    els.invDoorFee.textContent = formatCurrency(data.doorFee);
    els.invCodFee.textContent = formatCurrency(data.codFee);
    els.invInsuranceFee.textContent = formatCurrency(data.insuranceFee);
    els.invTotalPayment.textContent = formatCurrency(data.totalPayment);

    els.invoiceEmpty.style.display = "none";
    els.invoiceContent.style.display = "block";
  }

  function reset() {
    if (!els) return;

    els.serviceSelect.value = "";
    els.basePriceDisplay.textContent = "0đ";
    els.zoneSelect.value = "";
    els.weightInput.value = "";
    els.distanceInput.value = "";

    els.cbDoor.checked = false;
    els.cbCod.checked = false;
    els.cbInsurance.checked = false;

    setFieldError(els.serviceSelect, els.serviceError, "");
    setFieldError(els.zoneSelect, els.zoneError, "");
    setFieldError(els.weightInput, els.weightError, "");
    setFieldError(els.distanceInput, els.distanceError, "");

    els.invoiceContent.style.display = "none";
    els.invoiceEmpty.style.display = "flex";
  }

  function init() {
    if (initialized) return;
    els = queryElements();
    if (!els.serviceSelect || !els.calculateBtn) return;

    initialized = true;

    els.serviceSelect.addEventListener("change", handleServiceChange);
    els.zoneSelect.addEventListener("change", handleZoneChange);
    els.weightInput.addEventListener("input", handleWeightInput);
    els.distanceInput.addEventListener("input", handleDistanceInput);

    els.cbDoor.addEventListener("change", hideInvoiceOnDataChange);
    els.cbCod.addEventListener("change", hideInvoiceOnDataChange);
    els.cbInsurance.addEventListener("change", hideInvoiceOnDataChange);

    els.calculateBtn.addEventListener("click", handleCalculate);
    els.resetBtn.addEventListener("click", reset);
  }

  MFC.ShippingUI = {
    init,
    reset,
  };
})(typeof globalThis !== "undefined" ? globalThis : window);