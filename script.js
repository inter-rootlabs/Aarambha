const header = document.querySelector("[data-header]");
const nav = document.querySelector("[data-nav]");
const navToggle = document.querySelector("[data-nav-toggle]");
const consultForm = document.querySelector("[data-consult-form]");
const revealElements = document.querySelectorAll(".reveal");
const sections = document.querySelectorAll("main [id]");
const navLinks = document.querySelectorAll('.main-nav a[href^="#"]');

document.body.classList.add("animations-ready");

const updateHeader = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 12);
};

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

navToggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("is-open");
  document.body.classList.toggle("nav-open", isOpen);
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

nav.addEventListener("click", (event) => {
  if (event.target.tagName !== "A") return;
  nav.classList.remove("is-open");
  document.body.classList.remove("nav-open");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Open menu");
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

revealElements.forEach((element) => {
  const delay = element.dataset.revealDelay || 0;
  element.style.transitionDelay = `${delay}ms`;
  const rect = element.getBoundingClientRect();
  if (rect.top < window.innerHeight * 1.1) {
    element.classList.add("is-visible");
  }
  revealObserver.observe(element);
});

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        navLinks.forEach((link) => link.classList.remove("nav-active"));
        const active = document.querySelector(`.main-nav a[href="#${entry.target.id}"]`);
        if (active) active.classList.add("nav-active");
      }
    });
  },
  { rootMargin: "-40% 0px -50% 0px", threshold: 0 }
);

sections.forEach((section) => sectionObserver.observe(section));

consultForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = new FormData(consultForm);
  const name = form.get("name")?.toString().trim();
  const phone = form.get("phone")?.toString().trim();
  const service = form.get("service")?.toString().trim();
  const message = form.get("message")?.toString().trim();

  const text = [
    "Hello Aarambha, I would like to schedule a consultation.",
    `Name: ${name}`,
    `Phone: ${phone}`,
    `Service needed: ${service}`,
    message ? `Message: ${message}` : ""
  ]
    .filter(Boolean)
    .join("\n");

  window.open(`https://wa.me/919986382106?text=${encodeURIComponent(text)}`, "_blank", "noopener");
});
