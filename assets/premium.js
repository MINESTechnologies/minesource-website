{
const hd = document.getElementById('hd');
if (hd && !document.body.classList.contains('inner')) { const f = () => hd.classList.toggle('solid', scrollY > 60); addEventListener('scroll', f, {passive: true}); f(); }
const b = document.querySelector('.burger'), n = document.querySelector('header nav');
if (b) b.addEventListener('click', () => { const o = n.classList.toggle('open'); b.setAttribute('aria-expanded', o); });
document.querySelectorAll('.flag').forEach(f => f.tabIndex = 0);
const cnt = document.getElementById('dcount'); if (cnt) cnt.textContent = document.querySelectorAll('.flag').length;
const t = document.getElementById('dtoggle');
const set = c => { document.body.classList.toggle('clean', c); if (t) t.textContent = c ? 'Show marks' : 'Hide marks'; };
let clean = false; try { clean = localStorage.getItem('ms2-clean') === '1'; } catch (x) {}
set(clean);
if (t) t.addEventListener('click', () => { clean = !clean; set(clean); try { localStorage.setItem('ms2-clean', clean ? '1' : '0'); } catch (x) {} });
document.querySelectorAll('form.cform').forEach(f => f.addEventListener('submit', ev => { ev.preventDefault(); if (!f.reportValidity()) return; const ok = f.querySelector('.ok'); ok.style.display = 'block'; ok.textContent = 'Thank you. This preview does not send messages yet; the live site will deliver this to info@minesource.in.'; }));
for (const c of document.querySelectorAll('.stack td')) { let i = 0, p = c; while (p = p.previousElementSibling) i += p.colSpan; c.dataset.l = c.closest('table').rows[0].cells[i]?.textContent || ''; }
const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), {threshold: .08});
document.querySelectorAll('.rv').forEach(el => io.observe(el));
}