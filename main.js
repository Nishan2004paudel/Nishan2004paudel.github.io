// DOM Elements
const menuToggle = document.getElementById("menu-toggle");
const navMenu = document.getElementById("nav-menu");
const header = document.querySelector("header");
const scrollTop = document.getElementById("scroll-top");
const navLinks = document.querySelectorAll(".nav-link");
const tabBtns = document.querySelectorAll(".tab-btn");
const sections = document.querySelectorAll("section");
const contactForm = document.getElementById("contact-form");

// Toggle the mobile menu and keep its expanded state accessible.
function setMenuOpen(open) {
  menuToggle.classList.toggle("active", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  navMenu.classList.toggle("active", open);
}

menuToggle.addEventListener("click", () => {
  setMenuOpen(!navMenu.classList.contains("active"));
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => setMenuOpen(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navMenu.classList.contains("active")) {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

// Close the drawer when the user moves on to the rest of the page.
function closeOutsideMenu(event) {
  if (navMenu.classList.contains("active") &&
      !navMenu.contains(event.target) && !menuToggle.contains(event.target)) {
    setMenuOpen(false);
  }
}

document.addEventListener("focusin", closeOutsideMenu);
document.addEventListener("click", closeOutsideMenu);
window.matchMedia("(max-width: 1080px)").addEventListener("change", () => {
  setMenuOpen(false);
});

let hashUpdateTimer;

function updateNavigation(event) {
  if (window.scrollY > 50) {
    header.classList.add("scrolled");
    scrollTop.classList.add("visible");
  } else {
    header.classList.remove("scrolled");
    scrollTop.classList.remove("visible");
  }

  // On tall screens the last section may never reach the fixed header.
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  let current = sections[0].id;
  sections.forEach((section) => {
    if (window.scrollY >= Math.min(section.offsetTop - 100, maxScroll - 1)) {
      current = section.id;
    }
  });

  navLinks.forEach((link) => {
    const active = link.hash === "#" + current;
    if (link.classList.contains("active") === active) return;
    link.classList.toggle("active", active);
    if (active) {
      link.setAttribute("aria-current", "location");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  // Preserve incoming deep links and skip sections passed during smooth scrolling.
  if (!event) return;
  clearTimeout(hashUpdateTimer);
  const previousHash = location.hash;
  const nextHash = "#" + current;
  if (previousHash === nextHash || (!previousHash && current === "home")) return;

  hashUpdateTimer = setTimeout(() => {
    if (location.hash === previousHash) {
      history.replaceState(history.state, "", nextHash);
    }
  }, 120);
}

window.addEventListener("scroll", updateNavigation, { passive: true });
window.addEventListener("resize", updateNavigation);
updateNavigation();

// Tabs functionality
tabBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabBtns.forEach((tab) => {
      const selected = tab === btn;
      tab.classList.toggle("active", selected);
      tab.setAttribute("aria-pressed", String(selected));
      const pane = document.getElementById(tab.getAttribute("aria-controls"));
      pane.classList.toggle("active", selected);
    });
  });
});

// Keep the message until Formspree confirms delivery.
const submitButton = contactForm.querySelector('button[type="submit"]');
const formStatus = document.getElementById("form-status");
const emailInput = document.getElementById("email");
const emailError = document.getElementById("email-error");

emailInput.addEventListener("invalid", () => {
  emailInput.setAttribute("aria-invalid", "true");
  emailError.textContent = emailInput.validity.valueMissing
    ? "Email is required."
    : "Please enter a valid email address.";
});

emailInput.addEventListener("input", () => {
  emailInput.removeAttribute("aria-invalid");
  emailError.textContent = "";
});

contactForm.addEventListener("input", () => {
  formStatus.textContent = "";
});

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (submitButton.disabled) return;

  const data = new FormData(contactForm);
  const label = submitButton.innerHTML;
  submitButton.disabled = true;
  submitButton.innerHTML = '<ion-icon name="hourglass-outline"></ion-icon> Sending...';
  formStatus.textContent = "";

  try {
    const response = await fetch(contactForm.action, {
      method: contactForm.method,
      body: data,
      headers: { Accept: "application/json" },
    });
    if (response.ok) {
      // Don't discard edits made while the request was in flight.
      const current = new FormData(contactForm);
      if ([...data].every(([name, value]) => current.get(name) === value)) {
        contactForm.reset();
      }
      formStatus.textContent = "Thank you for contacting me! I will get back to you soon.";
    } else {
      const result = await response.json().catch(() => null);
      formStatus.textContent = result?.error || "Could not send your message. Please try again or email me directly.";
    }
  } catch {
    formStatus.textContent = "Could not confirm delivery. Please check your connection or email me directly.";
  } finally {
    submitButton.innerHTML = label;
    submitButton.disabled = false;
  }
});
