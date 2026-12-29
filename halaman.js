const WA = '6287863228162'; // 087863228162
const $ = (id) => document.getElementById(id);

/* ---------- WhatsApp ----------
   Semua template pesan ada di sini. Tautan di halaman memilih salah satunya lewat data-pesan. */
const PESAN = {
  coba: ({ guna, orang } = {}) => `Halo, saya mau coba gratis LangkahKecil.\n\nNama: \nDipakai untuk: ${guna ?? ''}\nJumlah orang: ${orang ?? ''}`,
  tertarik: () => 'Halo, saya tertarik dengan LangkahKecil. Boleh dijelaskan cara kerja dan harganya?',
  tanya: ({ soal } = {}) => `Halo, saya mau tanya tentang LangkahKecil${soal ? `, bagian ${soal}` : ''}.`,
};
const alamatWa = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
for (const a of document.querySelectorAll('[data-pesan]')) {
  a.href = alamatWa(PESAN[a.dataset.pesan](a.dataset));
  a.target = '_blank';
  a.rel = 'noopener';
}
// Pilihan di bagian penutup langsung menyusun pesannya.
{
  const pilihan = (name) => document.querySelector(`input[name=${name}]:checked`)?.value;
  const susun = () => {
    const text = PESAN.coba({ guna: pilihan('guna'), orang: pilihan('orang') });
    $('balon').textContent = text;
    $('kirimCoba').href = alamatWa(text);
  };
  for (const i of document.querySelectorAll('.cip input')) i.addEventListener('change', susun);
  susun();
}
{
  const chat = $('apung');
  const areas = document.querySelectorAll('[data-hindari]');
  const place = () => {
    chat.classList.toggle('ringkas', scrollY > 120); // hanya mengecil di layar sempit, lihat gaya.css
    const a = chat.getBoundingClientRect();
    chat.classList.toggle('minggir', [...areas].some((el) => {
      const b = el.getBoundingClientRect();
      return a.top < b.bottom + 8 && a.bottom > b.top - 8 && a.left < b.right + 8;
    }));
  };
  addEventListener('scroll', place, { passive: true });
  addEventListener('resize', place);
  place();
}

/* ---------- Animasi pembuka ---------- */
// Memutar adegan bergantian. Berhenti selamanya setelah orang memilih, dan diam kalau perangkat minta tanpa gerak.
// tampil(nama, kotak) dipanggil setiap adegan berganti dan setiap ukuran kotak berubah.
function pemutar(box, { jeda = 2300, tampil = () => {} } = {}) {
  const buttons = [...box.querySelectorAll('[data-adegan]')];
  const names = buttons.map((b) => b.dataset.adegan);
  const caption = box.querySelector('#hasil');
  let active = names[0];
  let auto = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let visible = true;
  let held = false;

  function go(name) {
    active = name;
    box.dataset.aktif = name;
    for (const b of buttons) {
      const on = b.dataset.adegan === name;
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', `${b.dataset.nama}: ${b.dataset.hasil}`);
      if (on && caption) caption.replaceChildren(Object.assign(document.createElement('b'), { textContent: b.dataset.nama }), b.dataset.hasil);
    }
    tampil(name, box);
  }
  for (const b of buttons) b.addEventListener('click', () => {
    auto = false;
    go(b.dataset.adegan);
  });
  box.addEventListener('pointerenter', (e) => (held = e.pointerType === 'mouse'));
  box.addEventListener('pointerleave', () => (held = false));
  new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)).observe(box);
  new ResizeObserver(() => tampil(active, box)).observe(box);
  setInterval(() => auto && visible && !held && !document.hidden && go(names[(names.indexOf(active) + 1) % names.length]), jeda);
  go(active);
}
// Setiap kali kembali ke Kanban, notenya muncul dulu di chat tempat tugas itu tertimbun, lalu masuk ke papan.
{
  let last = '';
  let timer = 0;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  pemutar($('adegan'), { jeda: 2500, tampil(name, box) {
    if (name === last) return;
    const first = !last;
    last = name;
    clearTimeout(timer);
    delete box.dataset.fase;
    if (name !== 'papan' || still) return;
    if (first) box.classList.add('diam');
    box.dataset.fase = 'chat';
    if (first) requestAnimationFrame(() => requestAnimationFrame(() => box.classList.remove('diam')));
    timer = setTimeout(() => delete box.dataset.fase, first ? 750 : 650);
  } });
}

/* ---------- Alat hitung ---------- */
if ($('angkaA')) {
  const update = () => {
    const a = +$('angkaA').value;
    const b = +$('angkaB').value;
    const hours = Math.round((a * b * 22) / 60); // 22 hari kerja
    $('angkaAT').textContent = a.toLocaleString('id-ID');
    $('angkaBT').textContent = b.toLocaleString('id-ID');
    $('total').textContent = `${hours.toLocaleString('id-ID')} jam`;
  };
  $('angkaA').addEventListener('input', update);
  $('angkaB').addEventListener('input', update);
  update();
}

// Dua tema papan Notes.
{
  const papan = $('papanNotes');
  for (const b of papan.querySelectorAll('.tema button')) b.addEventListener('click', () => {
    papan.dataset.tema = b.dataset.tema;
    for (const x of papan.querySelectorAll('.tema button')) x.setAttribute('aria-pressed', String(x === b));
  });
}
