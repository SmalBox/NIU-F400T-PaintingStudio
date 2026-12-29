const $ = s => document.querySelector(s);
const box = $('#lightbox');
const imgs = [...document.querySelectorAll('[data-index]')];
const film = F400TFilm.mount($('#film'), '../assets/cover.webp');
const chapters = [...document.querySelectorAll('.chapter button')];

if (F400TFilm.available) {
  $('.nav a[href="#film"]').textContent = '短片';
  $('.chapter').hidden = false;
  document.querySelectorAll('[data-at]').forEach(b => {
    b.onclick = () => {
      const at = Number(b.dataset.at);
      film.play(at, undefined, "chapter");
      chapters.forEach((item, i) => item.classList.toggle('current',
        at >= Number(item.dataset.at) && (!chapters[i+1] || at < Number(chapters[i+1].dataset.at))));
      $('#film').scrollIntoView({block: 'center'});
    };
  });
} else {
  $('.chapter').remove();
  document.querySelectorAll('[data-at]').forEach(b => b.remove());
}

let index = 0;
function show(i) {
  index = (i + imgs.length) % imgs.length;
  const a = imgs[index];
  $('#zoom').src = $('#save').href = a.href;
  $('#zoom').alt = $('#title').textContent = a.firstElementChild.alt;
  $('#num').textContent = String(index+1).padStart(2,'0') + ' / ' + imgs.length;
}
imgs.forEach((a, i) => a.onclick = e => {
  if (!box.showModal || e.ctrlKey || e.metaKey) return;
  e.preventDefault();
  film.cover();
  chapters.forEach(item => item.classList.remove('current'));
  show(i);
  box.showModal();
  const n = Number(a.dataset.index);
  const category = n <= 5 ? "bike" : n <= 9 ? "seat" : n >= 11 ? "front" : "other";
  window.f400tStats?.track("poster_open", {category});
});
document.addEventListener("click", e => {
  const link = e.target.closest("a[download]");
  if (!link || e.defaultPrevented) return;
  const asset = link.href.endsWith(".pdf") ? "sample_pdf" :
    /\/(both|side|front)\.webp$/.test(link.href) ? "comparison" : "poster";
  window.f400tStats?.track("download_click", {asset});
});
$('#close').onclick = () => box.close();
$('#prev').onclick = () => show(index-1);
$('#next').onclick = () => show(index+1);
document.onkeydown = e => {
  if (!box.open) return;
  if (e.key === 'ArrowLeft') show(index-1);
  if (e.key === 'ArrowRight') show(index+1);
};
box.onclick = e => { if (e.target === box) box.close(); };
