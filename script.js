/**
 * ASM Chicken Centre — Main Interactive Script
 * ============================================================================
 * LATER UPDATES (Edit the variables below easily):
 * 1. FSSAI_NUMBER: Enter your 14-digit licence number (e.g., "12423000000000").
 *    Leave "" to hide it completely.
 * 2. INSTAGRAM_URL & FACEBOOK_URL: Paste full profile links.
 *    Leave "" to hide the icon(s) completely.
 * 3. GOOGLE_REVIEWS_URL: Paste your Google Maps reviews link.
 *    Leave "" to hide the "See more reviews on Google Maps" button.
 * 4. REVIEWS: Add more customer review objects to the array below.
 * ============================================================================
 */

const FSSAI_NUMBER = "";
const INSTAGRAM_URL = "";
const FACEBOOK_URL = "";
const GOOGLE_REVIEWS_URL = "";

const REVIEWS = [
  {
    name: "Chan Basha",
    rating: 5,
    textKey: "review1Text",
    text: "Good at quantity and quality. Quality as best as the rate of it.",
  },
  {
    name: "Syed123",
    rating: 5,
    text: "good quality and also good quantity . Nothing bad everything is good . This is the good shop for buying . it worth it.",
  },
  {
    name: "Arshad Asm",
    rating: 5,
    text: "such a good shop with good quantity and also with the highest quality meat and everything . Really loved it",
  },
];

const WHATSAPP_NUMBER = "919952395634";
const LANG_STORAGE_KEY = "asm_chicken_lang";
const SLIDE_INTERVAL_MS = 4500;

// Menu keys paired with their translation keys for dynamic rate & WhatsApp formatting
const MENU_ITEMS = [
  { rateKey: "live-chicken", titleKey: "itemLiveTitle", isEgg: false },
  { rateKey: "with-skin", titleKey: "itemWithSkinTitle", isEgg: false },
  { rateKey: "skinless", titleKey: "itemSkinlessTitle", isEgg: false },
  { rateKey: "boneless", titleKey: "itemBonelessTitle", isEgg: false },
  { rateKey: "chicken-legs", titleKey: "itemLegsTitle", isEgg: false },
  { rateKey: "chicken-wings", titleKey: "itemWingsTitle", isEgg: false },
  { rateKey: "eggs", titleKey: "itemEggsTitle", isEgg: true },
];

let currentLang = "en";

/* Mark JS ready so reveal animations degrade safely if scripts don't run */
document.documentElement.classList.add("js-ready");

/**
 * Safely read/write preferred language in localStorage using try/catch.
 */
function getSavedLanguage() {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved && window.ASM_TRANSLATIONS && window.ASM_TRANSLATIONS[saved]) {
      return saved;
    }
  } catch (err) {
    // localStorage unavailable (e.g., strict privacy mode or file:// restriction)
  }
  return "en";
}

function saveLanguage(lang) {
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch (err) {
    // Ignore storage errors gracefully
  }
}

/**
 * Look up translation key in active language, falling back to English.
 */
function t(key, lang = currentLang) {
  const dict = window.ASM_TRANSLATIONS || {};
  const active = dict[lang] || dict.en || {};
  const fallback = dict.en || {};
  if (Object.prototype.hasOwnProperty.call(active, key) && active[key] !== "") {
    return active[key];
  }
  if (Object.prototype.hasOwnProperty.call(fallback, key)) {
    return fallback[key];
  }
  return "";
}

/**
 * Format a single item's rate string cleanly based on rates.js and active language.
 */
function formatRateText(rateKey, isEgg, lang = currentLang) {
  const rates = window.ASM_RATES || {};
  const rawValue =
    typeof rates[rateKey] === "string" ? rates[rateKey].trim() : "";

  if (!rawValue) {
    return t("priceAsk", lang);
  }

  const prefix = t("pricePrefix", lang);
  const withRupee = rawValue.startsWith("₹") ? rawValue : `₹${rawValue}`;

  if (isEgg) {
    return `${prefix} ${withRupee}`;
  }

  const perKg = t("perKg", lang);
  const alreadyHasUnit = rawValue.includes("/");
  return alreadyHasUnit
    ? `${prefix} ${withRupee}`
    : `${prefix} ${withRupee}${perKg}`;
}

/**
 * Populate menu card prices and WhatsApp order links for the active language.
 */
function updateMenuPricesAndLinks(lang = currentLang) {
  MENU_ITEMS.forEach((item) => {
    const priceEl = document.querySelector(`[data-rate-key="${item.rateKey}"]`);
    if (priceEl) {
      priceEl.textContent = formatRateText(item.rateKey, item.isEgg, lang);
    }

    const orderBtn = document.querySelector(
      `[data-order-item="${item.titleKey}"]`,
    );
    if (orderBtn) {
      const itemName = t(item.titleKey, lang);
      const message = `${t("whatsappOrderPrefix", lang)} ${itemName}`;
      orderBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    }
  });

  // Update generic Hero, Contact, and Floating WhatsApp links
  const genericMsg = t("whatsappHeroMsg", lang);
  const genericHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(genericMsg)}`;
  document.querySelectorAll(".js-wa-hero").forEach((el) => {
    el.href = genericHref;
  });

  const floatingWa = document.getElementById("floating-whatsapp");
  if (floatingWa) {
    floatingWa.setAttribute("aria-label", t("floatingWhatsappLabel", lang));
  }
}

/**
 * Populate top scrolling "Today's rates" strip, or hide if all rates are empty.
 */
function updateRatesStrip(lang = currentLang) {
  const strip = document.getElementById("rates-strip");
  const track = document.getElementById("rates-track");
  if (!strip || !track) return;

  const rates = window.ASM_RATES || {};
  const filledItems = MENU_ITEMS.filter((item) => {
    const val =
      typeof rates[item.rateKey] === "string" ? rates[item.rateKey].trim() : "";
    return val !== "";
  });

  if (filledItems.length === 0) {
    strip.hidden = true;
    track.innerHTML = "";
    return;
  }

  const chipsHtml = filledItems
    .map((item) => {
      const title = t(item.titleKey, lang);
      const raw = rates[item.rateKey].trim();
      const withRupee = raw.startsWith("₹") ? raw : `₹${raw}`;
      const displayPrice =
        item.isEgg || raw.includes("/")
          ? withRupee
          : `${withRupee}${t("perKg", lang)}`;
      return `<span class="rate-chip"><span>${escapeHtml(title)}:</span> <strong>${escapeHtml(displayPrice)}</strong></span>`;
    })
    .join("");

  track.innerHTML = chipsHtml + chipsHtml;
  strip.hidden = false;
}

/**
 * Render customer reviews from the REVIEWS array.
 */
function renderReviews(lang = currentLang) {
  const grid = document.getElementById("reviews-grid");
  if (!grid) return;

  const starSvg = `<svg class="review-star" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>`;

  grid.innerHTML = REVIEWS.map((review) => {
    const starsCount = Math.max(1, Math.min(5, Number(review.rating) || 5));
    const stars = starSvg.repeat(starsCount);
    const quoteText = review.textKey
      ? t(review.textKey, lang) || review.text
      : review.text;
    const verifiedLabel = t("verifiedCustomer", lang);

    return `
      <article class="review-card">
        <div class="review-stars" aria-label="${starsCount} out of 5 stars">${stars}</div>
        <p class="review-quote">“${escapeHtml(quoteText)}”</p>
        <div class="review-author">
          <span class="review-author-name">${escapeHtml(review.name)}</span>
          <span class="review-verified">${escapeHtml(verifiedLabel)}</span>
        </div>
      </article>
    `;
  }).join("");

  const reviewsWrap = document.getElementById("google-reviews-wrap");
  const reviewsLink = document.getElementById("google-reviews-link");
  const cleanUrl =
    typeof GOOGLE_REVIEWS_URL === "string" ? GOOGLE_REVIEWS_URL.trim() : "";

  if (reviewsWrap && reviewsLink) {
    if (cleanUrl) {
      reviewsLink.href = cleanUrl;
      reviewsWrap.hidden = false;
    } else {
      reviewsWrap.hidden = true;
    }
  }
}

/**
 * Render FSSAI licence number and Instagram/Facebook links if configured.
 */
function updateFooterExtras(lang = currentLang) {
  const fssaiEl = document.getElementById("fssai-container");
  const cleanFssai =
    typeof FSSAI_NUMBER === "string" ? FSSAI_NUMBER.trim() : "";
  if (fssaiEl) {
    if (cleanFssai) {
      fssaiEl.textContent = `${t("fssaiPrefix", lang)} ${cleanFssai}`;
      fssaiEl.hidden = false;
    } else {
      fssaiEl.textContent = "";
      fssaiEl.hidden = true;
    }
  }

  const socialWrap = document.getElementById("social-links");
  const igEl = document.getElementById("instagram-link");
  const fbEl = document.getElementById("facebook-link");
  const cleanIg = typeof INSTAGRAM_URL === "string" ? INSTAGRAM_URL.trim() : "";
  const cleanFb = typeof FACEBOOK_URL === "string" ? FACEBOOK_URL.trim() : "";

  if (igEl) {
    if (cleanIg) {
      igEl.href = cleanIg;
      igEl.hidden = false;
    } else {
      igEl.hidden = true;
    }
  }

  if (fbEl) {
    if (cleanFb) {
      fbEl.href = cleanFb;
      fbEl.hidden = false;
    } else {
      fbEl.hidden = true;
    }
  }

  if (socialWrap) {
    socialWrap.hidden = !cleanIg && !cleanFb;
  }
}

/**
 * Calculate live Open/Closed status in India Standard Time (UTC+05:30).
 * Shop hours: every day, 4:00 am (240 mins) to 3:30 pm (930 mins).
 */
function updateOpenStatus(lang = currentLang) {
  const badge = document.getElementById("open-status-badge");
  if (!badge) return;

  const now = new Date();
  const istMillis = now.getTime() + 330 * 60 * 1000;
  const istDate = new Date(istMillis);
  const istMinutes = istDate.getUTCHours() * 60 + istDate.getUTCMinutes();

  const isOpen = istMinutes >= 240 && istMinutes < 930;

  badge.classList.toggle("status-open", isOpen);
  badge.classList.toggle("status-closed", !isOpen);

  const textEl = badge.querySelector(".status-text");
  if (textEl) {
    const key = isOpen ? "openNow" : "closedNow";
    textEl.setAttribute("data-i18n", key);
    textEl.textContent = t(key, lang);
  }
}

/**
 * Apply translations to all [data-i18n], [data-i18n-alt], and [data-i18n-aria] elements.
 */
function applyLanguage(lang) {
  const validLang =
    window.ASM_TRANSLATIONS && window.ASM_TRANSLATIONS[lang] ? lang : "en";
  currentLang = validLang;

  document.documentElement.lang = validLang;
  document.title = t("pageTitle", validLang);

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    const translated = t(key, validLang);
    if (translated) {
      el.textContent = translated;
    }
  });

  document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
    const key = el.getAttribute("data-i18n-alt");
    const translated = t(key, validLang);
    if (translated) {
      el.setAttribute("alt", translated);
    }
  });

  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    const key = el.getAttribute("data-i18n-aria");
    const translated = t(key, validLang);
    if (translated) {
      el.setAttribute("aria-label", translated);
    }
  });

  const menuToggle = document.getElementById("menu-toggle");
  if (menuToggle) {
    menuToggle.setAttribute("aria-label", t("menuToggleLabel", validLang));
  }

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    const active = btn.getAttribute("data-lang") === validLang;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  });

  updateOpenStatus(validLang);
  updateMenuPricesAndLinks(validLang);
  updateRatesStrip(validLang);
  renderReviews(validLang);
  updateFooterExtras(validLang);
  saveLanguage(validLang);
}

/**
 * Hero Banner Slider: auto-play, arrows, dots, keyboard navigation, touch swipe, and pause on hover/touch.
 */
function setupHeroSlider() {
  const slider = document.getElementById("hero-slider");
  const track = document.getElementById("slider-track");
  const prevBtn = document.getElementById("slider-prev");
  const nextBtn = document.getElementById("slider-next");
  const dots = Array.from(document.querySelectorAll(".slider-dot"));
  const slides = track ? Array.from(track.querySelectorAll(".hero-slide")) : [];

  if (!slider || !track || slides.length === 0) return;

  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  let activeIndex = 0;
  let timerId = null;
  let touchStartX = 0;
  let touchStartY = 0;

  function goToSlide(index) {
    const total = slides.length;
    activeIndex = ((index % total) + total) % total;
    track.style.transform = `translateX(-${activeIndex * 100}%)`;

    slides.forEach((slide, i) => {
      slide.setAttribute("aria-hidden", i === activeIndex ? "false" : "true");
    });

    dots.forEach((dot, i) => {
      const isCurrent = i === activeIndex;
      dot.classList.toggle("is-active", isCurrent);
      dot.setAttribute("aria-pressed", isCurrent ? "true" : "false");
    });
  }

  function stopAutoPlay() {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function startAutoPlay() {
    if (prefersReduced || timerId !== null) return;
    timerId = window.setInterval(() => {
      goToSlide(activeIndex + 1);
    }, SLIDE_INTERVAL_MS);
  }

  function restartAutoPlay() {
    stopAutoPlay();
    startAutoPlay();
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", () => {
      goToSlide(activeIndex - 1);
      restartAutoPlay();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      goToSlide(activeIndex + 1);
      restartAutoPlay();
    });
  }

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      goToSlide(index);
      restartAutoPlay();
    });
  });

  // Pause on hover or keyboard focus inside the slider
  slider.addEventListener("mouseenter", stopAutoPlay);
  slider.addEventListener("mouseleave", startAutoPlay);
  slider.addEventListener("focusin", stopAutoPlay);
  slider.addEventListener("focusout", startAutoPlay);

  // Keyboard Left/Right arrow support when focused inside slider
  slider.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goToSlide(activeIndex - 1);
      restartAutoPlay();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goToSlide(activeIndex + 1);
      restartAutoPlay();
    }
  });

  // Mobile swipe & pause on touch
  slider.addEventListener(
    "touchstart",
    (event) => {
      stopAutoPlay();
      if (event.touches && event.touches.length === 1) {
        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
      }
    },
    { passive: true },
  );

  slider.addEventListener(
    "touchend",
    (event) => {
      if (event.changedTouches && event.changedTouches.length === 1) {
        const dx = event.changedTouches[0].clientX - touchStartX;
        const dy = event.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
          goToSlide(dx < 0 ? activeIndex + 1 : activeIndex - 1);
        }
      }
      startAutoPlay();
    },
    { passive: true },
  );

  goToSlide(0);
  startAutoPlay();
}

/**
 * Sticky navbar shadow when scrolling down.
 */
function setupStickyShadow() {
  const header = document.querySelector(".site-header");
  if (!header) return;

  function onScroll() {
    header.classList.toggle("is-scrolled", window.scrollY > 10);
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

/**
 * Mobile hamburger menu setup: opens/closes drawer and closes when a link is tapped.
 */
function setupMobileMenu() {
  const toggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("primary-nav");
  if (!toggle || !nav) return;

  function setMenuOpen(open) {
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    nav.classList.toggle("is-open", open);
  }

  toggle.addEventListener("click", () => {
    const isExpanded = toggle.getAttribute("aria-expanded") === "true";
    setMenuOpen(!isExpanded);
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      setMenuOpen(false);
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setMenuOpen(false);
      toggle.focus();
    }
  });
}

/**
 * Count-up animation for "20+ years" when About section enters the viewport.
 */
function setupYearsCounter() {
  const counterEl = document.getElementById("years-counter");
  const aboutSection = document.getElementById("about");
  if (!counterEl || !aboutSection) return;

  const target = Number(counterEl.getAttribute("data-target")) || 20;
  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (prefersReduced || !("IntersectionObserver" in window)) {
    counterEl.textContent = `${target}+`;
    return;
  }

  let hasAnimated = false;
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !hasAnimated) {
          hasAnimated = true;
          const duration = 900;
          const startTime = performance.now();

          function step(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const currentVal = Math.max(1, Math.round(progress * target));
            counterEl.textContent = `${currentVal}+`;
            if (progress < 1) {
              window.requestAnimationFrame(step);
            } else {
              counterEl.textContent = `${target}+`;
            }
          }

          window.requestAnimationFrame(step);
          observer.unobserve(aboutSection);
        }
      });
    },
    { threshold: 0.25 },
  );

  observer.observe(aboutSection);
}

/**
 * Fade-in reveal for sections as they scroll into view.
 */
function setupSectionReveal() {
  const revealEls = document.querySelectorAll(".reveal");
  const prefersReduced = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  if (prefersReduced || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 },
  );

  revealEls.forEach((el) => observer.observe(el));
}

/**
 * Escape HTML special characters for safe template rendering.
 */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

document.addEventListener("DOMContentLoaded", () => {
  setupStickyShadow();
  setupMobileMenu();
  setupHeroSlider();
  setupSectionReveal();
  setupYearsCounter();

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const chosen = btn.getAttribute("data-lang");
      if (chosen) {
        applyLanguage(chosen);
      }
    });
  });

  const initialLang = getSavedLanguage();
  applyLanguage(initialLang);

  // Keep live Open/Closed status accurate every minute
  window.setInterval(() => {
    updateOpenStatus(currentLang);
  }, 60000);
});
