// Invented watches for demo mode, in the same format as the Watch Database API.
// The brands do not exist and the pictures are drawn in code, so no key is needed.

const PAGE_SIZE = 9;
const ALL_BRANDS_ID = 9000;

export const DEMO_BRAND_TO_ID = {
  "All demo brands": ALL_BRANDS_ID,
  "Corvane": 9001,
  "Fjordlight": 9002,
  "Vesper & Crane": 9003,
};

// brand, model, price, year, movement, look
const CATALOGUE = [
  ["Fjordlight", "Tide Diver", 850, "2021", "Automatic", { style: "diver", dial: "#123f63", metal: "steel", strap: "#16324a" }],
  ["Vesper & Crane", "Midnight Chrono", 4200, "2019", "Automatic", { style: "chrono", dial: "#15181d", metal: "gold", strap: "#231a16" }],
  ["Corvane", "Classic 38", 620, "2018", "Manual", { style: "classic", dial: "#f4eee0", metal: "gold", strap: "#6b3f22" }],
  ["Vesper & Crane", "Emerald Dress", 7800, "2022", "Manual", { style: "classic", dial: "#0f5a41", metal: "gold", strap: "#123127" }],
  ["Fjordlight", "Polar Field", 480, "2020", "Quartz", { style: "field", dial: "#eef1f2", metal: "steel", strap: "#58636b" }],
  ["Corvane", "Racer Panda", 2950, "2017", "Automatic", { style: "chrono", dial: "#f2f0ea", sub: "#1b1e23", metal: "steel", strap: "#1b1e23" }],
  ["Fjordlight", "Deep Red", 1350, "2023", "Automatic", { style: "diver", dial: "#741c22", metal: "steel", strap: "#2a1214" }],
  ["Corvane", "Night Patrol", 390, "2016", "Quartz", { style: "field", dial: "#1c211d", metal: "dark", strap: "#3f4a33" }],
  ["Vesper & Crane", "Rose Minute", 11500, "2024", "Manual", { style: "classic", dial: "#e9c9bb", metal: "rose", strap: "#7a4036" }],
  ["Corvane", "Harbour Diver", 1700, "2020", "Automatic", { style: "diver", dial: "#17191d", metal: "gold", strap: "#1c1c1f" }],
  ["Fjordlight", "Aurora Chrono", 3600, "2022", "Automatic", { style: "chrono", dial: "#0f5550", metal: "steel", strap: "#16322f" }],
  ["Vesper & Crane", "Blue Hour", 9400, "2021", "Manual", { style: "classic", dial: "#1f3c78", metal: "rose", strap: "#1a2747" }],
];

const METALS = {
  steel: ["#f4f6f8", "#8d979f", "#d5dbe0"],
  gold: ["#f8e3a1", "#a87a22", "#e2bd5c"],
  rose: ["#f6d3c2", "#a9644c", "#dc9f87"],
  dark: ["#6d747b", "#23272b", "#474d53"],
};

function isLight(hex) {
  const n = parseInt(hex.slice(1), 16);
  return ((n >> 16) + ((n >> 8) & 255) + (n & 255)) / 3 > 150;
}

// Draws one watch as an SVG and returns it as a data URL that works in <img>
function drawWatch({ style, dial, sub, metal, strap }) {
  const [light, dark, mid] = METALS[metal];
  const ink = isLight(dial) ? "#2b2620" : "#f3ead2";
  const accent = isLight(dial) ? dark : mid;

  const marks = Array.from({ length: 12 }, (_, hour) => {
    const turn = `transform="rotate(${hour * 30} 200 200)"`;
    const big = hour % 3 === 0;
    if (style === "diver") {
      return big
        ? `<rect x="194" y="116" width="12" height="24" rx="3" fill="${ink}" ${turn}/>`
        : `<circle cx="200" cy="125" r="7" fill="${ink}" ${turn}/>`;
    }
    if (style === "field") {
      return `<path d="M200 113l${big ? 9 : 5} ${big ? 22 : 14}h-${big ? 18 : 10}z" fill="${ink}" ${turn}/>`;
    }
    return `<rect x="${big ? 197 : 198.5}" y="111" width="${big ? 6 : 3}" height="${big ? 24 : 17}" rx="1.5" fill="${accent}" ${turn}/>`;
  }).join("");

  // 60 minute marks drawn as one dashed circle
  const minutes = `<circle cx="200" cy="200" r="95" fill="none" stroke="${ink}" stroke-opacity=".55" stroke-width="5" pathLength="60" stroke-dasharray=".14 .86" stroke-dashoffset=".07"/>`;

  const bezel = style === "diver"
    ? `<circle cx="200" cy="200" r="113" fill="none" stroke="${dial}" stroke-width="16"/>` +
      Array.from({ length: 12 }, (_, i) =>
        `<path d="M200 81v${i % 3 ? 7 : 12}" stroke="#f3ead2" stroke-width="3" transform="rotate(${i * 30} 200 200)"/>`).join("")
    : "";

  const subdials = style === "chrono"
    ? [[160, 200], [240, 200], [200, 242]].map(([x, y]) =>
        `<circle cx="${x}" cy="${y}" r="21" fill="${sub ?? "#ffffff"}" fill-opacity="${sub ? 1 : 0.12}" stroke="${accent}" stroke-width="1.5"/>` +
        `<path d="M${x} ${y}l7-11" stroke="${sub ? "#f3ead2" : ink}" stroke-width="2.5" stroke-linecap="round"/>`).join("")
    : "";

  const pushers = style === "chrono"
    ? `<rect x="312" y="148" width="20" height="13" rx="4" fill="${mid}" transform="rotate(-24 322 154)"/>` +
      `<rect x="312" y="239" width="20" height="13" rx="4" fill="${mid}" transform="rotate(24 322 246)"/>`
    : "";

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
<defs>
<linearGradient id="m" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${light}"/><stop offset=".5" stop-color="${dark}"/><stop offset="1" stop-color="${light}"/></linearGradient>
<linearGradient id="s" x1="0" x2="1"><stop stop-color="#000" stop-opacity=".45"/><stop offset=".25" stop-color="#fff" stop-opacity=".1"/><stop offset=".75" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>
<radialGradient id="d" cx=".38" cy=".3" r=".85"><stop stop-color="#fff" stop-opacity=".26"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".32"/></radialGradient>
</defs>
<ellipse cx="206" cy="212" rx="136" ry="134" fill="#000" opacity=".13"/>
<g id="b"><path d="M146 0h108l8 104H138z" fill="${strap}"/><path d="M146 0h108l8 104H138z" fill="url(#s)"/><path d="M154 0l-6 98M246 0l6 98" stroke="#fff" stroke-opacity=".4" stroke-width="2" stroke-dasharray="7 5"/></g>
<g transform="rotate(180 200 200)"><path d="M146 0h108l8 104H138z" fill="${strap}"/><path d="M146 0h108l8 104H138z" fill="url(#s)"/><path d="M154 0l-6 98M246 0l6 98" stroke="#fff" stroke-opacity=".4" stroke-width="2" stroke-dasharray="7 5"/></g>
<path d="M126 74h20v56h-20zM254 74h20v56h-20zM126 270h20v56h-20zM254 270h20v56h-20z" fill="url(#m)"/>
${pushers}<rect x="321" y="187" width="20" height="26" rx="5" fill="${mid}" stroke="${dark}"/>
<circle cx="200" cy="200" r="126" fill="url(#m)"/><circle cx="200" cy="200" r="120" fill="${mid}"/>
${bezel}<circle cx="200" cy="200" r="104" fill="${dark}"/><circle cx="200" cy="200" r="101" fill="${dial}"/><circle cx="200" cy="200" r="101" fill="url(#d)"/>
${minutes}${marks}${subdials}
<g stroke-linecap="round" fill="none"><path d="M200 200L163 163" stroke="${accent}" stroke-width="9"/><path d="M200 200L252 147" stroke="${accent}" stroke-width="6"/><path d="M191 224L218 118" stroke="#c8382f" stroke-width="2"/></g>
<circle cx="200" cy="200" r="7" fill="${mid}" stroke="${dark}"/>
<path d="M118 158a92 92 0 0 1 70-50c-34 18-52 40-62 72z" fill="#fff" opacity=".1"/>
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const DEMO_WATCHES = CATALOGUE.map(function toApiFormatCB([brand, name, price, year, movement, look], index) {
  return {
    watchId: 900001 + index,
    makeName: brand,
    modelName: name,
    priceInEuro: price,
    yearProducedName: year,
    movementName: movement,
    reference: `DEMO-${String(index + 1).padStart(3, "0")}`,
    url: drawWatch(look),
  };
});

// Same contract as the API call in gameSource.js: a promise with one page of watches
export function fetchDemoWatches(brandId, page) {
  const matching = DEMO_WATCHES.filter(function isBrandCB(watch) {
    return brandId === ALL_BRANDS_ID || DEMO_BRAND_TO_ID[watch.makeName] === brandId;
  });
  const start = (page - 1) * PAGE_SIZE;
  return Promise.resolve({ watches: matching.slice(start, start + PAGE_SIZE) });
}
