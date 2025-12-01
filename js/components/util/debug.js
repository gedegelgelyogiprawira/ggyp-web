/**
 * debug.js - Modul utilitas debugging dan logging
 * Menyediakan fungsi logging terstruktur dan panel debug interaktif
 */

// Konfigurasi debug
const DEBUG_CONFIG = {
  enabled: false, // Default disabled
  maxLogs: 50,
  showTimestamps: true,
  showComponentNames: true,
};

// State modul debug
const DebugState = {
  logs: [],
  panelVisible: false, // Default hidden
  initialized: false,
};

/**
 * Inisialisasi panel debug
 * @returns {void}
 */
export function initDebug() {
  if (DebugState.initialized) {
    warn("Debug sudah diinisialisasi");
    return;
  }

  try {
    // Setup panel debug
    setupDebugPanel();

    // Setup event listeners untuk panel
    setupDebugPanelEvents();

    // Catat inisialisasi
    DebugState.initialized = true;
    log("Debug module diinisialisasi (default: disabled)");
  } catch (err) {
    console.error("Gagal menginisialisasi debug:", err);
  }
}

/**
 * Mengatur panel debug di DOM
 * @returns {void}
 */
function setupDebugPanel() {
  // Pastikan panel debug sudah ada di HTML
  const debugPanel = document.querySelector('[data-component="debug"]');
  if (!debugPanel) {
    warn("Panel debug tidak ditemukan di DOM");
    return;
  }

  // Default hidden
  debugPanel.style.display = "none";

  info("Panel debug siap (tersembunyi secara default)");
}

/**
 * Mengatur event listeners untuk panel debug
 * @returns {void}
 */
function setupDebugPanelEvents() {
  const debugPanel = document.querySelector('[data-component="debug"]');
  const closeButton = debugPanel?.querySelector(".debug-close");
  const debugHeader = debugPanel?.querySelector(".debug-header");

  if (closeButton) {
    closeButton.addEventListener("click", toggleDebugPanel);
  }

  if (debugHeader) {
    debugHeader.addEventListener("dblclick", toggleDebugPanel);
  }

  // Keyboard shortcut: Ctrl+Shift+D untuk toggle debug panel
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey && e.shiftKey && e.key === "D") {
      e.preventDefault();
      toggleDebugPanel();
    }
  });
}

/**
 * Menampilkan/menyembunyikan panel debug
 * @returns {void}
 */
export function toggleDebugPanel() {
  if (!DEBUG_CONFIG.enabled) {
    console.warn(
      "Debug panel dinonaktifkan. Gunakan App.enableDebug() untuk mengaktifkan."
    );
    return;
  }

  const debugPanel = document.querySelector('[data-component="debug"]');
  if (!debugPanel) return;

  DebugState.panelVisible = !DebugState.panelVisible;
  debugPanel.style.display = DebugState.panelVisible ? "block" : "none";

  log(
    `Panel debug ${DebugState.panelVisible ? "ditampilkan" : "disembunyikan"}`
  );
}

/**
 * Menambahkan log ke panel debug
 * @param {string} message - Pesan log
 * @param {string} level - Level log (info, warn, error, log)
 * @param {string} component - Nama komponen
 * @returns {void}
 */
function addToDebugPanel(message, level = "info", component = "Global") {
  if (!DEBUG_CONFIG.enabled) return;

  const debugContent = document.getElementById("debug-content");
  if (!debugContent) return;

  // Batasi jumlah log
  if (DebugState.logs.length >= DEBUG_CONFIG.maxLogs) {
    DebugState.logs.shift();
    if (debugContent.firstChild) {
      debugContent.removeChild(debugContent.firstChild);
    }
  }

  // Buat elemen log baru
  const logElement = document.createElement("div");
  logElement.className = `debug-log ${level}`;

  // Format timestamp
  const timestamp = DEBUG_CONFIG.showTimestamps
    ? new Date().toLocaleTimeString()
    : "";

  // Format komponen
  const componentName = DEBUG_CONFIG.showComponentNames ? `[${component}]` : "";

  logElement.innerHTML = `
    <span style="color: #9ca3af">${timestamp}</span>
    <span style="color: #6b7280">${componentName}</span>
    <span>${message}</span>
  `;

  // Tambahkan ke panel
  debugContent.appendChild(logElement);

  // Scroll ke bawah
  debugContent.scrollTop = debugContent.scrollHeight;

  // Simpan di state
  DebugState.logs.push({
    timestamp: new Date().toISOString(),
    level,
    component,
    message,
  });
}

/**
 * Fungsi logging dasar
 * @param {string} message - Pesan log
 * @param {any} data - Data tambahan (opsional)
 * @returns {void}
 */
export function log(message, data = null) {
  if (!DEBUG_CONFIG.enabled) {
    console.log(`[LOG] ${message}`, data || "");
    return;
  }

  console.log(`[LOG] ${message}`, data || "");
  addToDebugPanel(message, "log", getCallerComponent());
}

/**
 * Fungsi logging informasi
 * @param {string} message - Pesan info
 * @param {any} data - Data tambahan (opsional)
 * @returns {void}
 */
export function info(message, data = null) {
  if (!DEBUG_CONFIG.enabled) {
    console.info(`[INFO] ${message}`, data || "");
    return;
  }

  console.info(`[INFO] ${message}`, data || "");
  addToDebugPanel(message, "info", getCallerComponent());
}

/**
 * Fungsi logging peringatan
 * @param {string} message - Pesan peringatan
 * @param {any} data - Data tambahan (opsional)
 * @returns {void}
 */
export function warn(message, data = null) {
  if (!DEBUG_CONFIG.enabled) {
    console.warn(`[WARN] ${message}`, data || "");
    return;
  }

  console.warn(`[WARN] ${message}`, data || "");
  addToDebugPanel(message, "warn", getCallerComponent());
}

/**
 * Fungsi logging error
 * @param {string} message - Pesan error
 * @param {any} data - Data tambahan (opsional)
 * @returns {void}
 */
export function error(message, data = null) {
  if (!DEBUG_CONFIG.enabled) {
    console.error(`[ERROR] ${message}`, data || "");
    return;
  }

  console.error(`[ERROR] ${message}`, data || "");
  addToDebugPanel(message, "error", getCallerComponent());
}

/**
 * Fungsi tracing untuk debugging detail
 * @param {string} message - Pesan trace
 * @param {any} data - Data tambahan (opsional)
 * @returns {void}
 */
export function trace(message, data = null) {
  if (!DEBUG_CONFIG.enabled) {
    console.trace(`[TRACE] ${message}`, data || "");
    return;
  }

  console.trace(`[TRACE] ${message}`, data || "");
  addToDebugPanel(
    `${message} (lihat konsol untuk trace)`,
    "log",
    getCallerComponent()
  );
}

/**
 * Mendapatkan nama komponen pemanggil dari stack trace
 * @returns {string} Nama komponen
 */
function getCallerComponent() {
  try {
    const error = new Error();
    const stack = error.stack.split("\n");

    // Cari baris stack yang berisi komponen
    for (let i = 3; i < stack.length; i++) {
      const line = stack[i];
      if (line.includes("/components/")) {
        const match = line.match(/\/([^\/]+)\.js/);
        if (match && match[1]) {
          return match[1];
        }
      }
    }

    return "Unknown";
  } catch {
    return "Global";
  }
}

/**
 * Mengaktifkan atau menonaktifkan debug
 * @param {boolean} enabled - Status enabled
 * @returns {void}
 */
export function setDebugEnabled(enabled) {
  DEBUG_CONFIG.enabled = enabled;
  const debugPanel = document.querySelector('[data-component="debug"]');

  if (debugPanel) {
    if (enabled) {
      debugPanel.style.display = DebugState.panelVisible ? "block" : "none";
      console.log(
        "✅ Debug panel diaktifkan. Gunakan Ctrl+Shift+D untuk toggle visibility."
      );
    } else {
      debugPanel.style.display = "none";
      console.log("❌ Debug panel dinonaktifkan.");
    }
  }

  info(`Debug ${enabled ? "diaktifkan" : "dinonaktifkan"}`);
}

/**
 * Mendapatkan log history
 * @returns {Array} Array log history
 */
export function getLogHistory() {
  return [...DebugState.logs];
}

/**
 * Membersihkan log history
 * @returns {void}
 */
export function clearLogs() {
  DebugState.logs = [];
  const debugContent = document.getElementById("debug-content");
  if (debugContent) {
    debugContent.innerHTML = "";
  }
  info("Logs dibersihkan");
}

// Ekspor konfigurasi untuk modul lain
export { DEBUG_CONFIG };
