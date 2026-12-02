/**
 * Section-to-section navigation: arrow/page keys and the floating ▼ button.
 */

const KEY_ACTIONS = {
  ArrowDown: 'next',
  PageDown: 'next',
  ArrowUp: 'prev',
  PageUp: 'prev',
};

/**
 * Index of the section to move to.
 * 'next'/'prev' stop at the ends; 'button' wraps from the last section to the top.
 */
function targetIndex(current, count, action) {
  const last = count - 1;
  if (action === 'button') return current >= last ? 0 : current + 1;
  const step = action === 'next' ? 1 : -1;
  return Math.min(last, Math.max(0, current + step));
}

/** Navigation action for a key, or null to leave the key to the browser. */
function actionForKey(key) {
  return KEY_ACTIONS[key] || null;
}

/**
 * Drops focus left on a link in a section we just scrolled away from,
 * so Enter can't follow a link the visitor can no longer see.
 */
function releaseFocus(doc, target) {
  const active = doc.activeElement;
  const section = active && active.closest ? active.closest('.slide') : null;
  if (section && section !== target) active.blur();
}

function updateButton(button, isLast) {
  button.textContent = isLast ? '▲' : '▼';
  button.setAttribute('aria-label', isLast ? 'Back to top' : 'Next section');
}

/** Wires keyboard and button navigation to the page's .slide sections. */
function initNav(doc) {
  const sections = [...doc.querySelectorAll('.slide')];
  const button = doc.querySelector('.next');
  let current = 0;

  const goTo = (action) => {
    const target = sections[targetIndex(current, sections.length, action)];
    releaseFocus(doc, target);
    target.scrollIntoView();
  };

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      current = sections.indexOf(entry.target);
      updateButton(button, current === sections.length - 1);
    }
  }, { threshold: 0.6 });
  sections.forEach((section) => observer.observe(section));

  doc.addEventListener('keydown', (event) => {
    const action = actionForKey(event.key);
    if (!action || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    goTo(action);
  });

  button.addEventListener('click', () => goTo('button'));
}

if (typeof module !== 'undefined') module.exports = { targetIndex, actionForKey, releaseFocus, initNav };
