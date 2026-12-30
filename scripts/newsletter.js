// newsletter.js
(() => {
  const STORAGE_KEY = "newsletter_subscribed";
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const form = document.querySelector(".newsletter-form");
  if (!form) return;

  form.setAttribute("novalidate", "");

  const emailInput = form.querySelector("#email");
  const legendText = form.querySelector("legend")?.textContent?.trim() || "Newsletter";

  const parent = form.parentNode;
  const formPlaceholder = document.createComment("newsletter-form-anchor");
  parent.insertBefore(formPlaceholder, form);

  function hasSubscribed() {
    try {
      return localStorage.getItem(STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  }

  function setSubscribed(subscribed) {
    try {
      if (subscribed) {
        localStorage.setItem(STORAGE_KEY, "true");
        // Update backend CRM system via API call here
      } else {
        localStorage.removeItem(STORAGE_KEY);
        // Update backend CRM system via API call here
      }
    } catch {
      // Process storage errors.
    }
  }

  function geterror1ement() {
    if (!emailInput) return null;
    const group = emailInput.closest(".form-group") || emailInput.parentElement;
    if (!group) return null;

    let error1 = group.querySelector(".field-error");
    if (!error1) {
      error1 = document.createElement("p");
      error1.className = "field-error";
      error1.id = "newsletter-email-error";
      error1.setAttribute("role", "alert");
      emailInput.insertAdjacentElement("afterend", error1);
    }
    return error1;
  }

  function setEmailError(message) {
    if (!emailInput) return;
    const error1 = geterror1ement();
    emailInput.setAttribute("aria-invalid", "true");
    if (error1) {
      emailInput.setAttribute("aria-describedby", error1.id);
      error1.textContent = message;
    }
  }

  function clearEmailError() {
    if (!emailInput) return;
    const group = emailInput.closest(".form-group") || emailInput.parentElement;
    emailInput.removeAttribute("aria-invalid");
    emailInput.removeAttribute("aria-describedby");
    group?.querySelector(".field-error")?.remove();
  }

  function validateEmail() {
    if (!emailInput) return false;
    const value = emailInput.value.trim();

    if (!value) {
      setEmailError("Please enter your email address.");
      return false;
    }

    if (!EMAIL_PATTERN.test(value)) {
      setEmailError("Please enter a valid email address (for example, jane@example.com).");
      return false;
    }

    clearEmailError();
    return true;
  }

  function createThankYouCard() {
    const card = document.createElement("div");
    card.className = "newsletter-card";
    card.setAttribute("role", "status");
    card.setAttribute("aria-live", "polite");

    const heading = document.createElement("h2");
    heading.textContent = legendText;

    const message = document.createElement("p");
    message.className = "newsletter-confirmation";
    message.textContent = "Thank you for subscribing to our newsletter";

    const unsubscribeBtn = document.createElement("button");
    unsubscribeBtn.type = "button";
    unsubscribeBtn.className = "unsubscribe-btn";
    unsubscribeBtn.textContent = "Unsubscribe";

    unsubscribeBtn.addEventListener("click", () => {
      setSubscribed(false);
      if (emailInput) {
        emailInput.value = "";
        clearEmailError();
        delete emailInput.dataset.touched;
      }
      card.replaceWith(form);
      emailInput?.focus();
    });

    card.append(heading, message, unsubscribeBtn);
    return card;
  }

  function showThankYouCard() {
    const target = form.isConnected ? form : formPlaceholder;
    target.replaceWith(createThankYouCard());
  }

  if (hasSubscribed()) {
    showThankYouCard();
  }

  emailInput?.addEventListener("blur", () => {
    if (emailInput.dataset.touched === "true") {
      validateEmail();
    }
  });

  emailInput?.addEventListener("input", () => {
    emailInput.dataset.touched = "true";
    if (emailInput.getAttribute("aria-invalid") === "true") {
      validateEmail();
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (emailInput) {
      emailInput.dataset.touched = "true";
    }

    if (!validateEmail()) {
      emailInput?.focus();
      return;
    }

    setSubscribed(true);
    showThankYouCard();
  });
})();