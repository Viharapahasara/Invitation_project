/**
 * Interactive JavaScript for Ivory & Gold Wedding Suite.
 * Handles the envelope reveal button and live days-remaining countdown.
 */
(function () {
  var openBtn = document.getElementById('openInviteBtn');
  var banner = document.getElementById('envelopeBanner');
  var card = document.getElementById('cardContainer');

  // Reveal the invitation card when the guest clicks "Open Invitation"
  if (openBtn && banner && card) {
    openBtn.addEventListener('click', function () {
      banner.classList.add('is-hidden');
      card.classList.add('is-visible');
    });
  }

  // Optional countdown calculation if a valid date string is provided
  var countdownBox = document.getElementById('countdownBox');
  var countdownText = document.getElementById('countdownText');
  if (countdownBox && countdownText) {
    var rawDate = countdownBox.getAttribute('data-date');
    var parsed = rawDate ? Date.parse(rawDate) : NaN;
    if (!isNaN(parsed)) {
      var diffDays = Math.ceil((parsed - Date.now()) / (1000 * 60 * 60 * 24));
      if (diffDays > 0) {
        countdownText.textContent = diffDays + ' days until the celebration';
      } else if (diffDays === 0) {
        countdownText.textContent = 'Today is the celebration day';
      }
    }
  }
})();
