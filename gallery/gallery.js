/*!
 * USNI News horizontal photo gallery — inline embed (no iframe)
 *
 * In a WordPress Custom HTML block:
 *   <div class="usni-gallery" data-gallery="gallery1"></div>
 *   <script src="https://slgusni.github.io/maps/gallery/gallery.js" defer></script>
 *
 * data-gallery is the name of a file in gallery/data/ (without .json).
 * Several galleries can share one post; the script can be included once or
 * with each gallery — it only runs once either way.
 */
(function () {
  'use strict';
  if (window.USNIGallery) { window.USNIGallery.scan(); return; }

  var me = document.currentScript;
  var BASE = (me && me.src) ? me.src.replace(/[^\/?#]*([?#].*)?$/, '')
                            : 'https://slgusni.github.io/maps/gallery/';

  /* All rules are scoped to .usni-gallery and reset the properties WordPress
     themes commonly put on figure, img, figcaption and button. */
  var CSS = [
    '.usni-gallery{--ug-ratio:3/2;position:relative;display:block;width:auto;max-width:none;margin:1.5em 0;padding:0;border:0;clear:both;',
    '  font-family:Georgia,"Times New Roman",serif;line-height:normal;container-type:inline-size}',
    '.usni-gallery *,.usni-gallery *::before,.usni-gallery *::after{box-sizing:border-box}',
    '.usni-gallery .ug-track{display:flex;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;scroll-behavior:smooth;',
    '  -webkit-overflow-scrolling:touch;scrollbar-width:none;margin:0;padding:0;list-style:none}',
    '.usni-gallery .ug-track::-webkit-scrollbar{display:none}',
    '.usni-gallery .ug-track:focus-visible{outline:2px solid #1a1a1a;outline-offset:2px}',
    '.usni-gallery .ug-slide{position:relative;flex:0 0 100%;width:auto;max-width:none;margin:0;padding:0;border:0;background:none;',
    '  scroll-snap-align:start;scroll-snap-stop:always}',
    '.usni-gallery .ug-slide img{display:block;width:100%;max-width:none;height:auto;aspect-ratio:var(--ug-ratio);object-fit:cover;',
    '  margin:0;padding:0;border:0;border-radius:0;box-shadow:none;background:#ddd}',
    '.usni-gallery .ug-slide figcaption{position:absolute;left:0;right:0;bottom:0;margin:0;padding:36px 16px 34px;',
    '  font:normal 13px/1.4 Georgia,"Times New Roman",serif;color:#fff;text-align:left;letter-spacing:normal;text-transform:none;',
    '  text-shadow:0 1px 2px rgba(0,0,0,.5);border:0;',
    '  background:linear-gradient(to top,rgba(0,0,0,.75),rgba(0,0,0,.45) 60%,rgba(0,0,0,0))}',
    '.usni-gallery .ug-slide figcaption:empty{display:none}',

    /* arrows */
    '.usni-gallery .ug-btn{position:absolute;top:50%;z-index:2;width:44px;height:44px;min-width:0;min-height:0;margin:0;padding:0;',
    '  transform:translateY(-50%);display:grid;place-items:center;border:1px solid rgba(255,255,255,.28);border-radius:0;',
    '  background:rgba(17,17,17,.48);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);color:#fff;cursor:pointer;',
    '  font-size:0;line-height:0;text-transform:none;letter-spacing:normal;box-shadow:0 2px 10px rgba(0,0,0,.25);opacity:.8;',
    '  transition:opacity .2s ease,background-color .2s ease,transform .2s ease;-webkit-tap-highlight-color:transparent}',
    '.usni-gallery .ug-btn svg{display:block;width:20px;height:20px;margin:0}',
    '.usni-gallery .ug-btn svg,.usni-gallery .ug-btn svg path{fill:none;stroke:currentColor}',
    '.usni-gallery .ug-prev{left:12px;right:auto}',
    '.usni-gallery .ug-next{right:12px;left:auto}',
    '.usni-gallery:hover .ug-btn,.usni-gallery:focus-within .ug-btn{opacity:1}',
    '@media (hover:hover){.usni-gallery .ug-btn:hover{background:rgba(17,17,17,.72);color:#fff;transform:translateY(-50%) scale(1.06)}}',
    '.usni-gallery .ug-btn:active{transform:translateY(-50%) scale(.94)}',
    '.usni-gallery .ug-btn:focus{outline:none}',
    '.usni-gallery .ug-btn:focus-visible{outline:2px solid #fff;outline-offset:3px;opacity:1}',
    '.usni-gallery .ug-btn:disabled,.usni-gallery:hover .ug-btn:disabled{opacity:0;pointer-events:none}',

    /* dots */
    '.usni-gallery .ug-dots{position:absolute;left:0;right:0;bottom:8px;z-index:2;display:flex;justify-content:center;gap:2px;margin:0;padding:0}',
    '.usni-gallery .ug-dots[hidden]{display:none}',
    '.usni-gallery .ug-dot{width:22px;height:22px;min-width:0;min-height:0;margin:0;padding:0;border:0;border-radius:0;background:none;',
    '  box-shadow:none;cursor:pointer;display:grid;place-items:center;font-size:0;line-height:0;-webkit-tap-highlight-color:transparent}',
    '.usni-gallery .ug-dot::before{content:"";width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.45);',
    '  box-shadow:0 0 2px rgba(0,0,0,.5);transition:background-color .2s ease,transform .2s ease}',
    '.usni-gallery .ug-dot:hover{background:none}',
    '.usni-gallery .ug-dot:hover::before{background:rgba(255,255,255,.8)}',
    '.usni-gallery .ug-dot[aria-current="true"]::before{background:#fff;transform:scale(1.15)}',
    '.usni-gallery .ug-dot:focus{outline:none}',
    '.usni-gallery .ug-dot:focus-visible{outline:2px solid #fff;outline-offset:-3px}',

    /* narrow: sized to the gallery's own width, not the window */
    '@container (max-width:600px){',
    '  .usni-gallery .ug-btn{width:36px;height:36px}',
    '  .usni-gallery .ug-btn svg{width:16px;height:16px}',
    '  .usni-gallery .ug-prev{left:8px}.usni-gallery .ug-next{right:8px}',
    '  .usni-gallery .ug-slide figcaption{font-size:11px;padding:24px 10px 26px}',
    '  .usni-gallery .ug-dots{bottom:6px}',
    '}',
    '@media (prefers-reduced-motion:reduce){',
    '  .usni-gallery .ug-track{scroll-behavior:auto}',
    '  .usni-gallery .ug-btn,.usni-gallery .ug-dot::before{transition:none}',
    '}'
  ].join('\n');

  var SVG_NS = 'http://www.w3.org/2000/svg';
  function chevron(d) {
    var svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    var p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('stroke-width', '2.25');
    p.setAttribute('stroke-linecap', 'round');
    p.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(p);
    return svg;
  }
  function el(tag, cls) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    return e;
  }
  function injectCSS() {
    if (document.getElementById('usni-gallery-css')) return;
    var s = el('style');
    s.id = 'usni-gallery-css';
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }

  var uid = 0;
  function build(root, data) {
    var photos = (data && data.photos) || [];
    if (!photos.length) return;
    var id = 'ug-track-' + (++uid);

    var track = el('div', 'ug-track');
    track.id = id;
    track.tabIndex = 0;
    track.setAttribute('role', 'region');
    track.setAttribute('aria-label', 'Photo gallery');

    var slides = photos.map(function (p, n) {
      var fig = el('figure', 'ug-slide');
      var img = el('img');
      if (/^https?:\/\//.test(p.src || '')) img.src = p.src;
      img.alt = p.alt || '';
      img.decoding = 'async';
      if (n > 0) img.loading = 'lazy';
      var cap = el('figcaption');
      cap.textContent = p.caption || '';
      fig.appendChild(img);
      fig.appendChild(cap);
      track.appendChild(fig);
      return fig;
    });

    function button(cls, label, d) {
      var b = el('button', 'ug-btn ' + cls);
      b.type = 'button';
      b.setAttribute('aria-label', label);
      b.setAttribute('aria-controls', id);
      b.appendChild(chevron(d));
      return b;
    }
    var prev = button('ug-prev', 'Previous photo', 'M15 5l-7 7 7 7');
    var next = button('ug-next', 'Next photo', 'M9 5l7 7-7 7');

    var dotsWrap = el('div', 'ug-dots');
    dotsWrap.setAttribute('role', 'group');
    dotsWrap.setAttribute('aria-label', 'Choose photo');
    var dots = slides.map(function (_, n) {
      var b = el('button', 'ug-dot');
      b.type = 'button';
      b.setAttribute('aria-label', 'Photo ' + (n + 1) + ' of ' + slides.length);
      b.setAttribute('aria-controls', id);
      b.addEventListener('click', function () { go(n); });
      dotsWrap.appendChild(b);
      return b;
    });
    if (slides.length < 2) dotsWrap.hidden = true;

    root.textContent = '';
    root.appendChild(track);
    root.appendChild(prev);
    root.appendChild(next);
    root.appendChild(dotsWrap);

    function idx() { return Math.round(track.scrollLeft / Math.max(1, track.clientWidth)); }
    function go(i) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      track.scrollTo({ left: i * track.clientWidth });
    }
    function update() {
      var i = idx();
      prev.disabled = i <= 0;
      next.disabled = i >= slides.length - 1;
      dots.forEach(function (d, n) { d.setAttribute('aria-current', n === i ? 'true' : 'false'); });
    }

    prev.addEventListener('click', function () { go(idx() - 1); });
    next.addEventListener('click', function () { go(idx() + 1); });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(idx() + 1); }
      if (e.key === 'ArrowLeft')  { e.preventDefault(); go(idx() - 1); }
    });
    var t;
    track.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(update, 50); }, { passive: true });

    // keep the current photo in view when the column width changes
    var lastW = track.clientWidth, cur = 0;
    function onResize() {
      if (track.clientWidth === lastW) return;
      var prevBehavior = track.style.scrollBehavior;
      track.style.scrollBehavior = 'auto';
      track.scrollLeft = cur * track.clientWidth;
      track.style.scrollBehavior = prevBehavior;
      lastW = track.clientWidth;
      update();
    }
    track.addEventListener('scroll', function () { cur = idx(); }, { passive: true });
    if ('ResizeObserver' in window) new ResizeObserver(onResize).observe(track);
    else window.addEventListener('resize', onResize);

    update();
  }

  function scan() {
    var roots = document.querySelectorAll('.usni-gallery[data-gallery]:not([data-ug-ready])');
    Array.prototype.forEach.call(roots, function (root) {
      root.setAttribute('data-ug-ready', '1');
      var name = root.getAttribute('data-gallery') || '';
      if (!/^[A-Za-z0-9_-]+$/.test(name)) { console.warn('USNI gallery: bad name', name); return; }
      fetch(BASE + 'data/' + name + '.json', { credentials: 'omit' })
        .then(function (r) { if (!r.ok) throw new Error(r.status + ' ' + name); return r.json(); })
        .then(function (d) { build(root, d); })
        .catch(function (e) { console.warn('USNI gallery: could not load', name, e); });
    });
  }

  window.USNIGallery = { scan: scan };
  injectCSS();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan);
  else scan();
})();
