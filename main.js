/* ============================================================
   Лендинг преподавателя иностранных языков — интерактивность
   ============================================================ */
(() => {
  "use strict";

  const root = document.documentElement;
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. Переключение темы ---------- */
  const themeToggle = document.getElementById("themeToggle");
  const THEME_KEY = "language-school-theme";

  function applyTheme(theme) {
    root.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#0a0e1a" : "#f5f7fc");
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Переключить на светлую тему" : "Переключить на тёмную тему"
      );
    }
  }

  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem(THEME_KEY);
  } catch (e) {
    /* localStorage может быть недоступен */
  }
  applyTheme(savedTheme === "light" || savedTheme === "dark" ? savedTheme : "dark");

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch (e) {
        /* игнорируем */
      }
    });
  }

  /* ---------- 2. Шапка и мобильное меню ---------- */
  const header = document.getElementById("header");
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");

  function closeMenu() {
    if (!nav || !burger) return;
    nav.classList.remove("open");
    burger.classList.remove("open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Открыть меню");
    document.body.classList.remove("no-scroll");
  }

  if (burger && nav) {
    burger.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      burger.classList.toggle("open", isOpen);
      burger.setAttribute("aria-expanded", String(isOpen));
      burger.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
      document.body.classList.toggle("no-scroll", isOpen && window.innerWidth <= 960);
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (event) => {
      if (!nav.classList.contains("open")) return;
      if (!nav.contains(event.target) && !burger.contains(event.target)) closeMenu();
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 960) closeMenu();
    });
  }

  /* ---------- 3. Прокрутка: шапка, активный пункт, кнопка «наверх» ---------- */
  const navLinks = Array.from(document.querySelectorAll(".nav__link"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);
  const toTop = document.getElementById("toTop");

  function onScroll() {
    const scrollY = window.scrollY || window.pageYOffset;

    if (header) header.classList.toggle("scrolled", scrollY > 12);
    if (toTop) toTop.classList.toggle("show", scrollY > 560);

    const offset = 140;
    let currentId = sections.length ? sections[0].id : "";
    sections.forEach((section) => {
      if (section.offsetTop - offset <= scrollY) currentId = section.id;
    });

    // У самого низа страницы всегда подсвечиваем «Отзывы» (последний пункт меню)
    if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 4 && sections.length) {
      currentId = sections[sections.length - 1].id;
    }

    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === "#" + currentId);
    });
  }

  let scrollTicking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      window.requestAnimationFrame(() => {
        onScroll();
        scrollTicking = false;
      });
    },
    { passive: true }
  );
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- 4. Появление блоков при прокрутке ---------- */
  const revealEls = Array.from(document.querySelectorAll(".reveal"));

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => {
      el.classList.add("visible");
      el.removeAttribute("data-delay");
    });
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            el.classList.add("visible");
            observer.unobserve(el);
            // После появления убираем задержку, чтобы hover-эффекты срабатывали сразу
            if (el.hasAttribute("data-delay")) {
              window.setTimeout(() => el.removeAttribute("data-delay"), 800);
            }
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- 5. Анимация счётчиков ---------- */
  const counters = Array.from(document.querySelectorAll(".counter"));

  function animateCounter(el) {
    const target = parseInt(el.dataset.target || "0", 10);
    if (!target) return;

    if (prefersReducedMotion) {
      el.textContent = String(target);
      return;
    }

    const duration = 1500;
    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) window.requestAnimationFrame(tick);
    }

    window.requestAnimationFrame(tick);
  }

  if ("IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((el) => counterObserver.observe(el));
  } else {
    counters.forEach(animateCounter);
  }

  /* ---------- 6. Эффект печатающегося текста ---------- */
  const typedEl = document.getElementById("typed");
  const phrases = [
    "говорить свободно",
    "сдать IELTS на 7.0+",
    "переехать в Берлин",
    "сдать DELF B2",
    "сдать TOPIK II",
    "сдать HSK 4",
    "получить оффер",
  ];

  if (typedEl) {
    if (prefersReducedMotion) {
      typedEl.textContent = phrases[0];
    } else {
      let phraseIndex = 0;
      let charIndex = 0;
      let deleting = false;

      const type = () => {
        const current = phrases[phraseIndex];
        typedEl.textContent = current.slice(0, charIndex);

        let delay;
        if (!deleting) {
          charIndex++;
          delay = 75;
          if (charIndex > current.length) {
            deleting = true;
            delay = 1700;
          }
        } else {
          charIndex--;
          delay = 38;
          if (charIndex < 0) {
            deleting = false;
            charIndex = 0;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            delay = 350;
          }
        }

        window.setTimeout(type, delay);
      };

      window.setTimeout(type, 500);
    }
  }

  /* ---------- 7. Выбор языка / тарифа и переход к заявке ---------- */
  const form = document.getElementById("lead-form");
  const formStatus = document.getElementById("formStatus");
  const formName = document.getElementById("name");
  const languageSelect = document.getElementById("language");
  const formatSelect = document.getElementById("format");
  const fields = form ? Array.from(form.querySelectorAll("input, textarea, select")) : [];

  function goToForm() {
    if (!form) return;

    if (formStatus) {
      formStatus.classList.remove("show", "is-error");
      formStatus.textContent = "";
    }

    form.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
    form.classList.remove("is-highlighted");
    void form.offsetWidth;
    form.classList.add("is-highlighted");
    window.setTimeout(() => form.classList.remove("is-highlighted"), 1500);

    window.setTimeout(
      () => {
        if (formName) formName.focus({ preventScroll: true });
      },
      prefersReducedMotion ? 80 : 550
    );
  }

  document.querySelectorAll(".js-choose-language").forEach((button) => {
    button.addEventListener("click", () => {
      if (languageSelect) {
        languageSelect.value = button.dataset.language || "";
        languageSelect.classList.remove("invalid");
        languageSelect.setAttribute("aria-invalid", "false");
      }
      if (formatSelect && !formatSelect.value) {
        formatSelect.value = "Бесплатная диагностика";
        formatSelect.classList.remove("invalid");
        formatSelect.setAttribute("aria-invalid", "false");
      }
      goToForm();
    });
  });

  document.querySelectorAll(".js-choose-plan").forEach((button) => {
    button.addEventListener("click", () => {
      if (formatSelect) {
        formatSelect.value = button.dataset.plan || "";
        formatSelect.classList.remove("invalid");
        formatSelect.setAttribute("aria-invalid", "false");
      }
      goToForm();
    });
  });

  /* ---------- 8. Форма заявки ---------- */
  function validateField(field) {
    const value = field.value.trim();

    if (!field.required) return true;
    if (!value) return false;

    if (field.id === "name") return value.length >= 2;

    if (field.id === "contact") {
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
      const isPhone = value.replace(/\D/g, "").length >= 10;
      const isTelegram =
        /^@[A-Za-z0-9_]{4,32}$/.test(value) ||
        /^(https?:\/\/)?(t\.me|telegram\.me)\/[A-Za-z0-9_]{4,32}\/?$/i.test(value);
      return isEmail || isPhone || isTelegram;
    }

    return true;
  }

  function markField(field, ok) {
    field.classList.toggle("invalid", !ok);
    field.setAttribute("aria-invalid", String(!ok));
  }

  if (form) {
    fields.forEach((field) => {
      const clearState = () => {
        if (field.classList.contains("invalid")) markField(field, true);
        if (formStatus) {
          formStatus.classList.remove("show", "is-error");
          formStatus.textContent = "";
        }
      };
      field.addEventListener("input", clearState);
      field.addEventListener("change", clearState);
    });

    function handleSubmit() {
      let valid = true;
      let firstInvalid = null;

      fields.forEach((field) => {
        const ok = validateField(field);
        markField(field, ok);
        if (!ok) {
          valid = false;
          if (!firstInvalid) firstInvalid = field;
        }
      });

      if (!valid) {
        if (formStatus) {
          formStatus.textContent =
            "Пожалуйста, проверьте выделенные поля: имя, способ связи, язык и формат занятий.";
          formStatus.classList.add("show", "is-error");
        }
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const lead = {
        name: form.querySelector("#name").value.trim(),
        contact: form.querySelector("#contact").value.trim(),
        language: form.querySelector("#language").value,
        format: form.querySelector("#format").value,
        goal: form.querySelector("#goal").value.trim(),
        createdAt: new Date().toISOString(),
      };

      // Демо-режим: заявка сохраняется локально в браузере.
      // Для реальной отправки подключите backend или Formspree / Getform.
      try {
        const STORAGE_KEY = "language-school-leads";
        const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "[]");
        const list = Array.isArray(saved) ? saved : [];
        list.unshift(lead);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 30)));
      } catch (e) {
        /* localStorage может быть недоступен */
      }

      if (formStatus) {
        formStatus.classList.remove("is-error");
        formStatus.textContent = `Спасибо, ${lead.name}! Заявка принята: ${lead.language}, формат «${lead.format}». Свяжусь с вами в течение 2 часов в рабочее время и предложу удобное время для диагностики.`;
        formStatus.classList.add("show");
      }

      form.reset();
      fields.forEach((field) => markField(field, true));
    }

    // Основной путь — штатная отправка формы (кнопка, Enter, requestSubmit).
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      handleSubmit();
    });

    // Дублирующий путь: в некоторых встроенных превью (sandbox/CSP) браузер
    // блокирует штатный submit ещё до события. Перехватываем клик по кнопке
    // и Enter в текстовых полях, чтобы форма работала везде.
    const submitButton = form.querySelector('button[type="submit"]');
    if (submitButton) {
      submitButton.addEventListener("click", (event) => {
        event.preventDefault();
        handleSubmit();
      });
    }

    form.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" || event.isComposing) return;
      if (!event.target.matches('input:not([type="submit"]):not([type="button"])')) return;
      event.preventDefault();
      handleSubmit();
    });
  }

  /* ---------- 9. Год в подвале ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
