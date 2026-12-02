const form = document.getElementById("basvuru");
const mesaj = document.getElementById("basvuru-ileti");

form.addEventListener("submit", function(event) {
    event.preventDefault();

    mesaj.textContent = "Başvurunuz alındı.";

    form.reset();
});