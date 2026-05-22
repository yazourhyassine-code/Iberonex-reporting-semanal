// App principal — routing por hash, navegación uniforme entre semanas.
// Niveles: home (vue d'ensemble) → region (lista pays) → country (detalle)

// ── Week selector — iOS segmented control ─────────────────────
function WeekSelector({ weeks, value, onChange }) {
  const containerRef = useRef(null);
  const btnRefs = useRef({});
  const [thumb, setThumb] = useState({ left: 0, width: 0 });

  useEffect(() => {
    const btn = btnRefs.current[value];
    if (btn && containerRef.current) {
      const cR = containerRef.current.getBoundingClientRect();
      const bR = btn.getBoundingClientRect();
      setThumb({ left: bR.left - cR.left, width: bR.width });
    }
  }, [value, weeks]);

  // Mostrar las semanas de la más antigua a la más reciente (más natural en segmented control)
  const ordered = useMemo(() => [...weeks].sort((a, b) => (a.weekNumber || 0) - (b.weekNumber || 0)), [weeks]);

  return (
    <div className="week-seg" ref={containerRef} role="tablist">
      <span className="week-seg-thumb" style={{ left: thumb.left + "px", width: thumb.width + "px" }} />
      {ordered.map(w => (
        <button
          key={w.key}
          ref={el => (btnRefs.current[w.key] = el)}
          role="tab"
          aria-selected={w.key === value}
          className={"week-seg-btn" + (w.key === value ? " is-active" : "")}
          onClick={() => onChange(w.key)}>
          <span>{w.label}</span>
          <span className="ws-sub">{w.range}</span>
        </button>
      ))}
    </div>
  );
}

function App() {
  const weeks = window.VEILLE_WEEKS || [window.VEILLE_DATA];

  const [weekKey, setWeekKey] = useState(() => {
    try {
      const saved = localStorage.getItem("iberonex.weekKey.v3");
      if (saved && weeks.some(w => w.key === saved)) return saved;
    } catch {}
    return weeks[0].key; // weeks[0] = más reciente
  });

  // Sincroniza el global con la semana seleccionada
  const data = useMemo(() => {
    const w = weeks.find(x => x.key === weekKey) || weeks[0];
    window.VEILLE_DATA = w;
    return w;
  }, [weekKey, weeks]);

  useEffect(() => {
    try { localStorage.setItem("iberonex.weekKey.v3", weekKey); } catch {}
  }, [weekKey]);

  // Hash routing: #/  ·  #/africa  ·  #/africa/senegal
  const [route, setRoute] = useState(() => parseHash(window.location.hash));

  useEffect(() => {
    function onHashChange() {
      setRoute(parseHash(window.location.hash));
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  function parseHash(hash) {
    const clean = (hash || "").replace(/^#\/?/, "");
    if (!clean) return { view: "home" };
    const parts = clean.split("/").map(decodeURIComponent);
    if (parts[0] === "africa" || parts[0] === "latam") {
      const continent = parts[0] === "africa" ? "AFRICA" : "LATAM";
      if (parts[1]) return { view: "country", continent, country: parts[1] };
      return { view: "region", continent };
    }
    return { view: "home" };
  }

  function navigate(routeStr) { window.location.hash = routeStr; }
  function goHome() { navigate("/"); }
  function goRegion(continent) { navigate("/" + (continent === "AFRICA" ? "africa" : "latam")); }
  function goCountry(continent, country) {
    const slug = continent === "AFRICA" ? "africa" : "latam";
    navigate("/" + slug + "/" + encodeURIComponent(country));
  }

  function changeWeek(newKey) {
    if (newKey === weekKey) return;
    setWeekKey(newKey);
    // Volver al inicio al cambiar de semana (los países pueden no coincidir)
    if (route.view !== "home") window.location.hash = "";
  }

  // ── Búsqueda global ─────────────────────────────────────────
  const [search, setSearch] = useState("");
  const searchResults = useMemo(() => {
    if (!search || !search.trim()) return null;
    const q = search.trim().toLowerCase();
    const all = [...getEntries(data, "AFRICA"), ...getEntries(data, "LATAM")];
    const matches = all.filter(e =>
      e.country.toLowerCase().includes(q) ||
      (e.info || "").toLowerCase().includes(q) ||
      (e.impact || "").toLowerCase().includes(q) ||
      (e.suggestion || "").toLowerCase().includes(q) ||
      (e.title || "").toLowerCase().includes(q)
    );
    const byCountry = new Map();
    matches.forEach(e => {
      if (!byCountry.has(e.country)) {
        const cont = getContinent(e.region) || "LATAM";
        byCountry.set(e.country, { country: e.country, region: e.region, continent: cont, count: 0, topPriority: "BAJA" });
      }
      const c = byCountry.get(e.country);
      c.count++;
      if (PRIORITY_RANK[e.priority] < PRIORITY_RANK[c.topPriority]) c.topPriority = e.priority;
    });
    return Array.from(byCountry.values()).sort((a, b) =>
      PRIORITY_RANK[a.topPriority] - PRIORITY_RANK[b.topPriority] || a.country.localeCompare(b.country, "es")
    );
  }, [search, data]);

  function renderMain() {
    if (search && search.trim() && searchResults) {
      return (
        <div className="page">
          <span className="back-nav" onClick={() => setSearch("")} role="button" tabIndex={0}>
            <span className="chev"><Icon name="chevron-left" size={20} /></span>
            Limpiar búsqueda
          </span>
          <div className="page-eyebrow">Resultados</div>
          <h1 className="page-title">"{search}"</h1>
          <p className="page-deck">
            {searchResults.length} país{searchResults.length === 1 ? "" : "es"} con coincidencias en esta semana.
          </p>
          {searchResults.length === 0 ? (
            <div className="empty">Sin coincidencias. Prueba con otro término.</div>
          ) : (
            <div className="country-grid">
              {searchResults.map(c => (
                <article key={c.country} className="country-card"
                  onClick={() => { setSearch(""); goCountry(c.continent, c.country); }}
                  role="button" tabIndex={0}>
                  <div className="cc-row1">
                    <span className="ctry-region">{c.region || "—"}</span>
                  </div>
                  <h3 className="ctry-name">{c.country}</h3>
                  <p className="ctry-lead">
                    {c.count} coincidencia{c.count === 1 ? "" : "s"} en esta semana.
                  </p>
                  <div className="cc-foot">
                    <span className="cc-count">Ir al detalle</span>
                    <span className="cc-chevron"><Icon name="chevron-right" size={16} /></span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      );
    }

    if (route.view === "country") {
      return (
        <CountryView
          country={route.country}
          continent={route.continent}
          onBack={goHome}
          onBackToRegion={() => goRegion(route.continent)}
        />
      );
    }
    if (route.view === "region") {
      return (
        <RegionView
          continent={route.continent}
          onBack={goHome}
          onSelectCountry={(c) => goCountry(route.continent, c)}
        />
      );
    }
    return <HomeView onSelectContinent={goRegion} />;
  }

  const dateFmt = useMemo(() => {
    try {
      return new Date(data.publishedAt).toLocaleDateString("es-ES", { day: "2-digit", month: "long", year: "numeric" });
    } catch { return data.publishedAt; }
  }, [data.publishedAt]);

  return (
    <>
      <header className="topbar">
        <div className="topbar-brand" onClick={goHome}>
          <div className="mark">I</div>
          <div>
            <div className="name">Iberonex</div>
          </div>
          <div className="sub">Informe semanal</div>
        </div>
        <div className="topbar-search">
          <span className="icon"><Icon name="search" size={14} /></span>
          <input
            type="text"
            placeholder="Buscar país, señal, palabra clave…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="topbar-right">
          <WeekSelector weeks={weeks} value={weekKey} onChange={changeWeek} />
        </div>
      </header>

      <main>{renderMain()}</main>

      <footer className="foot">
        <span>© 2026 Iberonex · Informe Semanal</span>
        <span>Confidencial · Uso interno · {dateFmt}</span>
      </footer>
    </>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
