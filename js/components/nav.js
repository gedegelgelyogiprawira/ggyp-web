/**
 * nav.js - Modul navigasi dan menu
 * Mengatur perilaku navigasi, menu hamburger, dan smooth scroll
 */

import { log, info, warn, error } from "./util/debug.js";

// State navigasi
const NavState = {
  isInitialized: false,
  isMobileMenuOpen: false,
  currentSection: "home",
  scrollInProgress: false,
};

/**
 * Inisialisasi modul navigasi
 * @returns {Object} API publik modul navigasi
 */
export function initNavigation() {
  if (NavState.isInitialized) {
    warn("Navigasi sudah diinisialisasi");
    return getNavAPI();
  }

  try {
    log("Menginisialisasi navigasi...");

    // Setup event listeners
    setupNavEvents();

    // Setup intersection observer untuk section aktif
    setupSectionObserver();

    // Setup smooth scroll
    setupSmoothScroll();

    NavState.isInitialized = true;
    info("Modul navigasi diinisialisasi");

    return getNavAPI();
  } catch (err) {
    error("Gagal menginisialisasi navigasi:", err);
    throw err;
  }
}

/**
 * Mengatur event listeners untuk navigasi
 * @returns {void}
 */
function setupNavEvents() {
  const hamburger = document.querySelector(".hamburger");
  const navMenu = document.querySelector(".nav-menu");
  const navLinks = document.querySelectorAll(".nav-link");

  // Hamburger menu toggle
  if (hamburger) {
    hamburger.addEventListener("click", toggleMobileMenu);
    log("Hamburger menu event listener ditambahkan");
  }

  // Nav link clicks
  navLinks.forEach((link) => {
    link.addEventListener("click", handleNavLinkClick);
  });
  log(`${navLinks.length} nav link event listeners ditambahkan`);

  // Close mobile menu ketika klik di luar
  document.addEventListener("click", (e) => {
    if (
      NavState.isMobileMenuOpen &&
      !navMenu.contains(e.target) &&
      !hamburger.contains(e.target)
    ) {
      closeMobileMenu();
    }
  });

  // Handle escape key untuk menutup mobile menu
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && NavState.isMobileMenuOpen) {
      closeMobileMenu();
    }
  });

  // Handle resize - tutup mobile menu di desktop
  window.addEventListener("resize", handleResize);
}

/**
 * Mengatur intersection observer untuk melacak section aktif
 * @returns {void}
 */
function setupSectionObserver() {
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".nav-link");

  const observerOptions = {
    root: null,
    rootMargin: "-20% 0px -70% 0px",
    threshold: 0,
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const sectionId = entry.target.id;
        updateActiveNavLink(sectionId);
        NavState.currentSection = sectionId;
        log(`Section aktif: ${sectionId}`);
      }
    });
  }, observerOptions);

  sections.forEach((section) => {
    observer.observe(section);
  });

  log(`Intersection observer diatur untuk ${sections.length} sections`);
}

/**
 * Mengatur smooth scroll untuk anchor links
 * @returns {void}
 */
function setupSmoothScroll() {
  // CSS sudah mengatur scroll-behavior: smooth
  // Tambahkan fallback untuk browser yang tidak mendukung
  if (!("scrollBehavior" in document.documentElement.style)) {
    log("Menggunakan polyfill smooth scroll");
    setupSmoothScrollPolyfill();
  }
}

/**
 * Polyfill smooth scroll untuk browser lama
 * @returns {void}
 */
function setupSmoothScrollPolyfill() {
  const navLinks = document.querySelectorAll('a[href^="#"]');

  navLinks.forEach((link) => {
    link.addEventListener("click", function (e) {
      const href = this.getAttribute("href");

      if (href === "#") return;

      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();

        const targetPosition = target.offsetTop - 80; // Offset untuk header fixed
        const startPosition = window.pageYOffset;
        const distance = targetPosition - startPosition;
        const duration = 800;
        let start = null;

        NavState.scrollInProgress = true;

        function animation(currentTime) {
          if (start === null) start = currentTime;
          const timeElapsed = currentTime - start;
          const run = ease(timeElapsed, startPosition, distance, duration);
          window.scrollTo(0, run);

          if (timeElapsed < duration) {
            requestAnimationFrame(animation);
          } else {
            NavState.scrollInProgress = false;
            // Update URL hash tanpa trigger scroll
            history.replaceState(null, null, href);
          }
        }

        function ease(t, b, c, d) {
          t /= d / 2;
          if (t < 1) return (c / 2) * t * t + b;
          t--;
          return (-c / 2) * (t * (t - 2) - 1) + b;
        }

        requestAnimationFrame(animation);
      }
    });
  });
}

/**
 * Menangani klik pada nav link
 * @param {Event} e - Event object
 * @returns {void}
 */
function handleNavLinkClick(e) {
  const href = this.getAttribute("href");

  if (href.startsWith("#")) {
    e.preventDefault();

    // Tutup mobile menu jika terbuka
    if (NavState.isMobileMenuOpen) {
      closeMobileMenu();
    }

    // Scroll ke section target
    const targetSection = document.querySelector(href);
    if (targetSection) {
      log(`Navigasi ke: ${href}`);
      targetSection.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });

      // Update URL
      history.pushState(null, null, href);
    }
  }
}

/**
 * Mengtoggle mobile menu
 * @returns {void}
 */
function toggleMobileMenu() {
  if (NavState.isMobileMenuOpen) {
    closeMobileMenu();
  } else {
    openMobileMenu();
  }
}

/**
 * Membuka mobile menu
 * @returns {void}
 */
function openMobileMenu() {
  const navMenu = document.querySelector(".nav-menu");
  const hamburger = document.querySelector(".hamburger");

  if (!navMenu || !hamburger) return;

  navMenu.classList.add("active");
  hamburger.setAttribute("aria-expanded", "true");
  NavState.isMobileMenuOpen = true;

  // Trap focus dalam menu
  trapFocus(navMenu);

  log("Mobile menu dibuka");
}

/**
 * Menutup mobile menu
 * @returns {void}
 */
function closeMobileMenu() {
  const navMenu = document.querySelector(".nav-menu");
  const hamburger = document.querySelector(".hamburger");

  if (!navMenu || !hamburger) return;

  navMenu.classList.remove("active");
  hamburger.setAttribute("aria-expanded", "false");
  NavState.isMobileMenuOpen = false;

  log("Mobile menu ditutup");
}

/**
 * Memerangkap fokus dalam elemen (untuk aksesibilitas)
 * @param {HTMLElement} element - Elemen untuk memerangkap fokus
 * @returns {void}
 */
function trapFocus(element) {
  const focusableElements = element.querySelectorAll(
    'a[href], button, textarea, input, select, [tabindex]:not([tabindex="-1"])'
  );

  if (focusableElements.length === 0) return;

  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];

  element.addEventListener("keydown", function (e) {
    if (e.key === "Tab") {
      if (e.shiftKey) {
        // Shift + Tab
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        // Tab
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    }
  });

  firstElement.focus();
}

/**
 * Memperbarui nav link aktif berdasarkan section yang terlihat
 * @param {string} activeSectionId - ID section yang aktif
 * @returns {void}
 */
function updateActiveNavLink(activeSectionId) {
  const navLinks = document.querySelectorAll(".nav-link");

  navLinks.forEach((link) => {
    const href = link.getAttribute("href");
    if (href === `#${activeSectionId}`) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    } else {
      link.classList.remove("active");
      link.removeAttribute("aria-current");
    }
  });
}

/**
 * Menangani event resize window
 * @returns {void}
 */
function handleResize() {
  if (window.innerWidth > 768 && NavState.isMobileMenuOpen) {
    closeMobileMenu();
  }
}

/**
 * Mendapatkan API publik untuk modul navigasi
 * @returns {Object} API publik
 */
function getNavAPI() {
  return {
    // Getter untuk state
    getState: () => ({ ...NavState }),

    // Method untuk kontrol manual
    openMobileMenu,
    closeMobileMenu,
    toggleMobileMenu,

    // Method untuk navigasi programmatic
    navigateTo: (sectionId) => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        history.pushState(null, null, `#${sectionId}`);
        return true;
      }
      return false;
    },

    // Method untuk mendapatkan section aktif
    getCurrentSection: () => NavState.currentSection,
  };
}
