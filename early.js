// Pre-hide reveal targets to avoid a flash of content; removed if GSAP fails to load.
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.documentElement.classList.add('has-motion');
}
setTimeout(function () {
  if (!window.gsap) document.documentElement.classList.remove('has-motion');
}, 4000);
