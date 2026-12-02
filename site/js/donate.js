/**
 * The Donate link sends each visitor to a randomly chosen real shelter or zoo.
 * Add or remove organizations here.
 */
const DONATION_LINKS = [
  'https://www.pinelandsunleashedrescueco.org/give-1',
  'https://give.phillyzoo.org/give/428528/',
  'https://acctphilly.org/donate-today/',
];

/** Picks one link; `random` is injectable for tests. */
function pickDonation(links, random = Math.random) {
  return links[Math.floor(random() * links.length)];
}

/**
 * Re-rolls the link's href just before it's followed. It stays a plain link
 * (no window.open), so it works without JS and isn't caught by popup blockers.
 */
function initDonate(doc) {
  const link = doc.querySelector('a.donate');
  const reroll = () => { link.href = pickDonation(DONATION_LINKS); };
  link.addEventListener('pointerdown', reroll);
  link.addEventListener('focus', reroll);
}

if (typeof module !== 'undefined') module.exports = { DONATION_LINKS, pickDonation, initDonate };
