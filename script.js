const navToggle = document.querySelector("#nav-toggle");
const nav = document.querySelector("#site-nav");
const navLinks = Array.from(document.querySelectorAll(".nav a"));
const progressBar = document.querySelector("#scroll-progress-bar");
const reveals = document.querySelectorAll(".reveal");
const sections = document.querySelectorAll("main section[id]");

const billRange = document.querySelector("#bill-range");
const billValue = document.querySelector("#bill-value");
const savingMonth = document.querySelector("#saving-month");
const savingYear = document.querySelector("#saving-year");
const co2Year = document.querySelector("#co2-year");
const simulatorSummary = document.querySelector("#simulator-summary");

const zoomableImages = document.querySelectorAll(".zoomable");
const backToTopButton = document.querySelector("#back-to-top");
const counters = document.querySelectorAll(".counter");

const formatMoney = (value) =>
  new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(value);

const formatNumber = (value) =>
  new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 0,
  }).format(value);

const updateSimulator = () => {
  const bill = Number(billRange.value);
  const monthlySaving = bill * 0.7;
  const annualSaving = monthlySaving * 12;
  const avoidedCo2 = bill * 0.56;

  billValue.textContent = formatMoney(bill);
  savingMonth.textContent = formatMoney(monthlySaving);
  savingYear.textContent = formatMoney(annualSaving);
  co2Year.textContent = `${formatNumber(avoidedCo2)} kg`;

  if (simulatorSummary) {
    simulatorSummary.textContent =
      `Com uma conta media de ${formatMoney(bill)}, a economia estimada pode chegar a ${formatMoney(annualSaving)} por ano.`;
  }
};

const closeMenu = () => {
  if (!navToggle || !nav) return;
  nav.classList.remove("is-open");
  navToggle.classList.remove("is-open");
  navToggle.setAttribute("aria-expanded", "false");
  document.body.classList.remove("menu-open");
};

if (navToggle && nav) {
  navToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    navToggle.classList.toggle("is-open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
    document.body.classList.toggle("menu-open", isOpen);
  });

  navLinks.forEach((link) => link.addEventListener("click", closeMenu));
  window.addEventListener("resize", () => {
    if (window.innerWidth > 980) closeMenu();
  });
}

if (billRange) {
  billRange.addEventListener("input", updateSimulator);
  updateSimulator();
}

if (progressBar) {
  const updateProgress = () => {
    const scrollTop = window.scrollY;
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
    progressBar.style.width = `${progress}%`;

    if (backToTopButton) {
      backToTopButton.classList.toggle("is-visible", scrollTop > 480);
    }
  };

  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();
}

if (backToTopButton) {
  backToTopButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

if (reveals.length && "IntersectionObserver" in window) {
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

  reveals.forEach((item) => revealObserver.observe(item));
} else {
  reveals.forEach((item) => item.classList.add("is-visible"));
}

if (counters.length && "IntersectionObserver" in window) {
  const animateCounter = (element) => {
    const target = Number(element.dataset.target || "0");
    const prefix = element.dataset.prefix || "";
    const suffix = element.dataset.suffix || "";
    const start = performance.now();
    const duration = 1400;

    const step = (time) => {
      const progress = Math.min((time - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = target * eased;
      const hasDecimal = !Number.isInteger(target);
      const formatted = new Intl.NumberFormat("pt-BR", {
        minimumFractionDigits: hasDecimal ? 1 : 0,
        maximumFractionDigits: hasDecimal ? 1 : 0,
      }).format(value);

      element.textContent = `${prefix ? `${prefix} ` : ""}${formatted}${suffix ? ` ${suffix}` : ""}`.trim();

      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };

    requestAnimationFrame(step);
  };

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.45 }
  );

  counters.forEach((counter) => counterObserver.observe(counter));
}

if (sections.length && "IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const currentId = `#${entry.target.id}`;
        navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === currentId);
        });
      });
    },
    { rootMargin: "-35% 0px -45% 0px", threshold: 0.1 }
  );

  sections.forEach((section) => sectionObserver.observe(section));
} else if (navLinks.length) {
  navLinks[0].classList.add("is-active");
}

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMenu();
  }
});

if (zoomableImages.length) {
  const modal = document.createElement("div");
  modal.className = "image-modal";
  modal.setAttribute("aria-hidden", "true");
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-label", "Visualizacao ampliada da imagem");

  const modalClose = document.createElement("button");
  modalClose.type = "button";
  modalClose.className = "image-modal-close";
  modalClose.setAttribute("aria-label", "Fechar imagem ampliada");
  modalClose.textContent = "Fechar";

  const modalImage = document.createElement("img");
  modalImage.alt = "Imagem ampliada";
  modal.appendChild(modalClose);
  modal.appendChild(modalImage);
  document.body.appendChild(modal);

  const closeModal = () => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("menu-open");
  };

  zoomableImages.forEach((image) => {
    image.setAttribute("tabindex", "0");
    image.setAttribute("role", "button");
    image.setAttribute("aria-label", `${image.alt || "Imagem"} - abrir ampliada`);

    const openModal = () => {
      modalImage.src = image.src;
      modalImage.alt = image.alt || "Imagem ampliada";
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.classList.add("menu-open");
    };

    image.addEventListener("click", () => {
      openModal();
    });

    image.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openModal();
      }
    });
  });

  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  modalClose.addEventListener("click", closeModal);
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
  });
}
