// ============================================================
//  TEK DÜZENLEYECEĞİNİZ DOSYA BU
// ============================================================

// 1) Firebase bağlantı bilgileri (dolduruldu)
const firebaseConfig = {
  apiKey: "AIzaSyAdQ-TK3Y7eEycOM4mlW0pxQe3KjqNzcyk",
  authDomain: "genclik-meclisi-5baff.firebaseapp.com",
  projectId: "genclik-meclisi-5baff",
  storageBucket: "genclik-meclisi-5baff.firebasestorage.app",
  messagingSenderId: "730521308763",
  appId: "1:730521308763:web:08278fd5b5ca47feb5b97e",
  measurementId: "G-WQ7GSY6DWJ"
};

window.AYAR = {
  firebase: firebaseConfig,

  // 2) Yönetim paneline girebilecek e-postalar (küçük harf). Her biri Firebase > Authentication > Users'ta da olmalı.
  yoneticiler: ["sumeyra.yuce.46@gmail.com", "halimekocakurt5@gmail.com"],

  // 3) İsterseniz değiştirin
  baslik: "Gençlik Meclisi Buluşması",
  bulusmaNotu: "Grup numaranın yazdığı masaya geç, tanış, sohbet et!",
  minSecim: 2,
  maxSecim: 3,
  alanlar: [
    "Yapay Zeka",
    "Oyun & E-Spor",
    "Finans & Yatırım",
    "Kahve & Gurme",
    "Psikoloji",
    "Tasarım & Moda",
    "Kitap & Felsefe",
    "Sinema & Dizi",
    "Müzik & Konser",
    "Fotoğraf & Video",
    "Spor & Fitness",
    "Kamp & Seyahat",
    "Gönüllülük",
    "Girişimcilik",
    "Bilim & Uzay"
  ]
};
