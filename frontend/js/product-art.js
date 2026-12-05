/*
 * product-art.js - designed illustrations used instead of photographs.
 *
 * The Product entity has no image field, so each product gets an illustrated
 * tile. Known demo products get a drawn object; any other product (for example
 * one you add to the database later) gets a tasteful monogram tile, so there
 * is never a broken <img>. To use real photos later, add an ImageUrl to the
 * API and render an <img> in ui.js when it is present.
 */
window.StockGuard = window.StockGuard || {};

(function () {
  const INK = '#1e1a17';
  const CREAM = '#f4ecdd';

  const artworks = [
    {
      match: /rooibos|tea/i,
      background: '#c9d3b8',
      shapes: `
        <circle cx="200" cy="210" r="120" fill="#b8c4a3"/>
        <rect x="130" y="170" width="140" height="190" rx="6" fill="#b8582f"/>
        <rect x="124" y="150" width="152" height="34" rx="4" fill="#9c4524"/>
        <rect x="150" y="225" width="100" height="80" fill="${CREAM}"/>
        <path d="M170 262q15-22 30 0t30 0" stroke="#5e7a5a" stroke-width="5" fill="none" stroke-linecap="round"/>
        <path d="M200 128c0-26 20-26 20-50" stroke="${INK}" stroke-width="3" fill="none" opacity=".35" stroke-linecap="round"/>`
    },
    {
      match: /biltong/i,
      background: '#e3c9a8',
      shapes: `
        <rect x="95" y="190" width="210" height="140" rx="4" fill="#7a3b22"/>
        <rect x="95" y="190" width="210" height="34" fill="#5f2d1a"/>
        <rect x="125" y="245" width="150" height="62" fill="${CREAM}"/>
        <path d="M140 276h120" stroke="${INK}" stroke-width="3" opacity=".6"/>
        <path d="M140 292h80" stroke="${INK}" stroke-width="3" opacity=".6"/>
        <path d="M120 190q30-60 80-50t80 50" fill="none" stroke="${INK}" stroke-width="3"/>
        <rect x="170" y="110" width="12" height="70" rx="6" fill="#7a3b22" transform="rotate(-14 176 145)"/>
        <rect x="205" y="102" width="12" height="76" rx="6" fill="#9c4524" transform="rotate(8 211 140)"/>`
    },
    {
      match: /honey/i,
      background: '#ecd9a3',
      shapes: `
        <ellipse cx="200" cy="205" rx="108" ry="108" fill="#e1c677" opacity=".6"/>
        <rect x="132" y="150" width="136" height="190" rx="22" fill="#c99a2e"/>
        <rect x="140" y="120" width="120" height="40" rx="6" fill="${INK}"/>
        <rect x="150" y="215" width="100" height="84" fill="${CREAM}"/>
        <path d="M200 232l14 8v16l-14 8-14-8v-16z" fill="none" stroke="#b8582f" stroke-width="4"/>
        <path d="M200 148v36q0 16 12 16" stroke="#e8b84a" stroke-width="12" fill="none" stroke-linecap="round"/>`
    },
    {
      match: /mug|cup/i,
      background: '#dcc3a6',
      shapes: `
        <circle cx="200" cy="215" r="125" fill="#cfb08a" opacity=".55"/>
        <path d="M120 170h150l-12 150q-2 22-26 22h-74q-24 0-26-22z" fill="#b8582f"/>
        <path d="M270 200q58 4 48 52t-62 40" fill="none" stroke="#b8582f" stroke-width="20" stroke-linecap="round"/>
        <ellipse cx="195" cy="170" rx="75" ry="14" fill="#7a3b22"/>
        <path d="M130 250q60 18 128 0" stroke="${CREAM}" stroke-width="5" fill="none" opacity=".75"/>
        <path d="M130 275q60 18 124 0" stroke="${CREAM}" stroke-width="3" fill="none" opacity=".5"/>`
    },
    {
      match: /tote|bag|shweshwe/i,
      background: '#c3ccd6',
      shapes: `
        <path d="M150 180q0-85 50-85t50 85" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
        <rect x="100" y="175" width="200" height="190" rx="4" fill="#2d4a6b"/>
        <g fill="none" stroke="${CREAM}" stroke-width="3" opacity=".75">
          <circle cx="150" cy="225" r="14"/><circle cx="200" cy="225" r="14"/><circle cx="250" cy="225" r="14"/>
          <circle cx="175" cy="272" r="14"/><circle cx="225" cy="272" r="14"/>
          <circle cx="150" cy="319" r="14"/><circle cx="200" cy="319" r="14"/><circle cx="250" cy="319" r="14"/>
        </g>`
    },
    {
      match: /rusk|biscuit/i,
      background: '#ead7b8',
      shapes: `
        <rect x="108" y="200" width="184" height="150" rx="6" fill="#5e7a5a"/>
        <rect x="100" y="180" width="200" height="34" rx="4" fill="#4a6347"/>
        <rect x="132" y="240" width="136" height="76" fill="${CREAM}"/>
        <path d="M150 278h100" stroke="${INK}" stroke-width="3" opacity=".6"/>
        <rect x="140" y="118" width="46" height="70" rx="8" fill="#c99a2e" transform="rotate(-18 163 153)"/>
        <rect x="190" y="104" width="46" height="78" rx="8" fill="#b8582f" transform="rotate(10 213 143)"/>
        <rect x="232" y="124" width="40" height="62" rx="8" fill="#c99a2e" transform="rotate(26 252 155)"/>`
    }
  ];

  const monogramBackgrounds = ['#c9d3b8', '#e3c9a8', '#ecd9a3', '#dcc3a6', '#c3ccd6', '#ead7b8'];

  function render(product) {
    const art = artworks.find((a) => a.match.test(product.name));

    if (art) {
      return `<svg viewBox="0 0 400 500" role="img" aria-label="Illustration of ${escapeAttr(product.name)}" preserveAspectRatio="xMidYMid slice">
        <rect width="400" height="500" fill="${art.background}"/>
        <ellipse cx="200" cy="398" rx="130" ry="14" fill="${INK}" opacity=".12"/>
        ${art.shapes}</svg>`;
    }

    // Fallback for products we have no drawing for: a monogram tile.
    const background = monogramBackgrounds[product.id % monogramBackgrounds.length];
    const initial = escapeAttr((product.name.trim()[0] || '?').toUpperCase());
    return `<svg viewBox="0 0 400 500" role="img" aria-label="${escapeAttr(product.name)}" preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="500" fill="${background}"/>
      <circle cx="200" cy="220" r="110" fill="none" stroke="${INK}" stroke-width="2" opacity=".35"/>
      <text x="200" y="262" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="140" fill="${INK}" opacity=".8">${initial}</text></svg>`;
  }

  function escapeAttr(value) {
    return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  StockGuard.productArt = { render, escapeHtml: escapeAttr };
})();
