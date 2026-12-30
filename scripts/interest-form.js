// scripts/interest-form.js
(() => {
  const STORAGE_KEY = "interest_submissions_v1";

  const form = document.querySelector(".interest-form");
  if (!form) return;

  // Suppress native browser popups so custom inline messages control feedback.
  form.setAttribute("novalidate", "");

  const nameInput = form.querySelector("#name");
  const emailInput = form.querySelector("#email");
  const phoneInput = form.querySelector("#phone");
  const interestSelect = form.querySelector("#interest");

  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE_PATTERN = /^[+]?[\d\s().-]{7,20}$/;

  function readSubmissions() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveSubmission(entry) {
    try {
      const submissions = readSubmissions();
      submissions.push(entry);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
      return true;
    } catch {
      return false;
    }
  }

  function getErrorElement(input) {
    const group = input.closest(".form-group");
    if (!group) return null;

    let errorEl = group.querySelector(".field-error");
    if (!errorEl) {
      errorEl = document.createElement("p");
      errorEl.className = "field-error";
      errorEl.id = `${input.id}-error`;
      errorEl.setAttribute("role", "alert");
      input.insertAdjacentElement("afterend", errorEl);
    }
    return errorEl;
  }

  function setFieldError(input, message) {
    if (!input) return;
    const errorEl = getErrorElement(input);
    input.setAttribute("aria-invalid", "true");
    if (errorEl) {
      input.setAttribute("aria-describedby", errorEl.id);
      errorEl.textContent = message;
    }
  }

  function clearFieldError(input) {
    if (!input) return;
    const group = input.closest(".form-group");
    input.removeAttribute("aria-invalid");
    input.removeAttribute("aria-describedby");
    group?.querySelector(".field-error")?.remove();
  }

  function showConfirmation(message) {
    let statusEl = form.querySelector(".form-status");
    if (!statusEl) {
      statusEl = document.createElement("p");
      statusEl.className = "form-status callout-box";
      statusEl.setAttribute("role", "status");
      statusEl.setAttribute("aria-live", "polite");
      form.querySelector("fieldset")?.appendChild(statusEl);
    }
    statusEl.textContent = message;
  }

  function clearConfirmation() {
    form.querySelector(".form-status")?.remove();
  }

  function validateName() {
    if (!nameInput) return true;
    const value = nameInput.value.trim();

    if (!value) {
      setFieldError(nameInput, "Please enter your full name.");
      return false;
    }
    if (value.length < 2) {
      setFieldError(nameInput, "Name must be at least 2 characters long.");
      return false;
    }

    clearFieldError(nameInput);
    return true;
  }

  function validateEmail() {
    if (!emailInput) return true;
    const value = emailInput.value.trim();

    if (!value) {
      setFieldError(emailInput, "Please enter your email address.");
      return false;
    }
    if (!EMAIL_PATTERN.test(value)) {
      setFieldError(
        emailInput,
        "Please enter a valid email address (for example, jane@example.com)."
      );
      return false;
    }

    clearFieldError(emailInput);
    return true;
  }

  function validatePhone() {
    if (!phoneInput) return true;
    const value = phoneInput.value.trim();

    // Phone is optional; only validate if the user entered something.
    if (!value) {
      clearFieldError(phoneInput);
      return true;
    }

    const digitCount = (value.match(/\d/g) || []).length;
    if (!PHONE_PATTERN.test(value) || digitCount < 7) {
      setFieldError(
        phoneInput,
        "Please enter a valid phone number with at least 7 digits."
      );
      return false;
    }

    clearFieldError(phoneInput);
    return true;
  }

  function validateForm() {
    const nameValid = validateName();
    const emailValid = validateEmail();
    const phoneValid = validatePhone();
    return {
      isValid: nameValid && emailValid && phoneValid,
      firstInvalid: !nameValid
        ? nameInput
        : !emailValid
          ? emailInput
          : !phoneValid
            ? phoneInput
            : null,
    };
  }

  const bindings = [
    [nameInput, validateName],
    [emailInput, validateEmail],
    [phoneInput, validatePhone],
  ];

  for (const [input, validator] of bindings) {
    if (!input) continue;

    input.addEventListener("blur", () => {
      if (input.dataset.touched === "true") {
        validator();
      }
    });

    input.addEventListener("input", () => {
      input.dataset.touched = "true";
      clearConfirmation();
      if (input.getAttribute("aria-invalid") === "true") {
        validator();
      }
    });
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    nameInput && (nameInput.dataset.touched = "true");
    emailInput && (emailInput.dataset.touched = "true");
    phoneInput && (phoneInput.dataset.touched = "true");

    const { isValid, firstInvalid } = validateForm();
    if (!isValid) {
      firstInvalid?.focus();
      return;
    }

    const submission = {
      name: nameInput?.value.trim() || "",
      email: emailInput?.value.trim() || "",
      phone: phoneInput?.value.trim() || "",
      interest: interestSelect?.value || "",
      submittedAt: new Date().toISOString(),
    };

    saveSubmission(submission);

    form.reset();
    [nameInput, emailInput, phoneInput].forEach((input) => {
      if (!input) return;
      delete input.dataset.touched;
      clearFieldError(input);
    });

    showConfirmation("Thank you! Your interest has been submitted.");
  });
})();