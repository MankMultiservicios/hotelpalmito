document.addEventListener("DOMContentLoaded", () => {

/* ===== MENÚ MOBILE ===== */
const sidenav = document.querySelectorAll(".sidenav");

if (window.M) {
  M.Sidenav.init(sidenav, {
    edge: "right"
  });
}

  /* ===== DATEPICKER ===== */
  const dateElems = document.querySelectorAll(".datepicker");
  const meses = ["ENE", "FEB", "MAR", "ABR", "MAY", "JUN", "JUL", "AGO", "SEP", "OCT", "NOV", "DIC"];

  const formatShort = (d) =>
    `${String(d.getDate()).padStart(2, "0")} ${meses[d.getMonth()]} ${d.getFullYear()}`;

  let checkinDate = null;
  let checkoutDate = null;

  const checkinInput = document.getElementById("checkin");
  const checkoutInput = document.getElementById("checkout");

  const toDateOnly = (d) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate());

  if (window.M) {
    M.Datepicker.init(dateElems, {
      format: "dd mmmm, yyyy",
      autoClose: true,
      minDate: new Date(),
      i18n: {
        cancel: "Cancelar",
        clear: "Limpiar",
        done: "Aceptar"
      },
      onSelect(date) {
        const selected = toDateOnly(date);

        if (this.el.id === "checkin") {
          checkinDate = selected;
          this.el.value = formatShort(date);

          if (checkoutDate && checkoutDate <= checkinDate) {
            checkoutDate = null;
            if (checkoutInput) checkoutInput.value = "";
          }
        }

        if (this.el.id === "checkout") {
          if (checkinDate && selected <= checkinDate) {
            M.toast({ html: "La salida debe ser después de la entrada" });
            this.el.value = "";
            return;
          }

          checkoutDate = selected;
          this.el.value = formatShort(date);
        }
      }
    });
  }

  /* ===== FILTROS ===== */
  document.querySelectorAll(".filter-box").forEach((box) => {
    const header = box.querySelector(".filter-header");
    if (!header) return;

    header.addEventListener("click", (e) => {
      e.stopPropagation();

      document.querySelectorAll(".filter-box").forEach((other) => {
        if (other !== box) other.classList.remove("active");
      });

      box.classList.toggle("active");
    });
  });

  document.addEventListener("click", () => {
    document.querySelectorAll(".filter-box").forEach((box) => {
      box.classList.remove("active");
    });
  });

  /* ===== ZOOM IMÁGENES ===== */
  document.querySelectorAll(".room-card img").forEach((img) => {
    img.addEventListener("click", () => {
      img.classList.toggle("zoom");
    });
  });

  /* ===== BOTONES ===== */
  document.querySelectorAll(".booking-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".booking-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  /* ===== GALERÍA (FIX) ===== */
  const filterButtons = document.querySelectorAll(".gallery-filters span");
  const images = document.querySelectorAll(".gallery-grid img");
  const toggleBtn = document.getElementById("toggleGallery");

  let visibleCount = 4;
  let currentFilter = "all";

  function getFilteredImages() {
    return Array.from(images).filter((img) => {
      return currentFilter === "all" || img.dataset.category === currentFilter;
    });
  }

  function updateGallery() {
    if (!toggleBtn || !images.length) return;

    const filtered = getFilteredImages();

    images.forEach((img) => {
      img.style.display = "none";
    });

    filtered.slice(0, visibleCount).forEach((img) => {
      img.style.display = "block";
    });

    toggleBtn.textContent =
      visibleCount >= filtered.length ? "VER MENOS" : "VER MÁS";
  }

  if (toggleBtn && images.length) {
    updateGallery();

    toggleBtn.addEventListener("click", () => {
      const filtered = getFilteredImages();

      if (visibleCount >= filtered.length) {
        visibleCount = 4;
      } else {
        visibleCount += 4;
      }

      updateGallery();
    });
  }

  const roomData = {
  matrimonial: { name: "Habitación matrimonial", people: 2, price: 100 },
  queen: { name: "Habitación queen", people: 2, price: 120 },
  doble: { name: "Habitación doble", people: 3, price: 160 },
  suite: { name: "Suite cama king", people: 2, price: 180 }
};

const sendBtn = document.getElementById("send-reservation");

const roomInput = document.getElementById("room");
const totalPrice = document.getElementById("total-price");

const sumRoom = document.getElementById("sum-room");
const sumCheckin = document.getElementById("sum-checkin");
const sumCheckout = document.getElementById("sum-checkout");

const fullName = document.getElementById("full-name");
const email = document.getElementById("email");
const phone = document.getElementById("phone");
const comments = document.getElementById("comments");

const acceptTerms = document.getElementById("accept-terms");
const termsWarning = document.getElementById("terms-warning");

/* ===== ACTUALIZAR RESUMEN ===== */
function updateSummary() {
  const roomInfo = roomData[roomInput?.value];

  if (sumRoom) sumRoom.textContent = roomInfo ? roomInfo.name : "--";
  if (sumCheckin) sumCheckin.textContent = checkinInput?.value || "--";
  if (sumCheckout) sumCheckout.textContent = checkoutInput?.value || "--";

  if (totalPrice) {
    totalPrice.textContent = roomInfo
      ? `S/ ${roomInfo.price}.00`
      : "S/ 0.00";
  }
}

if (roomInput) roomInput.addEventListener("change", updateSummary);
if (checkinInput) checkinInput.addEventListener("change", updateSummary);
if (checkoutInput) checkoutInput.addEventListener("change", updateSummary);

/* ===== ENVIAR A WHATSAPP ===== */
if (sendBtn) {
  sendBtn.addEventListener("click", (e) => {
    e.preventDefault();

    if (acceptTerms && !acceptTerms.checked) {
      termsWarning.classList.add("show");
      return;
    }

    const roomInfo = roomData[roomInput?.value];

    const message = `Hola, quiero realizar una reserva en HOTEL PALMITO.

Nombre completo: ${fullName?.value || ""}
Email: ${email?.value || "No indicó"}
Celular: ${phone?.value || ""}

Habitación: ${roomInfo ? roomInfo.name : "--"}
Check-in: ${checkinInput?.value || "--"}
Check-out: ${checkoutInput?.value || "--"}
Total estimado: ${totalPrice?.textContent || "S/ 0.00"}

Comentarios: ${comments?.value || "Sin comentarios"}

He leído y acepto los términos y condiciones.`;

    const url = `https://wa.me/51913391045?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank");
  });
}

/* ===== INICIAL ===== */
updateSummary();

const galleryImgs = Array.from(document.querySelectorAll(".gallery-grid img"));
const galleryLightbox = document.getElementById("galleryLightbox");
const glImage = document.getElementById("glImage");
const glCounter = document.getElementById("glCounter");
const glClose = document.getElementById("glClose");
const glPrev = document.getElementById("glPrev");
const glNext = document.getElementById("glNext");
const glThumbs = document.getElementById("glThumbs");

let currentGalleryIndex = 0;

function openGallery(index) {
  currentGalleryIndex = index;
  galleryLightbox.classList.add("active");
  updateLightbox();
}

function updateLightbox() {
  const img = galleryImgs[currentGalleryIndex];
  glImage.src = img.src;
  glCounter.textContent = `${currentGalleryIndex + 1} / ${galleryImgs.length}`;

  glThumbs.querySelectorAll("img").forEach((thumb, index) => {
    thumb.classList.toggle("active", index === currentGalleryIndex);
  });
}

function nextGallery() {
  currentGalleryIndex = (currentGalleryIndex + 1) % galleryImgs.length;
  updateLightbox();
}

function prevGallery() {
  currentGalleryIndex =
    (currentGalleryIndex - 1 + galleryImgs.length) % galleryImgs.length;
  updateLightbox();
}

if (galleryImgs.length && galleryLightbox) {
  galleryImgs.forEach((img, index) => {
    img.addEventListener("click", () => openGallery(index));

    const thumb = document.createElement("img");
    thumb.src = img.src;
    thumb.addEventListener("click", () => {
      currentGalleryIndex = index;
      updateLightbox();
    });

    glThumbs.appendChild(thumb);
  });

  glClose.addEventListener("click", () => {
    galleryLightbox.classList.remove("active");
  });

  glNext.addEventListener("click", nextGallery);
  glPrev.addEventListener("click", prevGallery);
}

});


