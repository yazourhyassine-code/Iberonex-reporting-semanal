// LEVEL 3 — Vue pays: détail des entrées
function CountryView({ country, continent, onBack, onBackToRegion }) {
  const data = window.VEILLE_DATA;
  const allEntries = useMemo(
    () => getEntries(data, continent).filter(e => e.country === country),
    [data, continent, country]
  );

  // Orden interno por criticidad (sin etiquetarla en la UI)
  const sorted = useMemo(
    () => [...allEntries].sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]),
    [allEntries]
  );

  const region = sorted[0] ? sorted[0].region : "";
  const continentLabel = continent === "AFRICA" ? "África" : "Latinoamérica";

  if (sorted.length === 0) {
    return (
      <div className="page">
        <span className="back-nav" onClick={onBackToRegion}>
          <span className="chev"><Icon name="chevron-left" size={20} /></span>
          {continentLabel}
        </span>
        <div className="empty">Sin entradas registradas para este país en esta semana.</div>
      </div>
    );
  }

  return (
    <div className="page">
      <span className="back-nav" onClick={onBackToRegion} role="button" tabIndex={0}
        onKeyDown={(e) => { if (e.key === "Enter") onBackToRegion(); }}>
        <span className="chev"><Icon name="chevron-left" size={20} /></span>
        {continentLabel}
      </span>

      <div className="country-hero">
        <div>
          <h1>{country}</h1>
          <div className="region">{region}</div>
        </div>
        <div className="country-hero-stats">
          <div className="s">
            <span className="v">{sorted.length}</span>
            <span className="l">Entrada{sorted.length === 1 ? "" : "s"}</span>
          </div>
        </div>
      </div>

      <div className="entries-stack">
        {sorted.map(e => <EntryCard key={e._id} entry={e} />)}
      </div>
    </div>
  );
}

function EntryCard({ entry }) {
  const hasImpact = entry.impact && entry.impact.trim();
  const hasSuggestion = entry.suggestion && entry.suggestion.trim();
  return (
    <article className="entry-card">
      <div className="entry-fields">
        <div className="entry-field field-info">
          <span className="lbl">Información clave</span>
          <div className="val">{entry.info}</div>
        </div>
        {hasImpact ? (
          <div className="entry-field field-impact">
            <span className="lbl">Impacto para Iberonex</span>
            <div className="val">{entry.impact}</div>
          </div>
        ) : null}
        {hasSuggestion ? (
          <div className="entry-field field-suggestion">
            <span className="lbl">Sugerencia estratégica</span>
            <div className="val">{entry.suggestion}</div>
          </div>
        ) : null}
      </div>

      {entry.source ? (
        <footer className="entry-foot">
          <div className="left">
            <span className="source">Fuente · {entry.source}</span>
          </div>
        </footer>
      ) : null}
    </article>
  );
}

window.CountryView = CountryView;
