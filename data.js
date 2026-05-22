// Iberonex — Informe semanal
// Datos compartidos + bootstrap del historial de semanas.
// Cada semana se carga desde su propio archivo (data-w1.js, data-w2.js, …)
// y se registra mediante IBERONEX_addWeek({...}).

window.VEILLE_LEGEND = {
  urgency: {
    red:    { label: "Acción inmediata", short: "Inmediato",   weight: 4 },
    orange: { label: "Esta semana",      short: "Corto plazo", weight: 3 },
    yellow: { label: "Vigilancia",       short: "Vigilar",     weight: 2 },
    green:  { label: "Seguimiento",      short: "Bajo",        weight: 1 }
  },
  decisions: {
    "DECIDIR":   { label: "Decidir",   note: "" },
    "ACTUAR":    { label: "Actuar",    note: "" },
    "ACELERAR":  { label: "Acelerar",  note: "" },
    "ADAPTAR":   { label: "Adaptar",   note: "" },
    "VIGILAR":   { label: "Vigilar",   note: "" },
    "SUSPENDER": { label: "Suspender", note: "" }
  },
  types: {
    "O": { label: "Oportunidad" },
    "R": { label: "Riesgo" },
    "M": { label: "Mixto" }
  },
  owners: {
    "DG":   "Dirección General",
    "MKT":  "Marketing",
    "PROG": "Programas",
    "OPS":  "Operaciones",
    "FIN":  "Finanzas",
    "ADM":  "Administración",
    "DG_MKT":   "Dirección General + Marketing",
    "DG_PROG":  "Dirección General + Programas",
    "DG_FIN":   "Dirección General + Finanzas",
    "FIN_OPS":  "Finanzas + Operaciones",
    "FIN_MKT":  "Finanzas + Marketing",
    "FIN_PROG": "Finanzas + Programas",
    "MKT_PROG": "Marketing + Programas",
    "MKT_FIN":  "Marketing + Finanzas",
    "MKT_OPS":  "Marketing + Operaciones",
    "MKT_DG":   "Marketing + Dirección General"
  },
  zones: {
    ACQ: "Adquisición",
    PRO: "Programas",
    PAR: "Alianzas",
    DEL: "Entrega",
    PAY: "Pagos",
    MOB: "Movilización",
    REP: "Reputación",
    ADM: "Administrativo",
    COM: "Comunidad",
    GEO: "Geoestratégico",
    SEC: "Seguridad"
  }
};

// Historial de semanas (la más reciente al frente del array)
window.VEILLE_WEEKS = [];

// Helper: cada archivo semanal llama a IBERONEX_addWeek({...})
window.IBERONEX_addWeek = function (week) {
  if (!week.legend) week.legend = window.VEILLE_LEGEND;
  window.VEILLE_WEEKS.push(week);
  // Ordenar descendente por weekNumber: la semana más reciente queda en índice 0
  window.VEILLE_WEEKS.sort((a, b) => (b.weekNumber || 0) - (a.weekNumber || 0));
  window.VEILLE_DATA = window.VEILLE_WEEKS[0];
};
