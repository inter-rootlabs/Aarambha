/* ════════════════════════════════════════
   AARAMBHA — Site JavaScript
   Senior Care | Physio | Rehab
   ════════════════════════════════════════ */

(function () {
  "use strict";

  // ── Enable animations ──
  document.body.classList.add("animations-ready");

  // ── Header scroll behavior ──
  const header = document.querySelector("[data-header]");
  if (header) {
    const updateHeader = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 80);
    };
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
  }

  // ── Mobile navigation ──
  const nav = document.querySelector("[data-nav]");
  const navToggle = document.querySelector("[data-nav-toggle]");

  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      document.body.classList.toggle("nav-open", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    });

    // Close nav when clicking links
    nav.addEventListener("click", (e) => {
      if (e.target.tagName === "A") {
        nav.classList.remove("is-open");
        document.body.classList.remove("nav-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Open menu");
      }
    });

    // Close on Escape
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        document.body.classList.remove("nav-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Open menu");
        navToggle.focus();
      }
    });
  }

  // ── Scroll reveal ──
  const revealElements = document.querySelectorAll(".reveal");
  if (revealElements.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = entry.target.dataset.revealDelay || 0;
            entry.target.style.transitionDelay = `${delay}ms`;
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealElements.forEach((el) => {
      // Immediately reveal elements already in viewport on load
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.95) {
        el.classList.add("is-visible");
      } else {
        revealObserver.observe(el);
      }
    });
  }

  // ── Animated stat counters ──
  const counters = document.querySelectorAll("[data-counter]");
  if (counters.length > 0) {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            const target = parseInt(el.dataset.counter, 10);
            const suffix = el.dataset.suffix || "+";
            let current = 0;
            const duration = 2000;
            const step = Math.max(1, Math.floor(target / (duration / 16)));
            const startTime = performance.now();

            function updateCounter(timestamp) {
              const elapsed = timestamp - startTime;
              const progress = Math.min(elapsed / duration, 1);
              // Ease out quad
              const eased = 1 - (1 - progress) * (1 - progress);
              current = Math.round(eased * target);
              el.textContent = current + suffix;

              if (progress < 1) {
                requestAnimationFrame(updateCounter);
              } else {
                el.textContent = target + suffix;
              }
            }

            requestAnimationFrame(updateCounter);
            counterObserver.unobserve(el);
          }
        });
      },
      { threshold: 0.5 }
    );

    counters.forEach((c) => counterObserver.observe(c));
  }

  // ── Testimonial carousel ──
  const carousel = document.querySelector("[data-carousel]");
  if (carousel) {
    const track = carousel.querySelector("[data-carousel-track]");
    const slides = track.querySelectorAll(".testimonial-slide");
    const prevBtn = carousel.querySelector("[data-carousel-prev]");
    const nextBtn = carousel.querySelector("[data-carousel-next]");
    const dotsContainer = carousel.querySelector("[data-carousel-dots]");
    const dots = dotsContainer ? dotsContainer.querySelectorAll(".carousel-dot") : [];
    let currentIndex = 0;
    let autoplayTimer;

    function goToSlide(index) {
      if (index < 0) index = slides.length - 1;
      if (index >= slides.length) index = 0;
      currentIndex = index;
      track.style.transform = `translateX(-${currentIndex * 100}%)`;

      dots.forEach((dot, i) => {
        dot.classList.toggle("active", i === currentIndex);
      });
    }

    function startAutoplay() {
      stopAutoplay();
      autoplayTimer = setInterval(() => goToSlide(currentIndex + 1), 5000);
    }

    function stopAutoplay() {
      if (autoplayTimer) clearInterval(autoplayTimer);
    }

    if (prevBtn) prevBtn.addEventListener("click", () => { goToSlide(currentIndex - 1); startAutoplay(); });
    if (nextBtn) nextBtn.addEventListener("click", () => { goToSlide(currentIndex + 1); startAutoplay(); });

    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        goToSlide(parseInt(dot.dataset.slide, 10));
        startAutoplay();
      });
    });

    // Pause on hover
    carousel.addEventListener("mouseenter", stopAutoplay);
    carousel.addEventListener("mouseleave", startAutoplay);

    // Touch/swipe support
    let touchStartX = 0;
    let touchEndX = 0;

    track.addEventListener("touchstart", (e) => {
      touchStartX = e.changedTouches[0].screenX;
      stopAutoplay();
    }, { passive: true });

    track.addEventListener("touchend", (e) => {
      touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) goToSlide(currentIndex + 1);
        else goToSlide(currentIndex - 1);
      }
      startAutoplay();
    }, { passive: true });

    startAutoplay();
  }

  // ── CTA inline form (WhatsApp redirect) ──
  const ctaForm = document.querySelector("[data-cta-form]");
  if (ctaForm) {
    ctaForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(ctaForm);
      const name = fd.get("name")?.toString().trim();
      const phone = fd.get("phone")?.toString().trim();
      const service = fd.get("service")?.toString().trim();

      if (!name || !phone || !service) return;

      const text = [
        "Hello Aarambha, I would like to schedule a consultation.",
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Service needed: ${service}`
      ].join("\n");

      window.open(
        `https://wa.me/919986382106?text=${encodeURIComponent(text)}`,
        "_blank",
        "noopener"
      );
    });
  }

  // ── Consultation form (contact page) ──
  const consultForm = document.querySelector("[data-consult-form]");
  if (consultForm) {
    consultForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(consultForm);
      const name = fd.get("name")?.toString().trim();
      const phone = fd.get("phone")?.toString().trim();
      const service = fd.get("service")?.toString().trim();
      const message = fd.get("message")?.toString().trim();

      const text = [
        "Hello Aarambha, I would like to schedule a consultation.",
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Service needed: ${service}`,
        message ? `Message: ${message}` : ""
      ].filter(Boolean).join("\n");

      window.open(
        `https://wa.me/919986382106?text=${encodeURIComponent(text)}`,
        "_blank",
        "noopener"
      );
    });
  }

  // ── Scroll to top ──
  const scrollTopBtn = document.querySelector("[data-scroll-top]");
  if (scrollTopBtn) {
    window.addEventListener("scroll", () => {
      scrollTopBtn.classList.toggle("visible", window.scrollY > 400);
    }, { passive: true });

    scrollTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  // ── FAQ Accordion ──
  const accordionItems = document.querySelectorAll(".accordion-item");
  accordionItems.forEach((item) => {
    const trigger = item.querySelector(".accordion-trigger");
    if (trigger) {
      trigger.addEventListener("click", () => {
        const isOpen = item.classList.contains("open");

        // Close all in the same parent
        const parent = item.parentElement;
        if (parent) {
          parent.querySelectorAll(".accordion-item.open").forEach((openItem) => {
            openItem.classList.remove("open");
            const btn = openItem.querySelector(".accordion-trigger");
            if (btn) btn.setAttribute("aria-expanded", "false");
          });
        }

        if (!isOpen) {
          item.classList.add("open");
          trigger.setAttribute("aria-expanded", "true");
        }
      });
    }
  });

  // ── Team filter ──
  const filterBtns = document.querySelectorAll(".filter-btn");
  const teamCards = document.querySelectorAll(".team-card");

  if (filterBtns.length > 0 && teamCards.length > 0) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        const filter = btn.dataset.filter;
        teamCards.forEach((card) => {
          if (filter === "all" || card.dataset.category === filter) {
            card.style.display = "";
            card.style.opacity = "0";
            card.style.transform = "translateY(12px)";
            requestAnimationFrame(() => {
              card.style.transition = "opacity 300ms ease, transform 300ms ease";
              card.style.opacity = "1";
              card.style.transform = "translateY(0)";
            });
          } else {
            card.style.display = "none";
          }
        });
      });
    });
  }

  // ── Multi-step appointment form ──
  const appointmentForm = document.querySelector("[data-appointment-form]");
  if (appointmentForm) {
    const steps = appointmentForm.querySelectorAll(".form-step");
    const stepCircles = document.querySelectorAll(".step-circle");
    const stepLines = document.querySelectorAll(".step-line");
    const nextBtns = appointmentForm.querySelectorAll("[data-step-next]");
    const prevBtns = appointmentForm.querySelectorAll("[data-step-prev]");
    let currentStep = 0;

    function showStep(index) {
      steps.forEach((step, i) => {
        step.classList.toggle("active", i === index);
      });

      stepCircles.forEach((circle, i) => {
        circle.classList.remove("active", "completed");
        if (i < index) circle.classList.add("completed");
        if (i === index) circle.classList.add("active");
      });

      stepLines.forEach((line, i) => {
        line.classList.toggle("completed", i < index);
      });

      currentStep = index;

      // Auto-save to localStorage
      saveFormData();
    }

    function validateStep(index) {
      const step = steps[index];
      const required = step.querySelectorAll("[required]");
      let valid = true;

      required.forEach((input) => {
        input.classList.remove("error");
        const errorEl = input.parentElement.querySelector(".form-error");

        if (!input.value.trim()) {
          input.classList.add("error");
          if (errorEl) errorEl.style.display = "block";
          valid = false;
        } else {
          if (errorEl) errorEl.style.display = "none";
        }
      });

      return valid;
    }

    function saveFormData() {
      const fd = new FormData(appointmentForm);
      const data = {};
      for (const [key, value] of fd.entries()) {
        data[key] = value;
      }
      try {
        localStorage.setItem("aarambha_appointment", JSON.stringify(data));
      } catch (e) { /* localStorage not available */ }
    }

    function loadFormData() {
      try {
        const data = JSON.parse(localStorage.getItem("aarambha_appointment"));
        if (data) {
          Object.entries(data).forEach(([key, value]) => {
            const input = appointmentForm.querySelector(`[name="${key}"]`);
            if (input) {
              if (input.type === "radio") {
                const radio = appointmentForm.querySelector(`[name="${key}"][value="${value}"]`);
                if (radio) radio.checked = true;
              } else {
                input.value = value;
              }
            }
          });
        }
      } catch (e) { /* localStorage not available */ }
    }

    nextBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (validateStep(currentStep) && currentStep < steps.length - 1) {
          showStep(currentStep + 1);
        }
      });
    });

    prevBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (currentStep > 0) {
          showStep(currentStep - 1);
        }
      });
    });

    // Submit handler
    appointmentForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validateStep(currentStep)) return;

      const fd = new FormData(appointmentForm);
      const patientType = fd.get("patient_type") || "New";
      const name = fd.get("name")?.toString().trim();
      const phone = fd.get("phone")?.toString().trim();
      const email = fd.get("email")?.toString().trim();
      const service = fd.get("service")?.toString().trim();
      const date = fd.get("preferred_date")?.toString().trim();
      const time = fd.get("preferred_time")?.toString().trim();
      const doctor = fd.get("doctor_preference")?.toString().trim();
      const summary = fd.get("medical_summary")?.toString().trim();

      const text = [
        "Hello Aarambha, I would like to book an appointment.",
        `Patient Type: ${patientType}`,
        `Name: ${name}`,
        `Phone: ${phone}`,
        email ? `Email: ${email}` : "",
        `Service: ${service}`,
        date ? `Preferred Date: ${date}` : "",
        time ? `Preferred Time: ${time}` : "",
        doctor ? `Doctor Preference: ${doctor}` : "",
        summary ? `Medical Summary: ${summary}` : ""
      ].filter(Boolean).join("\n");

      window.open(
        `https://wa.me/919986382106?text=${encodeURIComponent(text)}`,
        "_blank",
        "noopener"
      );

      // Show confirmation step
      if (steps.length > currentStep + 1) {
        showStep(steps.length - 1);
      }

      // Clear saved data
      try { localStorage.removeItem("aarambha_appointment"); } catch (e) { }
    });

    // Load saved data on init
    loadFormData();
    showStep(0);
  }

  // ── Gallery Lightbox ──
  const galleryItems = document.querySelectorAll(".gallery-item");
  const lightbox = document.querySelector(".lightbox");

  if (galleryItems.length > 0 && lightbox) {
    const lightboxImg = lightbox.querySelector("img");
    const lightboxClose = lightbox.querySelector(".lightbox-close");

    galleryItems.forEach((item) => {
      item.addEventListener("click", () => {
        const img = item.querySelector("img");
        if (img && lightboxImg) {
          lightboxImg.src = img.src;
          lightboxImg.alt = img.alt;
          lightbox.classList.add("open");
          document.body.style.overflow = "hidden";
        }
      });
    });

    function closeLightbox() {
      lightbox.classList.remove("open");
      document.body.style.overflow = "";
    }

    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);

    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lightbox.classList.contains("open")) {
        closeLightbox();
      }
    });
  }

  // ── Blog search filter ──
  const blogSearch = document.querySelector("[data-blog-search]");
  const blogCards = document.querySelectorAll(".blog-card[data-searchable]");

  if (blogSearch && blogCards.length > 0) {
    blogSearch.addEventListener("input", () => {
      const query = blogSearch.value.toLowerCase().trim();
      blogCards.forEach((card) => {
        const text = card.textContent.toLowerCase();
        card.style.display = text.includes(query) ? "" : "none";
      });
    });
  }

  // ── Blog category filter ──
  const categoryBtns = document.querySelectorAll("[data-category-filter]");
  if (categoryBtns.length > 0 && blogCards.length > 0) {
    categoryBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        categoryBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        const cat = btn.dataset.categoryFilter;
        blogCards.forEach((card) => {
          if (cat === "all" || card.dataset.category === cat) {
            card.style.display = "";
          } else {
            card.style.display = "none";
          }
        });
      });
    });
  }

  // ── Real-time form validation ──
  document.querySelectorAll(".form-input, .form-select, .form-textarea").forEach((input) => {
    input.addEventListener("blur", () => {
      if (input.hasAttribute("required") && !input.value.trim()) {
        input.classList.add("error");
      } else {
        input.classList.remove("error");
      }
    });

    input.addEventListener("input", () => {
      if (input.value.trim()) {
        input.classList.remove("error");
        const errorEl = input.parentElement?.querySelector(".form-error");
        if (errorEl) errorEl.style.display = "none";
      }
    });
  });

  // ── Newsletter form ──
  document.querySelectorAll(".footer-newsletter").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = form.querySelector("input");
      if (input && input.value.trim()) {
        const btn = form.querySelector("button");
        if (btn) {
          btn.textContent = "Subscribed!";
          btn.style.background = "#27AE60";
          input.value = "";
          setTimeout(() => {
            btn.textContent = "Subscribe";
            btn.style.background = "";
          }, 3000);
        }
      }
    });
  });

})();
