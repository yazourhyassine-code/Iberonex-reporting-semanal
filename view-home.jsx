// LEVEL 1 — Vue d'ensemble: 2 grandes cartes (LATAM + ÁFRICA)
// Cada tarjeta lleva su resumen ejecutivo (solo hechos) dentro y enlaza al Nivel 2.

function HomeView({ onSelectContinent }) {
  const data = window.VEILLE_DATA;
  const continents = [
    { key: "LATAM",  label: "Latinoamérica", tag: "Región 02" },
    { key: "AFRICA", label: "África",        tag: "Región 01" }
  ];

  return (
    <div className="page">
      <div className="page-eyebrow">{data.weekLabel}</div>
      <h1 className="page-title">Brief estratégico de la semana</h1>
      <p className="page-deck">
        Selecciona una región para abrir la lista de países y consultar el detalle de cada señal.
        Los resúmenes a continuación sintetizan los hechos clave de la semana.
      </p>

      <div className="continent-cards">
        {continents.map(c => (
          <ContinentCard
            key={c.key}
            continent={c.key}
            label={c.label}
            tag={c.tag}
            week={data}
            onClick={() => onSelectContinent(c.key)}
          />
        ))}
      </div>
    </div>
  );
}

function ContinentCard({ continent, label, tag, week, onClick }) {
  const stats = useMemo(() => getContinentStats(week, continent), [week, continent]);
  const brief = (week.briefs && week.briefs[continent]) || {};

  // Solo hechos — sin alertas, oportunidades, riesgos ni headline editorial.
  const facts = (brief.facts || []).slice(0, 6);

  return (
    <article className="continent-card" onClick={onClick}
      role="button" tabIndex={0}
      onKeyDown={(e) => { if (e.key === "Enter") onClick(); }}>
      <header className="cc-head">
        <div>
          <div className="cc-tag"><span className="dot"></span>{tag}</div>
          <h2 className="cc-title">{label}</h2>
        </div>
      </header>

      <div className="cc-stats">
        <div className="cc-stat"><span className="v">{stats.countries}</span><span className="l">Países</span></div>
        <div className="cc-stat"><span className="v">{stats.entries}</span><span className="l">Señales</span></div>
      </div>

      <div className="cc-brief">
        {facts.length > 0 ? (
          <ul className="cc-brief-list">
            {facts.map((t, i) => (
              <li key={i}><span className="text">{t}</span></li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="cc-cta">
        <span className="cc-cta-text">Ver detalle por país</span>
        <span className="cc-cta-arrow"><Icon name="arrow-right" size={18} /></span>
      </div>
    </article>
  );
}

window.HomeView = HomeView;
