/* ===== Helpers ===== */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

/* Small pop-up message at the bottom of the screen */
function showToast(text) {
  const toast = $("#toast");
  toast.textContent = text;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2800);
}

/* ===== 1. Dark / light mode (remembers your choice) ===== */
const themeBtn = $("#themeToggle");
function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeBtn.textContent = theme === "dark" ? "☀️" : "🌙";
  try { localStorage.setItem("theme", theme); } catch (e) { /* storage blocked: ignore */ }
}
let saved = null;
try { saved = localStorage.getItem("theme"); } catch (e) {}
setTheme(saved || "dark");   // change "dark" to "light" for a light default
themeBtn.addEventListener("click", () => {
  setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});

/* ===== 2. Mobile menu ===== */
const navLinks = $("#navLinks");
$("#menuBtn").addEventListener("click", () => navLinks.classList.toggle("open"));

/* ===== 3. Smooth scrolling (also closes the mobile menu) ===== */
$$('a[href^="#"]').forEach(link => {
  link.addEventListener("click", e => {
    const id = link.getAttribute("href");
    const target = id.length > 1 ? $(id) : null;
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: "smooth" });
    navLinks.classList.remove("open");
  });
});

/* ===== 4. Scroll reveal + animated skill bars ===== */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("visible");
    const bar = $(".bar i", entry.target);             // skill cards only
    if (bar) bar.style.width = bar.dataset.level + "%";
    revealObserver.unobserve(entry.target);            // animate once
  });
}, { threshold: 0.15 });
$$(".reveal").forEach(el => revealObserver.observe(el));

/* ===== 5. Highlight the nav link of the section on screen ===== */
const sections = $$("main section[id]");
const navAnchors = $$(".nav-links a");
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    navAnchors.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
sections.forEach(s => sectionObserver.observe(s));

/* ===== 6. Download resume (the browser does the download; we show a message) ===== */
$("#resumeBtn").addEventListener("click", () => showToast("Downloading resume…"));

/* ===== 7. Back-to-top button ===== */
const toTop = $("#toTop");
window.addEventListener("scroll", () => toTop.classList.toggle("show", window.scrollY > 500));
toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

/* ===== 8. Contact form validation ===== */
const form = $("#contactForm");

function setError(input, message) {
  const field = input.closest(".field");
  field.classList.toggle("invalid", Boolean(message));
  $(".error", field).textContent = message;
  return !message;                                     // true when the field is OK
}

/* Each check returns an error message, or "" when the value is fine */
const rules = {
  name:    v => v.length < 2 ? "Please enter your name (at least 2 letters)." : "",
  email:   v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Please enter a valid email address.",
  subject: v => v.length < 3 ? "Please enter a subject (at least 3 characters)." : "",
  message: v => v.length < 10 ? "Message must be at least 10 characters." : ""
};

function validate(input) {
  return setError(input, rules[input.id](input.value.trim()));
}

// Check each field when the user leaves it, and clear errors as they type
$$("input, textarea", form).forEach(input => {
  input.addEventListener("blur", () => validate(input));
  input.addEventListener("input", () => { if (input.closest(".field").classList.contains("invalid")) validate(input); });
});

form.addEventListener("submit", e => {
  e.preventDefault();
  const results = $$("input, textarea", form).map(validate);   // validate every field
  if (results.includes(false)) { showToast("Please fix the errors above."); return; }
  // No server here. To receive real emails, connect the form to a service such as Formspree.
  showToast("Thanks! Your message is ready to send.");
  form.reset();
});

/* ===== 9. Footer year ===== */
$("#year").textContent = new Date().getFullYear();
