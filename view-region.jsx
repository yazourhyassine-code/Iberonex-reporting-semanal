// LEVEL 2 — Vue continent: liste des pays
function RegionView({ continent, onBack, onSelectCountry }) {
  const data = window.VEILLE_DATA;

  // Lista de países; el orden interno sigue la criticidad pero no se etiqueta.
  const countries = useMemo(() => getCountries(data, continent), [data, continent]);
  const stats = useMemo(() => getContinentStats(data, continent), [data, continent]);

  const label = continent === "AFRICA" ? "África" : "Latinoamérica";
  const deck = continent === "AFRICA"
    ? "Cobertura de los mercados francófonos y anglófonos en África Occidental, Central y Oriental, con vigilancia regional del Sahel."
    : "Cobertura de Andes, Cono Sur y Centroamérica y Caribe.";

  return (
    <div className="page">
      <span className="back-nav" onClick={onBack} role="button" tabIndex={0}
        onKeyDown={(e) => { if (e.key === "Enter") onBack(); }}>
        <span className="chev"><Icon name="chevron-left" size={20} /></span>
        Vue d'ensemble
      </span>

      <div className="region-hero">
        <div>
          <div className="page-eyebrow">{continent === "AFRICA" ? "Región 01" : "Región 02"}</div>
          <h1 className="page-title">{label}</h1>
          <p className="page-deck" style={{ marginBottom: 0 }}>{deck}</p>
        </div>
        <div className="region-hero-meta">
          <div className="stat"><span className="v">{stats.countries}</span><span className="l">Países</span></div>
          <div className="stat"><span className="v">{stats.entries}</span><span className="l">Señales</span></div>
        </div>
      </div>

      {countries.length === 0 ? (
        <div className="empty">Sin países registrados.</div>
      ) : (
        <div className="country-grid">
          {countries.map(c => (
            <article key={c.country} className="country-card"
              onClick={() => onSelectCountry(c.country)}
              role="button" tabIndex={0}
              onKeyDown={(e) => { if (e.key === "Enter") onSelectCountry(c.country); }}>
              <div className="cc-row1">
                <span className="ctry-region">{c.region || "—"}</span>
              </div>
              <h3 className="ctry-name">{c.country}</h3>
              <p className="ctry-lead">{(c.lead && (c.lead.title || c.lead.info)) || "—"}</p>
              <div className="cc-foot">
                <span className="cc-count">
                  <strong>{c.entries.length}</strong> entrada{c.entries.length === 1 ? "" : "s"}
                </span>
                <span className="cc-chevron"><Icon name="chevron-right" size={16} /></span>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

window.RegionView = RegionView;
