// newsletter.js
(() => {
  const STORAGE_KEY = "newsletter_subscribed_v1";

  const form = document.querySelector(".newsletter-form");
  if (!form) return;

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

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!emailInput || !emailInput.checkValidity()) {
      emailInput?.reportValidity();
      return;
    }

    setSubscribed(true);
    showThankYouCard();
  });
})();