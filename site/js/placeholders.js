/** Swaps any photo that fails to load for a "photo coming soon" box. */
function initPlaceholders(doc) {
  for (const img of doc.querySelectorAll('img')) {
    const swap = () => {
      const box = doc.createElement('div');
      box.className = 'placeholder';
      box.setAttribute('role', 'img');
      box.setAttribute('aria-label', img.alt);
      img.replaceWith(box);
    };
    if (img.complete && img.naturalWidth === 0) swap();
    else img.addEventListener('error', swap);
  }
}

if (typeof module !== 'undefined') module.exports = { initPlaceholders };
