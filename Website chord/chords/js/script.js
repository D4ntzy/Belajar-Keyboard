document.addEventListener("DOMContentLoaded", () => {
  const menuPanel = document.getElementById("menuPanel");
  const menuIcon = document.getElementById("menuIcon");
  const backButton = document.getElementById("backButton");

  // Fungsi path adaptif
  function getMenuJsonPath() {
    return window.location.pathname.includes("/chords/")
      ? "../chords/json/menu.json"
      : "chords/json/menu.json";
  }

  // Toggle menu
  if (menuIcon && menuPanel) {
    menuIcon.addEventListener("click", () => {
      menuIcon.classList.toggle("active");
      menuPanel.classList.toggle("show", menuIcon.classList.contains("active"));
    });
  }

  // Load menu
  if (menuPanel) {
    fetch(getMenuJsonPath())
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((items) => {
        const ul = menuPanel.querySelector("ul");
        if (!ul) {
          console.warn("Elemen <ul> di dalam menuPanel tidak ditemukan.");
          return;
        }
        ul.innerHTML = "";

        // Tambahkan menu dari JSON
        items.forEach((item) => {
          const li = document.createElement("li");
          const linkPath = window.location.pathname.includes("/chords/")
            ? `../${item.url}`
            : item.url;
          li.innerHTML = `<a href="${linkPath}">${item.name}</a>`;
          ul.appendChild(li);
        });

        // === Tambahin "About Me" secara manual ===
        const aboutLi = document.createElement("li");
        const aboutLink = window.location.pathname.includes("/chords/")
          ? "../index.html#about-me" // kalau lagi di /chords/
          : "#about-me"; // kalau lagi di index.html
        aboutLi.innerHTML = `<a href="${aboutLink}">About Me</a>`;
        ul.appendChild(aboutLi);
      })
      .catch((err) => console.error("Gagal memuat menu:", err));
  }
});
