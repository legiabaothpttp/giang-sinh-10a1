"use strict";

const snowCanvas = document.querySelector(".snow-canvas");
const snowContext = snowCanvas.getContext("2d");
let snowflakes = [];
let animationFrame;

function resizeSnow() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  snowCanvas.width = Math.floor(window.innerWidth * ratio);
  snowCanvas.height = Math.floor(window.innerHeight * ratio);
  snowCanvas.style.width = `${window.innerWidth}px`;
  snowCanvas.style.height = `${window.innerHeight}px`;
  snowContext.setTransform(ratio, 0, 0, ratio, 0, 0);
  const count = Math.min(95, Math.floor(window.innerWidth / 13));
  snowflakes = Array.from({ length: count }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    radius: Math.random() * 1.8 + .5,
    speed: Math.random() * .65 + .25,
    drift: Math.random() * .45 - .225,
    opacity: Math.random() * .45 + .2
  }));
}

function drawSnow() {
  snowContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
  snowflakes.forEach((flake) => {
    snowContext.beginPath();
    snowContext.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
    snowContext.fillStyle = `rgba(255, 255, 255, ${flake.opacity})`;
    snowContext.fill();
    flake.y += flake.speed;
    flake.x += flake.drift;
    if (flake.y > window.innerHeight + 4) {
      flake.y = -4;
      flake.x = Math.random() * window.innerWidth;
    }
    if (flake.x < -4) flake.x = window.innerWidth + 4;
    if (flake.x > window.innerWidth + 4) flake.x = -4;
  });
  animationFrame = window.requestAnimationFrame(drawSnow);
}

resizeSnow();
drawSnow();
window.addEventListener("resize", resizeSnow);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    window.cancelAnimationFrame(animationFrame);
  } else {
    drawSnow();
  }
});

const musicToggle = document.querySelector(".music-toggle");
const backgroundMusic = new Audio("clavier-music-calm-christmas-piano-262888.mp3");
backgroundMusic.loop = true;
backgroundMusic.volume = .45;

musicToggle.addEventListener("click", async () => {
  if (!backgroundMusic.paused) {
    backgroundMusic.pause();
    musicToggle.setAttribute("aria-pressed", "false");
    musicToggle.setAttribute("aria-label", "Bật nhạc Giáng sinh");
    musicToggle.querySelector(".music-label").textContent = "Bật nhạc";
    return;
  }

  try {
    await backgroundMusic.play();
    musicToggle.setAttribute("aria-pressed", "true");
    musicToggle.setAttribute("aria-label", "Tắt nhạc Giáng sinh");
    musicToggle.querySelector(".music-label").textContent = "Tắt nhạc";
  } catch (error) {
    musicToggle.querySelector(".music-label").textContent = "Không phát được";
    musicToggle.setAttribute("aria-label", "Không thể phát nhạc Giáng sinh");
    window.setTimeout(() => {
      musicToggle.querySelector(".music-label").textContent = "Bật nhạc";
      musicToggle.setAttribute("aria-label", "Bật nhạc Giáng sinh");
    }, 2500);
  }
});

const lightbox = document.querySelector(".lightbox");
const lightboxImage = document.querySelector(".lightbox-image");
const lightboxPlaceholder = document.querySelector(".lightbox-placeholder");
const lightboxCaption = document.querySelector(".lightbox-caption");

document.querySelectorAll(".gallery-item").forEach((item) => {
  item.addEventListener("click", () => {
    lightboxCaption.textContent = item.dataset.caption;
    lightboxImage.alt = item.querySelector("img").alt;
    lightboxImage.classList.remove("is-visible");
    lightboxPlaceholder.hidden = false;
    lightbox.showModal();
    lightboxImage.onload = () => {
      lightboxImage.classList.add("is-visible");
      lightboxPlaceholder.hidden = true;
    };
    lightboxImage.onerror = () => {
      lightboxImage.classList.remove("is-visible");
      lightboxPlaceholder.hidden = false;
    };
    lightboxImage.src = item.dataset.image;
  });
});

document.querySelector(".lightbox-close").addEventListener("click", () => lightbox.close());
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) lightbox.close();
});
lightbox.addEventListener("close", () => {
  lightboxImage.removeAttribute("src");
});

const wishForm = document.querySelector(".wish-form");
const wishList = document.querySelector(".wish-list");
const emptyWishes = document.querySelector(".empty-wishes");
const wishCount = document.querySelector(".wish-count");
const formStatus = document.querySelector(".form-status");
const storageKey = "10a1-k69-christmas-wishes";
let wishes = [];

function renderWishes() {
  wishList.replaceChildren();
  wishes.forEach((wish) => {
    const entry = document.createElement("article");
    entry.className = "wish-entry";
    const author = document.createElement("strong");
    author.textContent = wish.name;
    const message = document.createElement("p");
    message.textContent = wish.message;
    const time = document.createElement("time");
    time.dateTime = wish.createdAt;
    time.textContent = new Date(wish.createdAt).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric"
    });
    entry.append(author, message, time);
    wishList.append(entry);
  });
  emptyWishes.hidden = wishes.length > 0;
  wishCount.textContent = `${wishes.length} lời chúc`;
}

try {
  const savedWishes = window.localStorage.getItem(storageKey);
  if (savedWishes) {
    const parsedWishes = JSON.parse(savedWishes);
    if (Array.isArray(parsedWishes)) {
      wishes = parsedWishes.filter((wish) =>
        wish &&
        typeof wish.name === "string" &&
        typeof wish.message === "string" &&
        typeof wish.createdAt === "string"
      ).slice(0, 100);
    }
  }
} catch (error) {
  formStatus.textContent = "Không thể đọc lời chúc đã lưu trên thiết bị này.";
}
renderWishes();

wishForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(wishForm);
  const name = String(formData.get("name") || "").trim();
  const message = String(formData.get("message") || "").trim();
  if (!name || !message) {
    formStatus.textContent = "Bạn hãy điền tên và lời chúc nhé.";
    return;
  }

  wishes.unshift({ name, message, createdAt: new Date().toISOString() });
  wishes = wishes.slice(0, 100);
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(wishes));
    formStatus.textContent = "Lời chúc của bạn đã được gửi. Cảm ơn bạn! ✨";
  } catch (error) {
    wishes.shift();
    formStatus.textContent = "Không thể lưu lời chúc trên thiết bị này. Vui lòng kiểm tra cài đặt trình duyệt.";
    return;
  }
  renderWishes();
  wishForm.reset();
});
