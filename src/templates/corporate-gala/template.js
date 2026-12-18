/**
 * Interactive JS for Founders' Executive Gala.
 * Adds subtle fade-in presentation on load.
 */
(function () {
  var frame = document.querySelector('.gala-frame');
  if (frame) {
    frame.style.opacity = '0';
    frame.style.transition = 'opacity 0.5s ease';
    requestAnimationFrame(function () {
      frame.style.opacity = '1';
    });
  }
})();
