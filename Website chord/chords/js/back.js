document.addEventListener("DOMContentLoaded", () => {
  const backButton = document.getElementById("backButton");

  if (backButton) {
    backButton.innerHTML = "";
    backButton.classList.add("back-button");
    backButton.textContent = "Kembali";

    backButton.addEventListener("click", () => {
      // Selalu arahkan ke root index.html (bukan di dalam folder Chords)
      window.location.href = "/index.html";
    });
  }
});
