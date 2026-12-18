/**
 * Interactive JS for Champagne Milestone Birthday.
 * Subtly fades the card into view on load.
 */
(function () {
  var card = document.querySelector('.bday-card');
  if (card) {
    card.style.opacity = '0';
    card.style.transform = 'translateY(8px)';
    card.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
    requestAnimationFrame(function () {
      card.style.opacity = '1';
      card.style.transform = 'translateY(0)';
    });
  }
})();
