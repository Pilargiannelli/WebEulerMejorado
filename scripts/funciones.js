// ===============================
// FUNCIONES PARA INICIO
// ===============================
document.addEventListener("DOMContentLoaded", () => {
  const logo = document.querySelector(".logo-animado");
  const onda = document.querySelector(".onda-luz");

  if (logo && onda) {
    function animarLogo() {
      logo.style.transition = "transform 0.8s ease-in-out";
      logo.style.transform = "rotateY(0deg)";
      setTimeout(() => {
        logo.style.transform = "rotateY(360deg)";
      }, 200);
    }

    setInterval(animarLogo, 10000);

    logo.addEventListener("transitionend", () => {
      logo.style.transform = "rotateY(0deg)";
    });
  }
});
