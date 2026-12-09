import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  addDoc,
  collection,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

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
const firebaseConfig = {
  apiKey: "AIzaSyD8MgUynLChVqpwBGUaFqPoVXLNtuAh7ig",
  authDomain: "firebaseapp.com",
  projectId: "a1-df690",
  storageBucket: "a1-df690.firebasestorage.app",
  messagingSenderId: "724687147542",
  appId: "1:724687147542:web:a548a4ea68bc81e6085b37"
};
const db = getFirestore(initializeApp(firebaseConfig));
const wishesQuery = query(collection(db, "wishes"), orderBy("createdAt", "desc"));

function renderWishes(wishes) {
  wishList.replaceChildren();
  wishes.forEach((wish) => {
    const entry = document.createElement("article");
    entry.className = "wish-entry";
    const author = document.createElement("strong");
    author.textContent = wish.name;
    const message = document.createElement("p");
    message.textContent = wish.message;
    const time = document.createElement("time");
    if (wish.createdAt && typeof wish.createdAt.toDate === "function") {
      const createdAt = wish.createdAt.toDate();
      time.dateTime = createdAt.toISOString();
      time.textContent = createdAt.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
      });
    } else {
      time.textContent = "Vừa xong";
    }
    entry.append(author, message, time);
    wishList.append(entry);
  });
  emptyWishes.hidden = wishes.length > 0;
  wishCount.textContent = `${wishes.length} lời chúc`;
}

onSnapshot(wishesQuery, (snapshot) => {
  renderWishes(snapshot.docs.map((wishDoc) => wishDoc.data()));
}, (error) => {
  console.error("Không thể tải lời chúc từ Firestore:", error);
  formStatus.textContent = "Không thể tải lời chúc trực tuyến. Vui lòng thử lại sau.";
});

wishForm.addEventListener("submit", (event) => {
  event.preventDefault();

  // 1. Chặn bot tự động điền bẫy ẩn
  const honeyPot = document.getElementById("wish-honeypot");
  if (honeyPot && honeyPot.value !== "") {
    return;
  }

  // 2. Bắt buộc tích vào ô "Tôi không phải là người máy"
  const captchaResponse = window.grecaptcha ? window.grecaptcha.getResponse() : "";
  if (!captchaResponse) {
    formStatus.textContent = "Bạn hãy tích vào ô 'Tôi không phải là người máy' trước khi gửi nhé!";
    return;
  }

  // 3. Chống spam gửi liên tục trong 30 giây
  const lastSent = localStorage.getItem("lastWishTime");
  if (lastSent && Date.now() - Number(lastSent) < 30000) {
    const waitSeconds = Math.ceil((30000 - (Date.now() - Number(lastSent))) / 1000);
    formStatus.textContent = `Bạn gửi nhanh quá! Vui lòng đợi ${waitSeconds} giây nữa nhé.`;
    return;
  }

  const formData = new FormData(wishForm);
  const name = String(formData.get("name") || "").trim();
  const message = String(formData.get("message") || "").trim();
  if (!name || !message) {
    formStatus.textContent = "Bạn hãy điền tên và lời chúc nhé.";
    return;
  }

  addDoc(collection(db, "wishes"), {
    name,
    message,
    createdAt: serverTimestamp()
  }).then(() => {
    formStatus.textContent = "Lời chúc của bạn đã được gửi. Cảm ơn bạn! ✨";
    wishForm.reset();
    // Lưu thời gian gửi và làm mới ô tick reCAPTCHA
    localStorage.setItem("lastWishTime", Date.now().toString());
    if (window.grecaptcha) window.grecaptcha.reset();
  }).catch((error) => {
    console.error("Không thể gửi lời chúc lên Firestore:", error);
    formStatus.textContent = "Không thể gửi lời chúc. Vui lòng kiểm tra kết nối và thử lại.";
  });
});

