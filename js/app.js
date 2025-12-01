/**
 * app.js - Entry point utama aplikasi
 * Mengimpor dan menginisialisasi semua modul komponen
 */

// Import modul komponen
import {
  initDebug,
  log,
  error,
  warn,
  info,
  trace,
  setDebugEnabled,
} from "./components/util/debug.js";
import { initNavigation } from "./components/nav.js";
import { initProjects } from "./components/projects.js";
import { initContact } from "./components/contact.js";

// Variabel global untuk state aplikasi
const App = {
  isInitialized: false,
  components: {},
  performance: {},
  debugEnabled: false, // Default debug disabled
};

/**
 * Inisialisasi aplikasi utama
 * @returns {void}
 */
function initApp() {
  log("Memulai inisialisasi aplikasi...");

  // Catat waktu mulai inisialisasi
  const startTime = performance.now();

  try {
    // Inisialisasi panel debug (tapi default disabled)
    initDebug();
    setDebugEnabled(App.debugEnabled);
    info("Panel debug diinisialisasi (default: disabled)");

    // Inisialisasi komponen navigasi
    App.components.nav = initNavigation();
    info("Navigasi diinisialisasi");

    // Inisialisasi komponen proyek
    App.components.projects = initProjects();
    info("Komponen proyek diinisialisasi");

    // Inisialisasi komponen kontak
    App.components.contact = initContact();
    info("Komponen kontak diinisialisasi");

    // Setup event listener global
    setupGlobalEvents();
    info("Event listener global diatur");

    // Tandai aplikasi sebagai terinisialisasi
    App.isInitialized = true;

    // Catat waktu selesai inisialisasi
    const endTime = performance.now();
    App.performance.initTime = endTime - startTime;

    // Tampilkan ringkasan performa
    showPerformanceSummary();

    log(
      `Aplikasi berhasil diinisialisasi dalam ${App.performance.initTime.toFixed(
        2
      )}ms`
    );

    // Tampilkan petunjuk debug panel
    console.log(`
    ====================================
    DEBUG PANEL INFORMATION
    ====================================
    Panel debug saat ini dalam keadaan DISABLED secara default.
    
    Untuk mengaktifkan debug panel, buka console dan ketik:
    App.enableDebug()
    
    Atau tekan Ctrl+Shift+D di halaman ini.
    
    Fitur debug panel:
    - Melihat log real-time dari semua komponen
    - Monitoring performa aplikasi
    - Debugging error dan warning
    ====================================
    `);
  } catch (err) {
    error("Gagal menginisialisasi aplikasi:", err);
    handleInitError(err);
  }
}

/**
 * Mengatur event listener global
 * @returns {void}
 */
function setupGlobalEvents() {
  // Handle error global
  window.addEventListener("error", (event) => {
    error(`Error global: ${event.message}`, {
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
    });
  });

  // Handle unhandled promise rejection
  window.addEventListener("unhandledrejection", (event) => {
    error("Promise rejection tidak tertangani:", event.reason);
  });

  // Handle load event
  window.addEventListener("load", () => {
    const loadTime = performance.now();
    App.performance.loadTime = loadTime;
    info(`Halaman selesai dimuat dalam ${loadTime.toFixed(2)}ms`);

    // Tampilkan performance metrics di console
    if (performance.memory) {
      console.log("Memory Usage:", {
        used: `${(performance.memory.usedJSHeapSize / 1048576).toFixed(2)} MB`,
        total: `${(performance.memory.totalJSHeapSize / 1048576).toFixed(
          2
        )} MB`,
        limit: `${(performance.memory.jsHeapSizeLimit / 1048576).toFixed(
          2
        )} MB`,
      });
    }
  });

  // Handle visibility change
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      info("Halaman tidak terlihat (background)");
    } else {
      info("Halaman terlihat (foreground)");
    }
  });
}

/**
 * Menampilkan ringkasan performa
 * @returns {void}
 */
function showPerformanceSummary() {
  const perfSummary = `
    Ringkasan Performa:
    - Waktu inisialisasi: ${App.performance.initTime?.toFixed(2) || "N/A"}ms
    - Waktu load: ${App.performance.loadTime?.toFixed(2) || "N/A"}ms
    - Memory used: ${
      performance.memory
        ? (performance.memory.usedJSHeapSize / 1048576).toFixed(2) + "MB"
        : "N/A"
    }
    - JSDK heap size: ${
      performance.memory
        ? (performance.memory.jsHeapSizeLimit / 1048576).toFixed(2) + "MB"
        : "N/A"
    }
  `;

  info(perfSummary);
}

/**
 * Menangani error selama inisialisasi
 * @param {Error} err - Error object
 * @returns {void}
 */
function handleInitError(err) {
  // Tampilkan pesan error kepada pengguna
  const errorMessage = `
    Maaf, terjadi masalah saat memuat halaman.
    Silakan refresh halaman atau coba lagi nanti.
    Error: ${err.message}
  `;

  // Buat elemen error overlay
  const errorOverlay = document.createElement("div");
  errorOverlay.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0,0,0,0.8);
    color: white;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    z-index: 9999;
    padding: 2rem;
    text-align: center;
    font-family: system-ui, sans-serif;
  `;

  errorOverlay.innerHTML = `
    <h2 style="color: #ef4444; margin-bottom: 1rem;">Terjadi Kesalahan</h2>
    <p style="margin-bottom: 2rem;">${errorMessage}</p>
    <button onclick="window.location.reload()" style="
      padding: 0.75rem 1.5rem;
      background: #3b82f6;
      color: white;
      border: none;
      border-radius: 0.5rem;
      cursor: pointer;
      font-size: 1rem;
    ">Refresh Halaman</button>
  `;

  document.body.appendChild(errorOverlay);
}

/**
 * Mengaktifkan debug panel
 * @returns {void}
 */
function enableDebug() {
  App.debugEnabled = true;
  setDebugEnabled(true);
  info("Debug panel diaktifkan");
  console.log(
    "Debug panel telah diaktifkan. Panel akan muncul di pojok kanan bawah."
  );
}

/**
 * Menonaktifkan debug panel
 * @returns {void}
 */
function disableDebug() {
  App.debugEnabled = false;
  setDebugEnabled(false);
  info("Debug panel dinonaktifkan");
}

/**
 * Fungsi utilitas untuk memeriksa status inisialisasi
 * @returns {boolean} Status inisialisasi
 */
export function isAppInitialized() {
  return App.isInitialized;
}

/**
 * Fungsi utilitas untuk mendapatkan performa aplikasi
 * @returns {Object} Data performa
 */
export function getAppPerformance() {
  return { ...App.performance };
}

// Inisialisasi aplikasi ketika DOM siap
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}

// Ekspor untuk penggunaan global (jika diperlukan)
window.App = {
  ...App,
  enableDebug,
  disableDebug,
  isAppInitialized,
  getAppPerformance,
};
