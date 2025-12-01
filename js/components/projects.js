/**
 * contact.js - Modul untuk form kontak dan validasi
 * Mengatur validasi form, pengiriman, dan feedback pengguna
 */

import { log, info, warn, error } from "./util/debug.js";

// State modul kontak
const ContactState = {
  isInitialized: false,
  formSubmissions: 0,
  lastSubmission: null,
  isSubmitting: false,
};

// Konfigurasi validasi
const VALIDATION_RULES = {
  name: {
    required: true,
    minLength: 2,
    maxLength: 50,
    pattern: /^[a-zA-Z\s]+$/,
  },
  email: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  subject: {
    required: true,
    minLength: 5,
    maxLength: 100,
  },
  message: {
    required: true,
    minLength: 10,
    maxLength: 1000,
  },
};

/**
 * Inisialisasi modul kontak
 * @returns {Object} API publik modul kontak
 */
export function initContact() {
  if (ContactState.isInitialized) {
    warn("Modul kontak sudah diinisialisasi");
    return getContactAPI();
  }

  try {
    log("Menginisialisasi modul kontak...");

    // Setup form event listeners
    setupContactForm();

    // Setup input validation
    setupInputValidation();

    ContactState.isInitialized = true;
    info("Modul kontak diinisialisasi");

    return getContactAPI();
  } catch (err) {
    error("Gagal menginisialisasi modul kontak:", err);
    throw err;
  }
}

/**
 * Mengatur event listeners untuk form kontak
 * @returns {void}
 */
function setupContactForm() {
  const contactForm = document.getElementById("contact-form");

  if (!contactForm) {
    warn("Form kontak tidak ditemukan");
    return;
  }

  // Submit event
  contactForm.addEventListener("submit", handleFormSubmit);

  // Input events untuk real-time validation
  const inputs = contactForm.querySelectorAll("input, textarea");
  inputs.forEach((input) => {
    input.addEventListener("blur", validateField);
    input.addEventListener("input", clearFieldError);
  });

  log("Event listeners form kontak diatur");
}

/**
 * Mengatur validasi input
 * @returns {void}
 */
function setupInputValidation() {
  // Tambahkan ARIA attributes untuk aksesibilitas
  const form = document.getElementById("contact-form");
  const inputs = form.querySelectorAll("input, textarea");

  inputs.forEach((input) => {
    const rules = VALIDATION_RULES[input.name];
    if (rules) {
      if (rules.required) {
        input.setAttribute("aria-required", "true");
      }
      if (rules.minLength) {
        input.setAttribute("minlength", rules.minLength);
      }
      if (rules.maxLength) {
        input.setAttribute("maxlength", rules.maxLength);
      }
    }
  });
}

/**
 * Menangani submit form
 * @param {Event} e - Event object
 * @returns {void}
 */
function handleFormSubmit(e) {
  e.preventDefault();

  if (ContactState.isSubmitting) {
    warn("Form sedang dalam proses pengiriman");
    showFormMessage("Sedang mengirim pesan...", "info");
    return;
  }

  const form = e.target;
  const formData = new FormData(form);

  // Validasi semua field
  const isValid = validateForm(form);

  if (!isValid) {
    error("Validasi form gagal");
    showFormMessage("Tolong perbaiki error di form sebelum mengirim.", "error");
    return;
  }

  // Mulai proses pengiriman
  ContactState.isSubmitting = true;
  ContactState.formSubmissions++;
  ContactState.lastSubmission = new Date().toISOString();

  log(`Memproses pengiriman form ke-${ContactState.formSubmissions}`);

  // Tampilkan loading state
  setFormLoadingState(true);
  showFormMessage("Mengirim pesan Anda...", "info");

  // Simulasikan pengiriman form
  simulateFormSubmission(formData)
    .then((response) => {
      info("Form berhasil dikirim:", response);
      showFormMessage(
        "✅ Pesan Anda berhasil dikirim! Saya akan membalas secepatnya melalui email.",
        "success"
      );
      form.reset();

      // Tampilkan konfirmasi tambahan
      setTimeout(() => {
        showFormMessage(
          "📧 Balasan biasanya dikirim dalam 1-2 hari kerja. Terima kasih!",
          "info"
        );
      }, 3000);
    })
    .catch((err) => {
      error("Gagal mengirim form:", err);
      showFormMessage(
        "❌ Maaf, terjadi error saat mengirim pesan. Silakan coba lagi atau hubungi via email langsung.",
        "error"
      );
    })
    .finally(() => {
      ContactState.isSubmitting = false;
      setFormLoadingState(false);
    });
}

/**
 * Memvalidasi seluruh form
 * @param {HTMLFormElement} form - Elemen form
 * @returns {boolean} Status validasi
 */
function validateForm(form) {
  const inputs = form.querySelectorAll("input, textarea");
  let isValid = true;

  inputs.forEach((input) => {
    const fieldValid = validateField.bind(input)();
    if (!fieldValid) {
      isValid = false;
    }
  });

  return isValid;
}

/**
 * Memvalidasi field individual
 * @returns {boolean} Status validasi field
 */
function validateField() {
  const input = this;
  const value = input.value.trim();
  const rules = VALIDATION_RULES[input.name];

  if (!rules) return true;

  let isValid = true;
  let errorMessage = "";

  // Check required
  if (rules.required && !value) {
    isValid = false;
    errorMessage = "Field ini wajib diisi";
  }

  // Check min length
  if (isValid && rules.minLength && value.length < rules.minLength) {
    isValid = false;
    errorMessage = `Minimal ${rules.minLength} karakter`;
  }

  // Check max length
  if (isValid && rules.maxLength && value.length > rules.maxLength) {
    isValid = false;
    errorMessage = `Maksimal ${rules.maxLength} karakter`;
  }

  // Check pattern
  if (isValid && rules.pattern && !rules.pattern.test(value)) {
    isValid = false;
    errorMessage = "Format tidak valid";
  }

  // Update UI berdasarkan validasi
  if (!isValid) {
    showFieldError(input, errorMessage);
  } else {
    clearFieldError.bind(input)();
  }

  return isValid;
}

/**
 * Menampilkan error pada field
 * @param {HTMLElement} input - Elemen input
 * @param {string} message - Pesan error
 * @returns {void}
 */
function showFieldError(input, message) {
  // Hapus error sebelumnya
  clearFieldError.bind(input)();

  // Tambahkan class error
  input.classList.add("error");

  // Buat elemen error message
  const errorElement = document.createElement("div");
  errorElement.className = "field-error";
  errorElement.textContent = message;
  errorElement.style.cssText = `
    color: #ef4444;
    font-size: 0.875rem;
    margin-top: 0.25rem;
  `;

  // Tambahkan setelah input
  input.parentNode.appendChild(errorElement);

  // Set ARIA attributes
  input.setAttribute("aria-invalid", "true");
  input.setAttribute("aria-describedby", `error-${input.name}`);
  errorElement.id = `error-${input.name}`;
}

/**
 * Menghapus error dari field
 * @returns {void}
 */
function clearFieldError() {
  const input = this;

  // Hapus class error
  input.classList.remove("error");

  // Hapus elemen error message
  const existingError = input.parentNode.querySelector(".field-error");
  if (existingError) {
    existingError.remove();
  }

  // Hapus ARIA attributes
  input.removeAttribute("aria-invalid");
  input.removeAttribute("aria-describedby");
}

/**
 * Menampilkan pesan form global
 * @param {string} message - Pesan yang akan ditampilkan
 * @param {string} type - Tipe pesan (success, error, info)
 * @returns {void}
 */
function showFormMessage(message, type = "info") {
  const messagesContainer = document.getElementById("form-messages");
  if (!messagesContainer) return;

  // Hapus pesan sebelumnya
  messagesContainer.innerHTML = "";

  // Buat elemen pesan baru
  const messageElement = document.createElement("div");
  messageElement.className = `form-message ${type}-message`;
  messageElement.textContent = message;

  // Tambahkan ke container
  messagesContainer.appendChild(messageElement);

  // Auto-hide untuk pesan success dan info setelah 7 detik
  if (type === "success" || type === "info") {
    setTimeout(() => {
      if (messagesContainer.contains(messageElement)) {
        messageElement.remove();
      }
    }, 7000);
  }

  log(`Pesan form ditampilkan: ${message} (${type})`);
}

/**
 * Mengatur loading state form
 * @param {boolean} isLoading - Status loading
 * @returns {void}
 */
function setFormLoadingState(isLoading) {
  const form = document.getElementById("contact-form");
  const submitButton = form.querySelector('button[type="submit"]');

  if (isLoading) {
    submitButton.disabled = true;
    submitButton.textContent = "Mengirim...";
    submitButton.classList.add("loading");
    form.style.pointerEvents = "none";
  } else {
    submitButton.disabled = false;
    submitButton.textContent = "Kirim Pesan";
    submitButton.classList.remove("loading");
    form.style.pointerEvents = "auto";
  }
}

/**
 * Mensimulasikan pengiriman form
 * @param {FormData} formData - Data form
 * @returns {Promise} Promise pengiriman form
 */
function simulateFormSubmission(formData) {
  return new Promise((resolve, reject) => {
    // Simulasi delay network
    const delay = Math.random() * 2000 + 1000;

    setTimeout(() => {
      // Simulasi 90% success rate
      if (Math.random() > 0.1) {
        resolve({
          status: "success",
          message: "Form submitted successfully",
          timestamp: new Date().toISOString(),
          data: Object.fromEntries(formData),
        });
      } else {
        reject(new Error("Network error or server unavailable"));
      }
    }, delay);
  });
}

/**
 * Mendapatkan API publik untuk modul kontak
 * @returns {Object} API publik
 */
function getContactAPI() {
  return {
    // Getter untuk state
    getState: () => ({ ...ContactState }),

    // Method untuk validasi manual
    validateField: (fieldName) => {
      const input = document.querySelector(`[name="${fieldName}"]`);
      if (input) {
        return validateField.bind(input)();
      }
      return false;
    },

    // Method untuk submit manual
    submitForm: () => {
      const form = document.getElementById("contact-form");
      if (form) {
        const event = new Event("submit", { cancelable: true });
        return form.dispatchEvent(event);
      }
      return false;
    },

    // Method untuk reset form
    resetForm: () => {
      const form = document.getElementById("contact-form");
      if (form) {
        form.reset();
        // Hapus semua error
        const inputs = form.querySelectorAll("input, textarea");
        inputs.forEach((input) => clearFieldError.bind(input)());
        const messagesContainer = document.getElementById("form-messages");
        if (messagesContainer) messagesContainer.innerHTML = "";
        info("Form di-reset");
      }
    },
  };
}
