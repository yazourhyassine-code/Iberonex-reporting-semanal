// Componentes compartidos: iconos + helpers
const { useState, useEffect, useMemo, useRef } = React;

// ── Continent / region helpers ────────────────────────────────
function getContinent(region) {
  if (!region) return null;
  if (region.indexOf("África") === 0 || region.startsWith("Africa") || region === "Sahel") return "AFRICA";
  if (region.indexOf("América") === 0 || region.indexOf("Centroamérica") === 0 ||
      region.indexOf("America") === 0 || region.indexOf("Caribe") !== -1 ||
      region === "Andina" || region === "Cono Sur") return "LATAM";
  return null;
}

// ── Priority model (ALTA / MEDIA / BAJA) ──────────────────────
const PRIORITY_RANK = { ALTA: 0, MEDIA: 1, BAJA: 2 };

function urgencyToPriority(u) {
  // Semana 1 used urgency colors → map to priority labels
  if (u === "red") return "ALTA";
  if (u === "orange") return "MEDIA";
  return "BAJA"; // yellow + green → BAJA
}

// Split a "fact → impact" string into [info, impact]
function splitFact(fact) {
  if (!fact) return ["", ""];
  const arrow = fact.indexOf("→");
  if (arrow === -1) return [fact, ""];
  return [fact.slice(0, arrow).trim(), fact.slice(arrow + 1).trim()];
}

// "Sondeo IBERONEX" es una fuente interna y se oculta como solicitado.
function normalizeSource(src) {
  if (!src) return "";
  const s = String(src).trim();
  if (/sondeo\s*iberonex/i.test(s)) return "";
  return s;
}

// ── Unified entry extraction across week formats ──────────────
// Returns array of { country, region, title, info, impact, suggestion,
//                    priority, source, origin?, owner?, decision?, type? }
function getEntries(week, continent) {
  if (!week) return [];

  if (week.format === "tables" && week.tables) {
    const tab = continent === "AFRICA" ? week.tables.AFRICA : week.tables.LATAM;
    if (!tab) return [];
    return tab.rows.map((r, i) => ({
      _id: continent + "-" + i,
      country: r.country,
      region: r.region || "",
      title: null,
      info: r.info,
      impact: r.impact,
      suggestion: r.suggestion,
      priority: r.priority,
      source: normalizeSource(r.source),
      origin: r.origin
    }));
  }

  // Signal format (Semana 1)
  return (week.signals || [])
    .filter(s => getContinent(s.region) === continent)
    .map(s => {
      const [info, impactSynth] = splitFact(s.fact || "");
      return {
        _id: s.id,
        country: s.country,
        region: s.region || "",
        title: null,
        info: info || s.headline,
        impact: impactSynth || "",
        suggestion: s.implication,
        priority: urgencyToPriority(s.urgency),
        source: normalizeSource(s.source ? s.source.name : ""),
        origin: null,
        owner: s.owner,
        decision: s.decision,
        type: s.type
      };
    });
}

// Get countries for a continent, grouped, sorted by priority then name
function getCountries(week, continent) {
  const entries = getEntries(week, continent);
  const map = new Map();
  entries.forEach(e => {
    if (!map.has(e.country)) {
      map.set(e.country, { country: e.country, region: e.region, entries: [] });
    }
    map.get(e.country).entries.push(e);
  });
  const list = Array.from(map.values()).map(c => {
    // Highest priority across this country
    let top = "BAJA";
    c.entries.forEach(e => {
      if (PRIORITY_RANK[e.priority] < PRIORITY_RANK[top]) top = e.priority;
    });
    c.topPriority = top;
    // First entry of the highest priority (for the one-liner)
    const sorted = [...c.entries].sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);
    c.lead = sorted[0];
    c.altaCount = c.entries.filter(e => e.priority === "ALTA").length;
    return c;
  });
  return list.sort((a, b) => {
    if (PRIORITY_RANK[a.topPriority] !== PRIORITY_RANK[b.topPriority])
      return PRIORITY_RANK[a.topPriority] - PRIORITY_RANK[b.topPriority];
    return a.country.localeCompare(b.country, "es");
  });
}

// Counts for a continent
function getContinentStats(week, continent) {
  const entries = getEntries(week, continent);
  const countries = new Set(entries.map(e => e.country));
  return {
    entries: entries.length,
    countries: countries.size,
    alta: entries.filter(e => e.priority === "ALTA").length,
    media: entries.filter(e => e.priority === "MEDIA").length,
    baja: entries.filter(e => e.priority === "BAJA").length
  };
}

// Existing helpers (kept for backwards compat)
function groupByCountry(signals) {
  const m = new Map();
  signals.forEach(s => {
    if (!m.has(s.country)) m.set(s.country, { country: s.country, region: s.region, signals: [] });
    m.get(s.country).signals.push(s);
  });
  return Array.from(m.values());
}
function topUrgency(signals) {
  const order = ["red", "orange", "yellow", "green"];
  for (const u of order) {
    if (signals.some(s => s.urgency === u)) return u;
  }
  return "green";
}

// ── Reusable atoms ────────────────────────────────────────────
function PriorityPill({ value, size = "md" }) {
  if (!value) return null;
  return <span className={"prio-pill prio-" + value.toLowerCase() + " prio-" + size}>{value}</span>;
}

function PriorityDot({ value }) {
  if (!value) return null;
  return <span className={"prio-dot prio-dot-" + value.toLowerCase()} aria-label={value}></span>;
}

function OriginBadge({ value }) {
  if (!value) return null;
  const tooltip = value === "PDF"
    ? "Dato extraído del sondeo IBERONEX"
    : "Información fresca investigada en la web";
  return <span className={"origin-badge origin-" + value.toLowerCase()} title={tooltip}>{value}</span>;
}

function Icon({ name, size = 16 }) {
  const sw = 1.6;
  switch (name) {
    case "search":
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor">
          <circle cx="7" cy="7" r="5" strokeWidth={sw} />
          <line x1="10.5" y1="10.5" x2="14" y2="14" strokeWidth={sw} strokeLinecap="round" />
        </svg>
      );
    case "arrow-right":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M5 12h14M13 5l7 7-7 7" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "arrow-left":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M19 12H5M11 5l-7 7 7 7" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "chevron-left":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M15 18l-6-6 6-6" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "chevron-right":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M9 18l6-6-6-6" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "external":
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor">
          <path d="M6 3H3v10h10v-3M9 3h4v4M13 3l-6 6" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "alert":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M12 9v4M12 17h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    default:
      return null;
  }
}

Object.assign(window, {
  getContinent, groupByCountry, topUrgency, Icon,
  PRIORITY_RANK, urgencyToPriority, splitFact,
  getEntries, getCountries, getContinentStats,
  PriorityPill, PriorityDot, OriginBadge
});
