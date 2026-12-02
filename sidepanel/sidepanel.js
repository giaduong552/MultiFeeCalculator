(function (root) {
  "use strict";

  const MFC = (root.MFC = root.MFC || {});

  const DEFAULT_TOOL = "rental";

  const TOOL_CONFIG = {
    rental: {
      id: "rental",
      panelId: "module-rental",
      title: "Tính phí thuê xe",
      icon: "../assets/icons/rental.svg",
      uiKey: "RentalUI",
    },
    cinema: {
      id: "cinema",
      panelId: "module-cinema",
      title: "Tính tiền vé xem phim",
      icon: "../assets/icons/cinema.svg",
      uiKey: "CinemaUI",
    },
    parking: {
      id: "parking",
      panelId: "module-parking",
      title: "Tính phí gửi xe",
      icon: "../assets/icons/parking.svg",
      uiKey: "ParkingUI",
    },
    shipping: {
      id: "shipping",
      panelId: "module-shipping",
      title: "Tính phí vận chuyển",
      icon: "../assets/icons/shipping.svg",
      uiKey: "ShippingUI",
    },
  };

  let activeTool = DEFAULT_TOOL;
  let initialized = false;

  /**
   * Lấy controller UI tương ứng của một module theo key
   * @param {string} toolId
   * @returns {object|null}
   */
  function getModuleController(toolId) {
    const config = TOOL_CONFIG[toolId];
    if (!config) return null;
    const controller = MFC[config.uiKey];
    return controller && typeof controller === "object" ? controller : null;
  }

  /**
   * Chuyển đổi công cụ hiển thị trong Side Panel (không reload, không hủy listener)
   * @param {string} toolId
   */
  function switchTool(toolId) {
    if (!Object.prototype.hasOwnProperty.call(TOOL_CONFIG, toolId)) {
      return;
    }

    const config = TOOL_CONFIG[toolId];
    activeTool = toolId;

    // Chỉ bật .active cho đúng 1 module tại một thời điểm
    Object.keys(TOOL_CONFIG).forEach((key) => {
      const panelEl = document.getElementById(TOOL_CONFIG[key].panelId);
      if (!panelEl) return;
      const isCurrent = key === toolId;
      panelEl.classList.toggle("active", isCurrent);
      panelEl.setAttribute("aria-hidden", isCurrent ? "false" : "true");
    });

    // Đồng bộ giá trị dropdown (phòng trường hợp switchTool được gọi bằng code)
    const toolSelector = document.getElementById("tool-selector");
    if (toolSelector && toolSelector.value !== toolId) {
      toolSelector.value = toolId;
    }

    // Cập nhật icon SVG tương ứng với công cụ đang chọn
    const toolIcon = document.getElementById("tool-selector-icon");
    if (toolIcon) {
      toolIcon.src = config.icon;
      toolIcon.alt = config.title;
    }

    // Cuộn khu vực nội dung về đầu trang cho gọn mắt
    const mainContent = document.getElementById("main-content");
    if (mainContent) {
      mainContent.scrollTop = 0;
    }
  }

  /**
   * Đặt lại trạng thái của công cụ đang được hiển thị
   */
  function resetActiveTool() {
    const controller = getModuleController(activeTool);
    if (controller && typeof controller.reset === "function") {
      try {
        controller.reset();
      } catch (error) {
        console.error(`[MFC] Reset error in module "${activeTool}":`, error);
      }
    }
  }

  /**
   * Khởi tạo toàn bộ 4 module độc lập một lần duy nhất
   */
  function initAllModules() {
    Object.keys(TOOL_CONFIG).forEach((toolId) => {
      const controller = getModuleController(toolId);
      if (controller && typeof controller.init === "function") {
        try {
          controller.init();
        } catch (error) {
          console.error(`[MFC] Init error in module "${toolId}":`, error);
        }
      }
    });
  }

  /**
   * Khởi tạo Side Panel Controller
   */
  function initSidePanel() {
    if (initialized) return;
    initialized = true;

    const toolSelector = document.getElementById("tool-selector");
    const headerResetBtn = document.getElementById("header-reset-btn");

    // 1. Khởi tạo các module con trước
    initAllModules();

    // 2. Gắn sự kiện chuyển đổi công cụ qua dropdown
    if (toolSelector) {
      toolSelector.addEventListener("change", (event) => {
        switchTool(event.target.value);
      });
    }

    // 3. Gắn sự kiện Reset nhanh trên Header cho công cụ đang mở
    if (headerResetBtn) {
      headerResetBtn.addEventListener("click", () => {
        resetActiveTool();
      });
    }

    // 4. Kích hoạt công cụ mặc định theo giá trị hiện tại của dropdown
    const initialTool =
      toolSelector &&
      Object.prototype.hasOwnProperty.call(TOOL_CONFIG, toolSelector.value)
        ? toolSelector.value
        : DEFAULT_TOOL;

    switchTool(initialTool);
  }

  // Hỗ trợ khởi chạy an toàn bất kể DOMContentLoaded đã chạy hay chưa
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initSidePanel);
  } else {
    initSidePanel();
  }

  // Export API điều khiển nội bộ cho debug / Playwright
  MFC.SidePanel = {
    TOOL_CONFIG,
    switchTool,
    resetActiveTool,
    getActiveTool: () => activeTool,
  };
})(typeof globalThis !== "undefined" ? globalThis : window);