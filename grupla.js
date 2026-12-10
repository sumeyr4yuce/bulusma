// Gruplama algoritması
// Amaç: aynı gruptaki kişilerin ortak ilgi alanı en yüksek olsun,
// grup büyüklükleri 10'a yakın kalsın (8–12 ideal, dışı ancak çok gerekirse).
// Yöntem: olası her grup sayısı için tavlama benzetimi (simulated annealing)
// ile en iyi dağılım bulunur, sonra en yüksek puanlı grup sayısı seçilir.
(function (root) {
  const IDEAL = 10, ALT = 8, UST = 12, MU = 0.3;

  function ceza(s) {
    if (s === 0) return 0;
    if (s >= ALT && s <= UST) { const d = (s - IDEAL) / (UST - IDEAL); return d * d; }
    const d = s < ALT ? ALT - s : s - UST;
    return 1 + 1.5 * d + 0.5 * d * d;
  }
  // Bir grubun puanı: kişi başına "grup arkadaşlarıyla ortalama ortak alan" toplamı, eksi boyut cezası
  function terim(W, s) { return (s > 1 ? (2 * W) / (s - 1) : 0) - MU * s * ceza(s); }

  function tekK(A, M, K, k, iter) {
    const N = A.length;
    const combo = new Map();
    M.forEach(m => combo.set(m, (combo.get(m) || 0) + 1));
    const sira = [...Array(N).keys()].sort(() => Math.random() - 0.5)
      .sort((x, y) => (combo.get(M[y]) - combo.get(M[x])) || (M[x] - M[y]));
    const g = new Int32Array(N), s = new Int32Array(k), W = new Float64Array(k);
    const cnt = Array.from({ length: k }, () => new Int32Array(K));
    const taban = Math.floor(N / k), art = N % k;
    let i = 0;
    for (let j = 0; j < k; j++) {
      const boy = taban + (j < art ? 1 : 0);
      for (let t = 0; t < boy; t++) {
        const p = sira[i++]; g[p] = j; s[j]++;
        for (const a of A[p]) { W[j] += cnt[j][a]; cnt[j][a]++; }
      }
    }
    let F = 0; for (let j = 0; j < k; j++) F += terim(W[j], s[j]);
    let enIyi = F, enIyiG = g.slice();
    if (k === 1) return { F, g };
    const T0 = 2, T1 = 0.005;
    for (let t = 0; t < iter; t++) {
      const T = T0 * Math.pow(T1 / T0, t / iter);
      const p = (Math.random() * N) | 0, g1 = g[p];
      const c1 = cnt[g1];
      if (Math.random() < 0.5) {
        // Tek kişiyi başka gruba taşı
        let g2 = (Math.random() * (k - 1)) | 0; if (g2 >= g1) g2++;
        const c2 = cnt[g2];
        let r1 = 0, a2 = 0;
        for (const a of A[p]) { r1 += c1[a] - 1; a2 += c2[a]; }
        const W1 = W[g1] - r1, W2 = W[g2] + a2;
        const d = terim(W1, s[g1] - 1) + terim(W2, s[g2] + 1) - terim(W[g1], s[g1]) - terim(W[g2], s[g2]);
        if (d >= 0 || Math.random() < Math.exp(d / T)) {
          for (const a of A[p]) { c1[a]--; c2[a]++; }
          W[g1] = W1; W[g2] = W2; s[g1]--; s[g2]++; g[p] = g2; F += d;
        }
      } else {
        // İki kişinin yerini değiştir
        const q = (Math.random() * N) | 0, g2 = g[q];
        if (g1 === g2) continue;
        const c2 = cnt[g2], mp = M[p], mq = M[q];
        let W1 = W[g1], W2 = W[g2];
        for (const a of A[p]) { W1 -= c1[a] - 1; W2 += c2[a] - ((mq >> a) & 1); }
        for (const a of A[q]) { W2 -= c2[a] - 1; W1 += c1[a] - ((mp >> a) & 1); }
        const d = terim(W1, s[g1]) + terim(W2, s[g2]) - terim(W[g1], s[g1]) - terim(W[g2], s[g2]);
        if (d >= 0 || Math.random() < Math.exp(d / T)) {
          for (const a of A[p]) { c1[a]--; c2[a]++; }
          for (const a of A[q]) { c2[a]--; c1[a]++; }
          W[g1] = W1; W[g2] = W2; g[p] = g2; g[q] = g1; F += d;
        }
      }
      if (F > enIyi + 1e-9) { enIyi = F; enIyiG = g.slice(); }
    }
    return { F: enIyi, g: enIyiG };
  }

  // kisiler: [{alanlar:[...]}]  →  { gruplar: [[kişi indeksi...]...], k, denenen }
  function grupla(kisiler) {
    const N = kisiler.length;
    if (!N) return { gruplar: [], k: 0, denenen: [] };
    const alanlar = [...new Set(kisiler.flatMap(k => k.alanlar))];
    const ix = new Map(alanlar.map((a, i) => [a, i]));
    const A = kisiler.map(k => [...new Set(k.alanlar)].map(a => ix.get(a)));
    const M = A.map(l => l.reduce((m, a) => m | (1 << a), 0));
    const kMin = Math.max(1, Math.ceil(N / (UST + 1)));
    const kMax = Math.max(kMin, Math.floor(N / (ALT - 1)));
    const iter = Math.max(30000, N * 1500);
    let en = null; const denenen = [];
    for (let k = kMin; k <= kMax; k++) {
      let iyi = null;
      for (let r = 0; r < 2; r++) { const x = tekK(A, M, alanlar.length, k, iter); if (!iyi || x.F > iyi.F) iyi = x; }
      const puan = iyi.F / N; denenen.push({ k, puan });
      if (!en || puan > en.puan) en = { k, puan, g: iyi.g };
    }
    const kume = Array.from({ length: en.k }, () => []);
    en.g.forEach((j, p) => kume[j].push(p));
    const gruplar = kume.filter(x => x.length);
    return { gruplar, k: gruplar.length, denenen };
  }

  // Grubun teması: üyelerin en az yarısının paylaştığı en fazla 2 alan
  function tema(alanListesi) {
    const c = new Map();
    alanListesi.forEach(l => l.forEach(a => c.set(a, (c.get(a) || 0) + 1)));
    const s = [...c].sort((x, y) => y[1] - x[1]);
    if (!s.length) return { tema: 'Karışık', ortak: 0 };
    const n = alanListesi.length;
    const sec = s.filter(x => x[1] >= n / 2).slice(0, 2);
    return { tema: (sec.length ? sec : [s[0]]).map(x => x[0]).join(' · '), ortak: s[0][1], enCok: s[0][0] };
  }

  // Geç gelen kişi için en uygun grup (indeks). grupAlanlari: her grubun üyelerinin alan listeleri
  function yerlestir(grupAlanlari, alanlar) {
    let bi = -1, bs = -Infinity;
    grupAlanlari.forEach((g, i) => {
      const ortak = g.reduce((t, l) => t + l.filter(a => alanlar.includes(a)).length, 0) / Math.max(1, g.length);
      const s = g.length;
      const doluluk = s < UST ? 0 : s < 15 ? 2 : 100; // 12'den sonra zorlaşır, 15'te neredeyse kapanır
      const puan = ortak - doluluk - 0.05 * Math.abs(s + 1 - IDEAL);
      if (puan > bs) { bs = puan; bi = i; }
    });
    return bi;
  }

  const api = { grupla, tema, yerlestir };
  if (typeof module !== 'undefined') module.exports = api; else root.Gruplama = api;
})(this);
