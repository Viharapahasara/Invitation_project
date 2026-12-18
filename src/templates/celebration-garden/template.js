/**
 * Interactive JS for Botanical Garden Soirée.
 * Subtly animates the invitation card entrance.
 */
(function () {
  var card = document.querySelector('.garden-card');
  if (card) {
    card.style.opacity = '0';
    card.style.transition = 'opacity 0.5s ease';
    requestAnimationFrame(function () {
      card.style.opacity = '1';
    });
  }
})();
