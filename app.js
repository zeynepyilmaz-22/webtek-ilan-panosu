// app.js: ilanlar.json dosyasını okur ve ilanları kart olarak sayfaya basar.
// Sayfayı Live Server ile açın. file:// ile açılan sayfada fetch çalışmaz.

const ADRES = "ilanlar.json";
const $ = (secici) => document.querySelector(secici);

const ALAN_ADI = { "on-yuz": "Ön yüz", "arka-uc": "Arka uç", veri: "Veri", sistem: "Sistem" };

let ilanlar = [];
let basvuracaklarim = JSON.parse(localStorage.getItem("basvuracaklarim")) ?? [];

// Dört durum tek yerden yönetilir: yukleniyor, bos, hata, veri.
function durum(tur, mesaj) {
  $("#durum").dataset.durum = tur;
  $("#durum").textContent = mesaj;
}

// Bir ilan nesnesinden bir kart (<li>) üretir.
function kart(ilan) {
  const li = document.createElement("li");
  li.className = "kart";
  li.dataset.id = ilan.id;

  const baslik = document.createElement("h3");
  baslik.textContent = ilan.pozisyon;

  const firma = document.createElement("p");
  firma.textContent = `${ilan.firma} · ${ilan.sehir}`;

  const bilgi = document.createElement("p");
  bilgi.textContent = `${ALAN_ADI[ilan.alan] ?? ilan.alan} · ` +
    `${ilan.tur === "staj" ? "Staj" : "İş"} · son başvuru ${ilan.sonBasvuru}`;

  const aciklama = document.createElement("p");
  aciklama.textContent = ilan.aciklama;

  const dugme = document.createElement("button");
  dugme.className = "basvur";
  dugme.dataset.id = ilan.id;

  if (basvuracaklarim.includes(Number(ilan.id))) {
    dugme.textContent = "Listemden çıkar";
  } else {
    dugme.textContent = "Listeme ekle";
  }

  li.append(baslik, firma, bilgi, aciklama, dugme);
  return li;
}

// Verilen listeyi #ilanlar içine çizer ve durumu günceller.
function ciz(liste) {
  $("#ilanlar").replaceChildren(...liste.map(kart));
  $("#liste-sayisi").textContent = `Başvuracaklarım: ${basvuracaklarim.length}`;
  if (liste.length === 0) durum("bos", "Gösterilecek ilan yok.");
  else durum("veri", `${liste.length} ilan`);
}
// Seçilen alan ve arama kelimesine göre ilanları süzer.
function filtrele() {
  const secilenAlan = $("#alan").value;
  const aramaMetni = $("#arama").value.toLocaleLowerCase("tr");

  const sonuc = ilanlar.filter(function(ilan) {
    const alanUygun =
      secilenAlan === "" || ilan.alan === secilenAlan;

    const metin = (ilan.pozisyon + " " + ilan.firma).toLocaleLowerCase("tr");
    const aramaUygun = metin.includes(aramaMetni);

    return alanUygun && aramaUygun;
  });

  ciz(sonuc);
}
async function baslat() {
  durum("yukleniyor", "İlanlar yükleniyor…");
  try {
    const yanit = await fetch(ADRES);

    // TAMAMLAYIN 1: Yanıt başarılı değilse (örneğin 404) bir hata fırlatın.
    // Hata mesajında yanıtın durum kodu yazsın.
  if (!yanit.ok) {
     throw new Error("HTTP hata kodu: " + yanit.status);
  }
    ilanlar = await yanit.json();// TAMAMLAYIN 2: Yanıtın gövdesini JSON olarak okuyun.
   
    ciz(ilanlar);
  } catch (hata) {
    durum("hata", "İlanlar yüklenemedi: " + hata.message);
  }
}
$("#alan").addEventListener("change", filtrele);
$("#arama").addEventListener("input", filtrele);
$("#ilanlar").addEventListener("click", function(event) {
  const dugme = event.target.closest("button.basvur");

  if (!dugme) return;

  const ilanId = Number(dugme.dataset.id);

  if (basvuracaklarim.includes(ilanId)) {
    basvuracaklarim = basvuracaklarim.filter(id => id !== ilanId);
  } else {
    basvuracaklarim.push(ilanId);
  }

  localStorage.setItem("basvuracaklarim", JSON.stringify(basvuracaklarim));

  filtrele();
});
baslat();
