// QUICKR website interactions

const pageIds = ["home", "request", "how-it-works", "contact"];

function showPage() {
  const requestedPage = window.location.hash.replace("#", "") || "home";
  const pageToShow = pageIds.includes(requestedPage) ? requestedPage : "home";

  document.querySelectorAll(".page").forEach((page) => {
    page.classList.toggle("active", page.id === pageToShow);
  });

  document.querySelectorAll("[data-page-link]").forEach((link) => {
    const isActive = link.dataset.pageLink === pageToShow;
    link.classList.toggle("active-link", isActive);
    if (isActive) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

  document.getElementById("mainNav").classList.remove("nav-open");
  document.getElementById("mobileMenuButton").setAttribute("aria-expanded", "false");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

window.addEventListener("hashchange", showPage);
showPage();

// Light and dark theme toggle
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const themeText = document.getElementById("themeText");

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const isDark = theme === "dark";
  themeIcon.textContent = isDark ? "☀" : "☾";
  themeText.textContent = isDark ? "Light mode" : "Dark mode";
  themeToggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
}

// Remember the visitor's theme choice between page visits and refreshes.
const savedTheme = localStorage.getItem("quickr-theme") || "light";
applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {
  const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("quickr-theme", nextTheme);
  applyTheme(nextTheme);
});

// Mobile navigation
document.getElementById("mobileMenuButton").addEventListener("click", () => {
  const nav = document.getElementById("mainNav");
  const isOpen = nav.classList.toggle("nav-open");
  document.getElementById("mobileMenuButton").setAttribute("aria-expanded", String(isOpen));
});

// Update selected service count and estimated service fees
const serviceCheckboxes = [...document.querySelectorAll('input[name="service"]')];
const selectedCount = document.getElementById("selectedCount");
const estimatedTotal = document.getElementById("estimatedTotal");
const customRequest = document.getElementById("customRequest");

function updateSummary() {
  const selected = serviceCheckboxes.filter((checkbox) => checkbox.checked);
  const total = selected.reduce((sum, checkbox) => sum + Number(checkbox.dataset.price || 0), 0);
  selectedCount.textContent = selected.length;
  estimatedTotal.textContent = `KSh ${total.toLocaleString("en-KE")}`;
}

serviceCheckboxes.forEach((checkbox) => checkbox.addEventListener("change", updateSummary));

// Prepare the selected services and open WhatsApp with a pre-filled request
document.getElementById("requestForm").addEventListener("submit", (event) => {
  event.preventDefault();

  const selected = serviceCheckboxes.filter((checkbox) => checkbox.checked);
  const location = document.getElementById("location").value.trim();
  const instructions = document.getElementById("instructions").value.trim();
  const message = document.getElementById("formMessage");

  if (selected.length === 0) {
    message.textContent = "Please select at least one service before continuing.";
    return;
  }

  if (!location) {
    message.textContent = "Please enter your location.";
    document.getElementById("location").focus();
    return;
  }

  const lines = selected.map((checkbox) => {
    const price = checkbox.dataset.price;
    return price
      ? `• ${checkbox.value} — KSh ${Number(price).toLocaleString("en-KE")}`
      : `• ${checkbox.value} — Price to be agreed`;
  });

  const total = selected.reduce((sum, checkbox) => sum + Number(checkbox.dataset.price || 0), 0);
  const includesCustom = customRequest.checked;
  const requestMessage = [
    "Hello QUICKR! I'd like to request the following errand(s):",
    "",
    ...lines,
    "",
    `Estimated service fees: KSh ${total.toLocaleString("en-KE")}${includesCustom ? " (custom request price to be agreed separately)" : ""}`,
    `Location: ${location}`,
    `Additional instructions: ${instructions || "None"}`,
    "",
    "Please confirm availability, timing and any additional charges. Thank you!"
  ].join("\n");

  const whatsappUrl = `https://wa.me/254790390624?text=${encodeURIComponent(requestMessage)}`;
  window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  message.textContent = "Your request is ready in WhatsApp. Review it and press Send.";
});


// Featured product orders: open WhatsApp with the listed price and description.
document.querySelectorAll(".product-order").forEach((button) => {
  button.addEventListener("click", () => {
    const orderMessage = [
      "Hello QUICKR! I'd like to request the following errand(s):",
      "",
      `• ${button.dataset.product} — ${button.dataset.price}`,
      "",
      "Please confirm availability, timing and any additional charges. Thank you!"
    ].join("\n");
    const whatsappUrl = `https://wa.me/254790390624?text=${encodeURIComponent(orderMessage)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  });
});

// Featured products carousel arrows
const productGrid = document.getElementById("productGrid");
function scrollProducts(direction) {
  const card = productGrid.querySelector(".product-card");
  const step = card.getBoundingClientRect().width + 24;
  productGrid.scrollBy({ left: direction * step, behavior: "smooth" });
}
document.querySelector(".carousel-prev").addEventListener("click", () => scrollProducts(-1));
document.querySelector(".carousel-next").addEventListener("click", () => scrollProducts(1));

// Product images: if a file fails to load, try other common extensions, then show a placeholder.
document.querySelectorAll(".product-image-wrap img").forEach((img) => {
  const original = img.getAttribute("src");
  const base = original.replace(/\.[^.]+$/, "");
  const tries = [".jpg", ".jpeg", ".png", ".webp", ".JPG", ".JPEG", ".PNG"]
    .map((ext) => base + ext).filter((src) => src !== original);
  img.addEventListener("error", () => {
    if (tries.length) { img.src = tries.shift(); return; }
    img.replaceWith(Object.assign(document.createElement("span"), {
      className: "product-placeholder", textContent: img.dataset.emoji || "🛒"
    }));
  });
});
