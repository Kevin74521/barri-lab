const { useState, useEffect, useRef, useMemo } = React;
const PRINT = !!window.__PRINT_MODE__;

/* ──────────────────────────────────────────────────────────────
   DATA — extracted from Fitxa 3
   ────────────────────────────────────────────────────────────── */

const CICLES = [
  {
    id: "adm",
    name: "Administratiu",
    tag: "Backoffice",
    note: "Endreça l'engranatge intern del comerç.",
    works: [
      "Organització d'arxiu i documentació del comerç",
      "Plantilles de facturació",
      "Gestió de proveïdors",
      "Atenció telefònica simulada",
    ],
  },
  {
    id: "cmp",
    name: "Comptabilitat",
    tag: "Numèric",
    note: "Tradueix l'activitat del comerç a números que decideixen.",
    works: [
      "Tancament comptable bàsic",
      "Anàlisi de despeses",
      "Pressupost anual per a una microempresa",
    ],
  },
  {
    id: "mkt",
    name: "Màrqueting Digital",
    tag: "Creatiu",
    note: "Posa el comerç davant del barri i de les xarxes.",
    works: [
      "Auditoria de xarxes socials",
      "Fitxa de Google Business",
      "Campanya de Reels / TikTok",
      "Fotografia de producte",
    ],
  },
  {
    id: "com",
    name: "Comerç",
    tag: "Físic",
    note: "Treballa el contacte directe amb el client a la botiga.",
    works: [
      "Disseny d'aparador",
      "Mapa de productes",
      "Fitxes tècniques",
      "Anàlisi de competència local",
    ],
  },
];

const FASES = [
  { id: 0, label: "Fase 0", title: "Captació",          weeks: "Prèvia",   body: "El centre tanca acords amb els 2 comerços col·laboradors abans d'iniciar el segon trimestre. Acord d'una sola pàgina signat pel cap d'estudis." },
  { id: 1, label: "Fase 1", title: "Briefing",          weeks: "Setm. 1",   body: "L'alumnat visita el comerç, recull la necessitat i defineix el repte amb el client a la mateixa botiga." },
  { id: 2, label: "Fase 2", title: "Disseny",           weeks: "Setm. 2–4",body: "Cada equip proposa la solució de la seva tasca i la valida amb el client." },
  { id: 3, label: "Fase 3", title: "Execució",          weeks: "Setm. 5–7",body: "Producció contínua del lliurament a l'aula. Tutoria setmanal i revisió creuada entre equips." },
  { id: 4, label: "Fase 4", title: "Lliurament",        weeks: "Setm. 8",   body: "Presentació formal al comerç, a la seva botiga (no a l'aula). El client rep totes les tasques integrades." },
  { id: 5, label: "Fase 5", title: "Feedback",          weeks: "Setm. 9–10",body: "El comerç prova els lliuraments en context real durant dues setmanes i retorna observacions concretes equip per equip." },
  { id: 6, label: "Fase 6", title: "Correcció d'errors",weeks: "Setm. 11",  body: "Ajust final de cada lliurament a partir del feedback del client. Es lliura la versió definitiva." },
  { id: 7, label: "Fase 7", title: "Avaluació",         weeks: "Setm. 12",  body: "Feedback creuat: client → alumnat → professorat. Mentors de 2n tanquen valoració. Recollida d'indicadors per al pròxim cicle." },
];

const INDICADORS = [
  { k: "Assistència",         method: "Comparativa amb trimestre anterior", goal: "+10%",        target: 10, suffix: "%", prefix: "+" },
  { k: "Motivació autopercebuda", method: "Enquesta pre/post (escala 1–10)", goal: "+1,5 punts", target: 1.5, suffix: " pt", prefix: "+", decimals: 1 },
  { k: "Satisfacció del client", method: "Enquesta al comerç en finalitzar", goal: "≥ 7/10",     target: 7,   suffix: "/10", prefix: "≥ " },
  { k: "Reincidència",        method: "Comerços que tornen a demanar col·laboració", goal: "≥ 50%", target: 50, suffix: "%", prefix: "≥ " },
  { k: "Qualitat competencial", method: "Rúbrica del professorat",            goal: "≥ projectes ficticis", target: null, label: "Igual o millor" },
];

const RISCOS = [
  { t: "El comerç desapareix a mig camí", m: "Començar amb empreses ja col·laboradores del centre i mantenir un \u201Ccomerç-backup\u201D per cada equip." },
  { t: "L'alumnat no està a l'altura del lliurament", m: "El professorat fa revisió interna abans del lliurament. El client mai rep res sense filtre previ." },
  { t: "Confidencialitat de dades reals", m: "Acord de confidencialitat senzill signat per centre, alumnat i comerç abans d'iniciar." },
  { t: "Sobrecàrrega del professorat", m: "El projecte SUBSTITUEIX hores teòriques tradicionals — no s'hi afegeix." },
  { t: "Cicles sense comerços compatibles", m: "El client pot ser una associació del barri (casals, AMPA, entitats culturals) en lloc d'un comerç." },
];

const DIFF = [
  { n: "01", t: "Client real amb necessitat real",     d: "L'error té cost reputacional. L'encert té impacte visible al barri." },
  { n: "02", t: "Cicle d'iteració curt (6–12 setm.)",  d: "L'alumnat veu el resultat abans d'acabar el curs." },
  { n: "03", t: "Reconeixement extern",                d: "Diploma signat per comerços reals — té valor al CV." },
  { n: "04", t: "Equip multidisciplinari per client", d: "Un sol comerç rep alhora les quatre mirades professionals: backoffice, números, comunicació i botiga." },
];

const COMERCOS_TIPUS = [
  {
    code: "FN",
    name: "Forn de Sant Antoni",
    type: "Forn · Pastisseria",
    since: "Família · 3a generació",
    brief: "Vol arribar a un públic més jove sense perdre els clients de tota la vida.",
    deliveries: [
      { cicle: "ADM", what: "Plantilla de comandes per encàrrec i full de proveïdors digitalitzat." },
      { cicle: "CMP", what: "Anàlisi de marge per producte i pressupost trimestral." },
      { cicle: "MKT", what: "Campanya de Reels mostrant l'elaboració de la coca de Sant Joan." },
      { cicle: "COM", what: "Redisseny d'aparador segons calendari festiu." },
    ],
  },
  {
    code: "PR",
    name: "Perruqueria El Mirall",
    type: "Perruqueria de barri",
    since: "Obre des de 1996",
    brief: "Agenda manual, oblit de cites pel telèfon i cap presència digital.",
    deliveries: [
      { cicle: "ADM", what: "Sistema de reserves senzill i registre de clients fidels." },
      { cicle: "CMP", what: "Càlcul de cost real per servei: tall, color i tractament." },
      { cicle: "MKT", what: "Fitxa de Google Business activa + abans/després a Instagram." },
      { cicle: "COM", what: "Experiència d'espera: punt de cafè i revista de saló pròpia." },
    ],
  },
  {
    code: "LL",
    name: "Llibreria Calàbria",
    type: "Llibreria independent",
    since: "Especialitzada en assaig",
    brief: "Clientela fidel però rotació d'estoc lenta i poca captació nova.",
    deliveries: [
      { cicle: "ADM", what: "Inventari digital amb codis i alertes d'estoc baix." },
      { cicle: "CMP", what: "Anàlisi de rotació per categoria i mix recomanat." },
      { cicle: "MKT", what: "Newsletter mensual de novetats i club de lectura virtual." },
      { cicle: "COM", what: "Recorregut visual de la botiga: “descobriments del mes”." },
    ],
  },
  {
    code: "BA",
    name: "Bar La Cantonada",
    type: "Bar de tapes",
    since: "Al carrer Tamarit",
    brief: "Vol atraure clientela de migdia entre setmana, més enllà del cap de setmana.",
    deliveries: [
      { cicle: "ADM", what: "Comandes a proveïdors organitzades per dia de la setmana." },
      { cicle: "CMP", what: "Cost real del menú del dia i marge plat per plat." },
      { cicle: "MKT", what: "Carta visual a TikTok amb el plat del dia." },
      { cicle: "COM", what: "Redisseny de la pissarra i del menú imprès." },
    ],
  },
];

const SOSTENIBILITAT = [
  { k: "Ambiental", body: "Lliuraments digitals, zero impressions innecessàries, desplaçaments a peu dins del barri." },
  { k: "Social",    body: "Reforça el comerç de proximitat, integra l'alumnat nouvingut (català i castellà en context real), millora la imatge del centre al barri." },
  { k: "Econòmica", body: "Cost zero per al centre. Win-win: el comerç rep ajuda professional gratuïta, l'alumnat suma experiència real al CV." },
];

/* ──────────────────────────────────────────────────────────────
   UI Primitives
   ────────────────────────────────────────────────────────────── */

const Section = ({ id, eyebrow, n, children, style }) => (
  <section id={id} className="sec" style={{ padding: "100px 0", borderTop: "1px solid var(--rule)", ...style }}>
    <div className="sec-pad" style={{ maxWidth: 1200, margin: "0 auto", padding: "0 48px" }}>
      <div className="mono eyebrow" style={{ color: "var(--ink-3)", marginBottom: 48, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span>{eyebrow}</span>
        <span style={{ fontVariantNumeric: "tabular-nums" }}>§ {n}</span>
      </div>
      {children}
    </div>
  </section>
);

/* ──────────────────────────────────────────────────────────────
   TOP BAR
   ────────────────────────────────────────────────────────────── */

const TopBar = () => {
  if (PRINT) return null;
  return (
  <div className="topbar-print-hide" style={{
    position: "sticky", top: 0, zIndex: 50,
    background: "color-mix(in oklch, var(--paper) 88%, transparent)",
    backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)",
    borderBottom: "1px solid var(--rule)",
  }}>
    <div className="topbar-inner" style={{
      maxWidth: 1200, margin: "0 auto", padding: "14px 48px",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      fontSize: 13,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <Logo />
        <span className="mono nav-links" style={{ color: "var(--ink-3)" }}>Cacahuate · Repte 1</span>
      </div>
      <nav style={{ display: "flex", gap: 28 }} className="mono nav-links">
        <a href="#proposta" style={navStyle}>Proposta</a>
        <a href="#cicles" style={navStyle}>Cicles</a>
        <a href="#comercos" style={navStyle}>Comerços</a>
        <a href="#fases" style={navStyle}>Fases</a>
        <a href="#indicadors" style={navStyle}>Indicadors</a>
        <a href="#riscos" style={navStyle}>Riscos</a>
      </nav>
      <a href="Apuntar-se com a comerç.html" style={{
        textDecoration: "none", background: "var(--ink)", color: "var(--paper)",
        padding: "10px 18px", borderRadius: 999, fontSize: 12, letterSpacing: "0.04em",
      }} className="mono topbar-cta">Posa-hi un comerç →</a>
    </div>
  </div>
  );
};
const navStyle = { textDecoration: "none", color: "var(--ink-2)" };

const Logo = () => (
  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
    <svg width="22" height="22" viewBox="0 0 22 22">
      <rect x="1" y="1" width="9" height="9" fill="var(--clay)" />
      <rect x="12" y="1" width="9" height="9" fill="var(--ink)" />
      <rect x="1" y="12" width="9" height="9" fill="var(--ink)" />
      <rect x="12" y="12" width="9" height="9" fill="var(--olive)" />
    </svg>
    <span className="serif" style={{ fontSize: 19, lineHeight: 1 }}>Barri&nbsp;Lab</span>
  </div>
);

/* ──────────────────────────────────────────────────────────────
   HERO
   ────────────────────────────────────────────────────────────── */

const Hero = () => {
  const [t, setT] = useState(0);
  useEffect(() => {
    const i = setInterval(() => setT(x => x + 1), 2400);
    return () => clearInterval(i);
  }, []);
  const words = ["un comerç", "una autònoma", "una associació", "el casal", "una pime"];
  const word = words[t % words.length];

  return (
    <header className="hero-wrap" style={{ padding: "70px 0 110px", position: "relative", overflow: "hidden" }}>
      <div className="sec-pad" style={{ maxWidth: 1200, margin: "0 auto", padding: "0 48px" }}>
        {/* Meta row */}
        <div className="mono hero-meta" style={{ display: "flex", justifyContent: "space-between", color: "var(--ink-3)", marginBottom: 64 }}>
          <span>Fitxa 3 · Proposta</span>
          <span>Sant Antoni, Barcelona</span>
          <span>Curs 2025–2026 · 2n Trimestre</span>
        </div>

        {/* Title */}
        <h1 className="serif hero-title" style={{
          fontSize: "clamp(72px, 11vw, 168px)",
          lineHeight: 0.92,
          margin: "0 0 24px",
          letterSpacing: "-0.02em",
        }}>
          Barri Lab.
        </h1>
        <p className="serif hero-lead" style={{
          fontSize: "clamp(28px, 3.4vw, 46px)",
          lineHeight: 1.18, margin: "0 0 56px", maxWidth: 980,
          fontStyle: "italic", color: "var(--ink-2)",
        }}>
          Deixem de fer exercicis ficticis. <br/>
          Resolem necessitats reals d'
          <span style={{ display: "inline-block", position: "relative" }}>
            <span style={{
              background: "var(--clay)", color: "var(--paper)", fontStyle: "normal",
              padding: "0 14px", borderRadius: 6, display: "inline-block",
              transition: "all .35s ease",
            }} key={word}>{word}</span>
          </span>{" "}
          del barri de Sant Antoni.
        </p>

        {/* Grid below title */}
        <div className="rg" style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr", gap: 32, marginTop: 24 }}>
          <div>
            <div className="mono" style={{ color: "var(--ink-3)", marginBottom: 12 }}>El què</div>
            <p style={{ margin: 0, fontSize: 17 }}>
              Un programa que converteix part de les hores lectives dels cicles d'FP en projectes reals encarregats per petits comerços, autònoms i associacions del barri. Lliuraments que el client farà servir <em>de veritat</em>.
            </p>
          </div>
          <div>
            <div className="mono" style={{ color: "var(--ink-3)", marginBottom: 12 }}>El com</div>
            <p style={{ margin: 0 }}>
              Una miniagència multidisciplinària per a cada comerç: 3 o 4 alumnes d'Administratiu, 3 o 4 de Comptabilitat, 3 o 4 de Màrqueting Digital i 3 o 4 de Comerç. Quatre cicles d'FP treballant junts sobre el mateix client.
            </p>
          </div>
          <div>
            <div className="mono" style={{ color: "var(--ink-3)", marginBottom: 12 }}>El cost</div>
            <p style={{ margin: 0 }}>
              Pràcticament <strong>zero</strong> per al centre. El temps lectiu hi és igualment; només canvia <em>què hi passa</em>.
            </p>
          </div>
        </div>

        {/* Bottom strip */}
        <div className="hero-strip" style={{
          marginTop: 96, padding: "22px 0", borderTop: "1px solid var(--rule)", borderBottom: "1px solid var(--rule)",
          display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 32,
        }}>
          {[
            ["4", "cicles d'FP en un sol equip"],
            ["3–4", "alumnes per cicle, per comerç"],
            ["≈14", "alumnes per comerç"],
            ["T2", "segon trimestre, 12 setmanes"],
          ].map(([big, small], i) => (
            <div key={i} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span className="serif" style={{ fontSize: 44, lineHeight: 1 }}>{big}</span>
              <span className="mono" style={{ color: "var(--ink-3)" }}>{small}</span>
            </div>
          ))}
        </div>
      </div>
    </header>
  );
};

/* ──────────────────────────────────────────────────────────────
   PER QUÈ / Manifest
   ────────────────────────────────────────────────────────────── */

const PerQue = () => (
  <Section id="proposta" eyebrow="Per què aquesta idea" n="01">
    <div className="rg" style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 80 }}>
      <div>
        <h2 className="serif h-big" style={{ fontSize: 56, lineHeight: 1.02, margin: "0 0 24px", letterSpacing: "-0.015em" }}>
          De cinc idees,<br/><em>una</em> que les compleix totes.
        </h2>
        <p style={{ color: "var(--ink-2)", maxWidth: 420 }}>
          Brainstorming inicial: empresa simulada, mentories, jocs i competicions, píndoles de vídeo, i projectes reals per al barri. Hem desenvolupat la cinquena.
        </p>
      </div>
      <div>
        <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 0 }}>
          {[
            ["Projecte transversal als 4 cicles d'FP", "Administratiu, Comptabilitat, Màrqueting Digital i Comerç treballen junts sobre el mateix client."],
            ["Activa tots els usuaris secundaris del repte", "Empreses col·laboradores, associacions del barri, alumnat nouvingut."],
            ["Impacte alt en les tres dimensions de sostenibilitat", "Ambiental, social i econòmica alhora."],
            ["És fàcil de prototipar", "Una sola pime durant un trimestre ja prova la solució."],
          ].map(([t, d], i) => (
            <li key={i} style={{ display: "grid", gridTemplateColumns: "44px 1fr", gap: 24, padding: "26px 0", borderTop: i === 0 ? "1px solid var(--rule)" : "none", borderBottom: "1px solid var(--rule)" }}>
              <span className="mono" style={{ color: "var(--clay)", paddingTop: 4 }}>0{i+1}</span>
              <div>
                <div className="serif" style={{ fontSize: 24, lineHeight: 1.2, marginBottom: 4 }}>{t}</div>
                <div style={{ color: "var(--ink-2)" }}>{d}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </Section>
);

/* ──────────────────────────────────────────────────────────────
   CICLES
   ────────────────────────────────────────────────────────────── */

const Cicles = () => {
  const [open, setOpen] = useState(PRINT ? "__all__" : "adm");
  return (
    <Section id="cicles" eyebrow="Encàrrecs per cicle" n="02">
      <div className="rg" style={{ display: "grid", gridTemplateColumns: "1fr 1.3fr", gap: 80, alignItems: "start" }}>
        <div>
          <h2 className="serif h-big" style={{ fontSize: 56, lineHeight: 1.02, margin: "0 0 20px" }}>
            Una miniagència<br/>per a cada comerç.
          </h2>
          <p style={{ color: "var(--ink-2)", maxWidth: 380, marginBottom: 28 }}>
            Quatre cicles d'FP treballen sobre el mateix client. Cada comerç rep alhora un equip d'Administratiu, un de Comptabilitat, un de Màrqueting i un de Comerç — amb 3 o 4 alumnes per cicle.
          </p>

          {/* Mini diagram */}
          <div style={{
            padding: 22, background: "var(--paper-2)", borderRadius: 6,
            border: "1px solid var(--rule)",
          }}>
            <div className="mono" style={{ color: "var(--ink-3)", textAlign: "center", marginBottom: 14, fontSize: 11 }}>
              1 comerç · 4 mirades professionals
            </div>
            <div style={{
              display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8,
            }}>
              {[
                ["ADM", "Administratiu"],
                ["CMP", "Comptabilitat"],
                ["MKT", "Màrqueting Digital"],
                ["COM", "Comerç"],
              ].map(([k, n], i) => (
                <div key={i} style={{
                  padding: "14px 14px", background: "var(--paper)",
                  borderRadius: 4, border: "1px solid var(--rule)",
                  display: "flex", flexDirection: "column", gap: 4,
                }}>
                  <div className="mono" style={{ color: "var(--clay)", fontSize: 11 }}>{k} · 3–4 alumnes</div>
                  <div className="serif" style={{ fontSize: 17, lineHeight: 1.1 }}>{n}</div>
                </div>
              ))}
            </div>
            <div style={{
              borderTop: "1px solid var(--rule)", marginTop: 14, paddingTop: 12,
              display: "flex", justifyContent: "space-between", fontSize: 12,
            }} className="mono">
              <span style={{ color: "var(--ink-3)" }}>Total per comerç</span>
              <span style={{ color: "var(--ink)" }}>≈ 12–16 alumnes</span>
            </div>
          </div>

          <div style={{
            marginTop: 18, padding: "14px 18px", background: "var(--paper-2)", borderRadius: 4,
            borderLeft: "3px solid var(--olive)", fontSize: 13, color: "var(--ink-2)",
          }}>
            <span className="mono" style={{ color: "var(--olive)" }}>Nota.</span>{" "}
            Si un cicle no troba comerç compatible, pot treballar per a una associació del barri (casals, AMPA, entitats culturals).
          </div>
        </div>

        <div>
          {CICLES.map((c) => {
            const isOpen = PRINT || open === c.id;
            return (
              <button
                key={c.id}
                onClick={() => setOpen(c.id)}
                style={{
                  display: "block", width: "100%", textAlign: "left",
                  background: "transparent", border: "none", padding: "26px 0",
                  borderTop: "1px solid var(--rule)", cursor: "pointer",
                  fontFamily: "inherit", color: "inherit",
                  borderBottom: c.id === "com" ? "1px solid var(--rule)" : "none",
                }}
              >
                <div style={{ display: "grid", gridTemplateColumns: "60px 1fr auto", gap: 24, alignItems: "baseline" }}>
                  <span className="mono" style={{ color: "var(--ink-3)" }}>0{CICLES.indexOf(c)+1}</span>
                  <div>
                    <div className="serif" style={{
                      fontSize: isOpen ? 44 : 32, lineHeight: 1.05,
                      color: isOpen ? "var(--ink)" : "var(--ink-2)",
                      transition: "all .25s ease",
                    }}>{c.name}</div>
                    {isOpen && (
                      <div style={{ marginTop: 16, color: "var(--ink-2)", fontSize: 15 }}>
                        <span className="mono" style={{ color: "var(--clay)" }}>{c.tag} ·</span> {c.note}
                        <ul style={{ marginTop: 14, paddingLeft: 0, listStyle: "none", display: "grid", gap: 6 }}>
                          {c.works.map((w, i) => (
                            <li key={i} style={{ display: "grid", gridTemplateColumns: "20px 1fr", gap: 8 }}>
                              <span style={{ color: "var(--clay)" }}>→</span>
                              <span style={{ color: "var(--ink)" }}>{w}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                  <span className="mono" style={{ color: "var(--ink-3)" }}>
                    {c.works.length} encàrrecs
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </Section>
  );
};

/* ──────────────────────────────────────────────────────────────
   COMERÇOS TIPUS — Concrete example shops
   ────────────────────────────────────────────────────────────── */

const ComercosTipus = () => (
  <Section id="comercos" eyebrow="Quatre comerços, com seria a la pràctica" n="03">
    <div className="rg" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 64, marginBottom: 56, alignItems: "end" }}>
      <h2 className="serif h-big" style={{ fontSize: 64, lineHeight: 1.02, margin: 0, letterSpacing: "-0.015em" }}>
        Si fos un forn.<br/>Si fos un bar.
      </h2>
      <p style={{ color: "var(--ink-2)", fontSize: 18, margin: 0, maxWidth: 520 }}>
        Quatre comerços imaginats de Sant Antoni i el lliurament concret que cada cicle d'FP els faria arribar. No són casos reals — són la mida i el to del que el barri es pot trobar a la taula al cap de 12 setmanes.
      </p>
    </div>

    <div className="rg" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 0, borderTop: "1px solid var(--rule)", borderLeft: "1px solid var(--rule)" }}>
      {COMERCOS_TIPUS.map((c, i) => (
        <article key={c.code} className="comerc-card" style={{
          padding: "36px 36px 32px",
          borderRight: "1px solid var(--rule)",
          borderBottom: "1px solid var(--rule)",
          background: "var(--paper)",
          display: "flex", flexDirection: "column", gap: 20,
        }}>
          {/* Header: code mark + meta */}
          <div style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: 20, alignItems: "start" }}>
            <div style={{
              width: 56, height: 56, borderRadius: 6,
              background: "var(--ink)", color: "var(--paper)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: "Instrument Serif, serif", fontSize: 24, lineHeight: 1,
              letterSpacing: "0.04em",
            }}>{c.code}</div>
            <div>
              <div className="mono" style={{ color: "var(--clay)", marginBottom: 6 }}>{c.type}</div>
              <div className="serif" style={{ fontSize: 30, lineHeight: 1.1 }}>{c.name}</div>
              <div className="mono" style={{ color: "var(--ink-3)", marginTop: 6, fontSize: 11 }}>{c.since}</div>
            </div>
          </div>

          {/* Brief */}
          <p style={{
            margin: 0, color: "var(--ink-2)", fontSize: 15, fontStyle: "italic",
            paddingLeft: 14, borderLeft: "2px solid var(--rule)",
          }}>
            {c.brief}
          </p>

          {/* Deliverables grid */}
          <div style={{ display: "grid", gap: 0, marginTop: 4 }}>
            <div className="mono" style={{ color: "var(--ink-3)", fontSize: 11, marginBottom: 10 }}>
              Què rep · per cicle
            </div>
            {c.deliveries.map((d, j) => (
              <div key={j} style={{
                display: "grid", gridTemplateColumns: "52px 1fr", gap: 14,
                padding: "12px 0",
                borderTop: "1px solid var(--rule)",
                borderBottom: j === c.deliveries.length - 1 ? "1px solid var(--rule)" : "none",
                alignItems: "baseline",
              }}>
                <span className="mono" style={{ color: "var(--clay)" }}>{d.cicle}</span>
                <span style={{ fontSize: 14, color: "var(--ink)" }}>{d.what}</span>
              </div>
            ))}
          </div>
        </article>
      ))}
    </div>

    <div style={{
      marginTop: 28, padding: "14px 18px", background: "var(--paper-2)", borderRadius: 4,
      borderLeft: "3px solid var(--olive)", fontSize: 13, color: "var(--ink-2)",
      maxWidth: 720,
    }}>
      <span className="mono" style={{ color: "var(--olive)" }}>Nota.</span>{" "}
      Cada lliurament està pensat per ser <em>utilitzat de veritat</em> pel comerç l'endemà del lliurament — no per quedar dins una carpeta.
    </div>
  </Section>
);

/* ──────────────────────────────────────────────────────────────
   FASES — Interactive timeline
   ────────────────────────────────────────────────────────────── */

const Fases = () => {
  const [active, setActive] = useState(1);
  return (
    <Section id="fases" eyebrow="Prototip · 2n trimestre · 12 setmanes" n="04">
      <h2 className="serif h-big" style={{ fontSize: 64, lineHeight: 1.02, margin: "0 0 12px", letterSpacing: "-0.015em" }}>
        Vuit fases,<br/>una sola botiga al final.
      </h2>
      <p style={{ color: "var(--ink-2)", maxWidth: 640, marginBottom: 64, fontSize: 18 }}>
        El lliurament final no es presenta a l'aula. Es presenta <em>a la botiga</em>. Aquest detall ho canvia tot.
      </p>

      {/* Timeline rail */}
      <div className="fases-rail" style={{ position: "relative", marginBottom: 56 }}>
        <div style={{ height: 1, background: "var(--rule)", position: "absolute", top: 16, left: 0, right: 0 }} />
        <div style={{
          height: 3, background: "var(--clay)", position: "absolute", top: 15, left: 0,
          width: `${(active / (FASES.length - 1)) * 100}%`,
          transition: "width .4s ease",
        }} />
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${FASES.length}, 1fr)`, position: "relative" }}>
          {FASES.map((f) => (
            <button key={f.id} onClick={() => setActive(f.id)} style={{
              background: "transparent", border: "none", cursor: "pointer", textAlign: "left",
              padding: "0", fontFamily: "inherit", color: "inherit",
            }}>
              <div style={{
                width: 18, height: 18, borderRadius: "50%",
                background: f.id <= active ? "var(--clay)" : "var(--paper)",
                border: `2px solid ${f.id <= active ? "var(--clay)" : "var(--rule)"}`,
                marginLeft: 0, position: "relative", top: 8,
                transition: "all .3s ease",
              }} />
              <div className="mono" style={{ marginTop: 18, color: f.id === active ? "var(--ink)" : "var(--ink-3)" }}>{f.label}</div>
              <div className="serif" style={{
                fontSize: 19, marginTop: 4, lineHeight: 1.1,
                color: f.id === active ? "var(--ink)" : "var(--ink-3)",
                transition: "color .3s ease",
              }}>{f.title}</div>
              <div className="mono" style={{ marginTop: 4, color: "var(--ink-3)", fontSize: 11 }}>{f.weeks}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Active fase detail */}
      {PRINT ? (
        <div style={{ display: "grid", gap: 14 }}>
          {FASES.map((f, i) => (
            <div key={f.id} style={{
              background: "var(--paper-2)", padding: "22px 28px", borderRadius: 4,
              display: "grid", gridTemplateColumns: "60px 1fr 140px", gap: 28, alignItems: "baseline",
              borderLeft: "3px solid var(--clay)",
            }}>
              <div className="serif" style={{ fontSize: 40, lineHeight: 1 }}>{i}</div>
              <div>
                <div className="serif" style={{ fontSize: 22, lineHeight: 1.15, marginBottom: 4 }}>{f.title}</div>
                <div style={{ color: "var(--ink-2)", fontSize: 14 }}>{f.body}</div>
              </div>
              <div className="mono" style={{ color: "var(--ink-3)", textAlign: "right" }}>{f.weeks}</div>
            </div>
          ))}
        </div>
      ) : (
      <>
      {/* Mobile-only stacked fases (hidden ≥720px) */}
      <div className="fases-stack" style={{ display: "none" }}>
        {FASES.map((f, i) => (
          <div key={f.id} className="fases-stack-item">
            <div className="mono" style={{ color: "var(--clay)", fontSize: 11 }}>{f.label} · {f.weeks}</div>
            <div className="serif" style={{ fontSize: 22, lineHeight: 1.15, marginTop: 4, marginBottom: 6 }}>{f.title}</div>
            <div style={{ color: "var(--ink-2)", fontSize: 14 }}>{f.body}</div>
          </div>
        ))}
      </div>
      <div className="fases-detail" style={{
        background: "var(--paper-2)", padding: "48px 56px", borderRadius: 4,
        display: "grid", gridTemplateColumns: "auto 1fr auto", gap: 56, alignItems: "start",
      }} key={active}>
        <div>
          <div className="mono" style={{ color: "var(--clay)" }}>{FASES[active].label}</div>
          <div className="serif" data-big="true" style={{ fontSize: 96, lineHeight: 0.9, marginTop: 8 }}>{active}</div>
        </div>
        <div>
          <h3 className="serif" style={{ fontSize: 40, margin: "0 0 12px", lineHeight: 1.1 }}>{FASES[active].title}</h3>
          <p style={{ fontSize: 18, color: "var(--ink-2)", margin: 0, maxWidth: 540 }}>{FASES[active].body}</p>
        </div>
        <div style={{ textAlign: "right" }}>
          <div className="mono" style={{ color: "var(--ink-3)" }}>Setmana</div>
          <div className="serif" style={{ fontSize: 44, lineHeight: 1 }}>{FASES[active].weeks}</div>
        </div>
      </div>
      </>
      )}

      {!PRINT && (
      <div style={{ marginTop: 24, display: "flex", justifyContent: "space-between", color: "var(--ink-3)" }} className="mono fases-hint">
        <span>Clica una fase per veure el detall</span>
        <span>{active+1} / {FASES.length}</span>
      </div>
      )}
    </Section>
  );
};

/* ──────────────────────────────────────────────────────────────
   USUARIS — Rol grid
   ────────────────────────────────────────────────────────────── */

const Usuaris = () => {
  const roles = [
    { who: "Alumnat protagonista", what: "Equips de 3 o 4 alumnes per cicle. Cada comerç rep una miniagència formada pels quatre cicles d'FP treballant en paral·lel." },
    { who: "Mentors de 2n curs",   what: "2 alumnes de 2n per cada classe que participa. Opcional, dins d'una assignatura de 2n com a via per pujar nota." },
    { who: "Professorat",          what: "Tutor i facilitador. No expositor. Filtre de qualitat abans del lliurament al client." },
    { who: "Comerciant",           what: "Defineix la necessitat. Una reunió inicial, una intermèdia, el lliurament final." },
    { who: "Cap d'estudis",        what: "Signa l'acord de col·laboració amb el comerç. Model d'una sola pàgina." },
  ];
  return (
    <Section id="usuaris" eyebrow="Qui hi participa" n="05">
      <h2 className="serif h-big" style={{ fontSize: 56, lineHeight: 1.02, margin: "0 0 56px" }}>
        Cinc rols,<br/>cap d'ells és el de sempre.
      </h2>
      <div className="rg usuaris-grid" style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 0, borderTop: "1px solid var(--rule)" }}>
        {roles.map((r, i) => (
          <div key={i} style={{
            padding: "32px 24px 32px 0", borderRight: i < roles.length - 1 ? "1px solid var(--rule)" : "none",
            paddingLeft: i === 0 ? 0 : 24,
          }}>
            <div className="mono" style={{ color: "var(--ink-3)", marginBottom: 16 }}>0{i+1}</div>
            <div className="serif" style={{ fontSize: 26, lineHeight: 1.15, marginBottom: 12 }}>{r.who}</div>
            <div style={{ color: "var(--ink-2)", fontSize: 15 }}>{r.what}</div>
          </div>
        ))}
      </div>
    </Section>
  );
};

/* ──────────────────────────────────────────────────────────────
   GAMIFICACIÓ
   ────────────────────────────────────────────────────────────── */

const Gamificacio = () => (
  <Section id="gamificacio" eyebrow="Punts Barri Lab" n="06" style={{ background: "var(--ink)", color: "var(--paper)" }}>
    <div className="rg" style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 80 }}>
      <div>
        <h2 className="serif h-big" style={{ fontSize: 72, lineHeight: 0.98, margin: "0 0 28px", letterSpacing: "-0.015em" }}>
          La part feixuga<br/>també compta.
        </h2>
        <p style={{ fontSize: 18, color: "oklch(0.78 0.012 70)", maxWidth: 520, marginBottom: 32 }}>
          Per fer més atractiva la part del procés que continua sent <em>feixuga</em> — teoria base, normativa, requeriments tècnics — s'introdueix un sistema de punts per equip.
        </p>
        <p style={{ fontSize: 16, color: "oklch(0.78 0.012 70)", maxWidth: 520 }}>
          No són nota acadèmica. Són reconeixement públic + un <strong style={{ color: "var(--paper)" }}>diploma de col·laborador</strong> signat pel comerç. Té valor real al CV.
        </p>
      </div>

      <div style={{ display: "grid", gap: 12 }}>
        {[
          ["Assistència",            "× 1"],
          ["Qualitat de lliuraments parcials", "× 3"],
          ["Valoració del client",   "× 4"],
          ["Col·laboració entre equips", "× 2"],
          ["Rànquing visible a l'aula", "trimestral"],
        ].map(([k, v], i) => (
          <div key={i} style={{
            display: "flex", justifyContent: "space-between", alignItems: "baseline",
            padding: "20px 0", borderBottom: "1px solid oklch(0.35 0.012 60)",
          }}>
            <span style={{ fontSize: 18 }}>{k}</span>
            <span className="serif" style={{ fontSize: 30, color: "var(--clay)" }}>{v}</span>
          </div>
        ))}
      </div>
    </div>
  </Section>
);

/* ──────────────────────────────────────────────────────────────
   INDICADORS — animated counters
   ────────────────────────────────────────────────────────────── */

const useInView = () => {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((es) => {
      es.forEach(e => { if (e.isIntersecting) setSeen(true); });
    }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, seen];
};

const Counter = ({ to, decimals = 0, prefix = "", suffix = "" }) => {
  if (PRINT) return <span>{prefix}{Number(to).toFixed(decimals)}{suffix}</span>;
  const [ref, seen] = useInView();
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!seen) return;
    let start = null;
    const dur = 1400;
    const step = (ts) => {
      if (!start) start = ts;
      const p = Math.min(1, (ts - start) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      setV(to * eased);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [seen, to]);
  return <span ref={ref}>{prefix}{v.toFixed(decimals)}{suffix}</span>;
};

const Indicadors = () => (
  <Section id="indicadors" eyebrow="Com sabrem si funciona" n="07">
    <div className="rg" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 64, marginBottom: 64 }}>
      <h2 className="serif h-big" style={{ fontSize: 64, lineHeight: 1.02, margin: 0, letterSpacing: "-0.015em" }}>
        Cinc indicadors.<br/>Cap d'ells és la nota.
      </h2>
      <p style={{ color: "var(--ink-2)", fontSize: 18, alignSelf: "end" }}>
        Mesurem el que volem que canviï: motivació, assistència, satisfacció del client i reincidència. La nota acadèmica continua existint però no és el senyal de si Barri Lab funciona.
      </p>
    </div>

    <div className="rg" style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 24 }}>
      {INDICADORS.map((ind, i) => (
        <div key={i} style={{
          padding: "28px 24px", background: "var(--paper-2)", borderRadius: 4,
          borderTop: "3px solid var(--clay)",
          minHeight: 240, display: "flex", flexDirection: "column", justifyContent: "space-between",
        }}>
          <div>
            <div className="mono" style={{ color: "var(--ink-3)", marginBottom: 12 }}>0{i+1}</div>
            <div className="serif" style={{ fontSize: 22, lineHeight: 1.15, marginBottom: 6 }}>{ind.k}</div>
            <div style={{ fontSize: 13, color: "var(--ink-3)" }}>{ind.method}</div>
          </div>
          <div className="serif" style={{ fontSize: 44, lineHeight: 1, marginTop: 24, color: "var(--clay-deep)" }}>
            {ind.target !== null
              ? <Counter to={ind.target} decimals={ind.decimals || 0} prefix={ind.prefix} suffix={ind.suffix} />
              : ind.label}
          </div>
        </div>
      ))}
    </div>
  </Section>
);

/* ──────────────────────────────────────────────────────────────
   SOSTENIBILITAT
   ────────────────────────────────────────────────────────────── */

const Sostenibilitat = () => (
  <Section id="sostenibilitat" eyebrow="Les tres sostenibilitats" n="08">
    <div className="rg" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 0 }}>
      {SOSTENIBILITAT.map((s, i) => (
        <div key={i} className="sost-col" style={{
          padding: "0 36px 0 0",
          borderRight: i < 2 ? "1px solid var(--rule)" : "none",
          paddingLeft: i > 0 ? 36 : 0,
        }}>
          <div className="mono" style={{ color: "var(--clay)", marginBottom: 16 }}>0{i+1}</div>
          <div className="serif" style={{ fontSize: 56, lineHeight: 1, marginBottom: 28, letterSpacing: "-0.015em" }}>{s.k}</div>
          <div style={{ color: "var(--ink-2)", fontSize: 17, lineHeight: 1.55 }}>{s.body}</div>
        </div>
      ))}
    </div>
  </Section>
);

/* ──────────────────────────────────────────────────────────────
   RISCOS — accordion
   ────────────────────────────────────────────────────────────── */

const Riscos = () => {
  const [open, setOpen] = useState(0);
  const allOpen = PRINT;
  return (
    <Section id="riscos" eyebrow="Riscos identificats i mitigacions" n="09">
      <div className="rg" style={{ display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: 80 }}>
        <div>
          <h2 className="serif h-big" style={{ fontSize: 56, lineHeight: 1.02, margin: "0 0 20px" }}>
            Què pot fallar,<br/>i què hi farem.
          </h2>
          <p style={{ color: "var(--ink-2)", maxWidth: 380 }}>
            Cap projecte real és sense risc. Aquests són els que ja hem identificat, amb mitigació concreta per a cadascun.
          </p>
        </div>
        <div>
          {RISCOS.map((r, i) => {
            const isOpen = allOpen || open === i;
            return (
              <div key={i} style={{ borderTop: i === 0 ? "1px solid var(--rule)" : "none", borderBottom: "1px solid var(--rule)" }}>
                <button onClick={() => setOpen(isOpen ? -1 : i)} style={{
                  width: "100%", textAlign: "left", background: "transparent", border: "none",
                  padding: "24px 0", cursor: "pointer", fontFamily: "inherit", color: "inherit",
                  display: "grid", gridTemplateColumns: "40px 1fr 32px", gap: 16, alignItems: "center",
                }}>
                  <span className="mono" style={{ color: "var(--ink-3)" }}>R.{String(i+1).padStart(2,"0")}</span>
                  <span className="serif" style={{ fontSize: 24, lineHeight: 1.2 }}>{r.t}</span>
                  <span style={{
                    fontFamily: "Geist Mono", fontSize: 22, color: "var(--clay)",
                    transform: isOpen ? "rotate(45deg)" : "rotate(0)",
                    transition: "transform .25s ease", display: "inline-block",
                  }}>+</span>
                </button>
                <div style={{
                  maxHeight: isOpen ? 200 : 0, overflow: "hidden", transition: "max-height .35s ease",
                }}>
                  <div style={{
                    padding: "0 0 24px 56px", color: "var(--ink-2)", fontSize: 16, maxWidth: 640,
                  }}>
                    <span className="mono" style={{ color: "var(--olive)" }}>Mitigació · </span>{r.m}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Section>
  );
};

/* ──────────────────────────────────────────────────────────────
   DIFERENCIADORS
   ────────────────────────────────────────────────────────────── */

const Diferenciadors = () => (
  <Section id="diferent" eyebrow="Què el fa diferent" n="10">
    <h2 className="serif h-big" style={{ fontSize: 64, lineHeight: 1.02, margin: "0 0 16px", maxWidth: 900 }}>
      No és FCT. No és ABP amb client fictici.
    </h2>
    <p style={{ color: "var(--ink-2)", maxWidth: 720, fontSize: 18, marginBottom: 64 }}>
      Quatre punts on Barri Lab es separa del que ja existeix al centre.
    </p>
    <div className="rg" style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 0 }}>
      {DIFF.map((d, i) => (
        <div key={i} className="diff-cell" style={{
          padding: "40px 40px 40px 0",
          borderTop: "1px solid var(--rule)",
          borderRight: (i % 2 === 0) ? "1px solid var(--rule)" : "none",
          paddingLeft: (i % 2 === 1) ? 40 : 0,
          display: "grid", gridTemplateColumns: "auto 1fr", gap: 32, alignItems: "start",
        }}>
          <div className="serif" style={{ fontSize: 72, lineHeight: 0.9, color: "var(--clay)" }}>{d.n}</div>
          <div>
            <div className="serif" style={{ fontSize: 30, lineHeight: 1.15, marginBottom: 10 }}>{d.t}</div>
            <div style={{ color: "var(--ink-2)", fontSize: 16 }}>{d.d}</div>
          </div>
        </div>
      ))}
    </div>
  </Section>
);

/* ──────────────────────────────────────────────────────────────
   CONCLUSIÓ / CTA
   ────────────────────────────────────────────────────────────── */

const Closing = () => (
  <section id="contacte" className="closing-pad" style={{
    padding: "140px 0 120px", background: "var(--clay)", color: "var(--paper)",
    borderTop: "1px solid var(--rule)",
  }}>
    <div className="sec-pad" style={{ maxWidth: 1200, margin: "0 auto", padding: "0 48px" }}>
      <div className="mono" style={{ marginBottom: 56, opacity: 0.85, display: "flex", justifyContent: "space-between" }}>
        <span>Conclusió</span><span>§ 11</span>
      </div>
      <h2 className="serif closing-title" style={{
        fontSize: "clamp(56px, 8vw, 132px)", lineHeight: 0.98, margin: "0 0 48px",
        letterSpacing: "-0.02em", maxWidth: 1100,
      }}>
        La motivació no la genera el professorat. <br/>
        <em>La genera la utilitat real del que l'alumnat fa cada dia.</em>
      </h2>
      <p style={{ fontSize: 22, maxWidth: 760, lineHeight: 1.5, opacity: 0.92, marginBottom: 56 }}>
        Cost econòmic pràcticament nul. Impacte social directe sobre el comerç de proximitat. Prototipable en un sol trimestre. Implementable al centre durant el curs vinent.
      </p>

      <div className="closing-cta" style={{ display: "flex", gap: 16, marginBottom: 96, flexWrap: "wrap" }}>
        <a href="Apuntar-se com a comerç.html" style={{
          background: "var(--ink)", color: "var(--paper)", padding: "18px 28px",
          textDecoration: "none", borderRadius: 999, fontSize: 15,
        }} className="mono">Sóc comerç i vull col·laborar →</a>
        <a href="#" style={{
          background: "transparent", color: "var(--paper)", padding: "18px 28px",
          textDecoration: "none", borderRadius: 999, fontSize: 15, border: "1px solid var(--paper)",
        }} className="mono">Descarregar la Fitxa 3 (PDF)</a>
      </div>

      <div className="closing-foot" style={{
        paddingTop: 32, borderTop: "1px solid oklch(0.55 0.14 45)",
        display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 32, fontSize: 13,
      }}>
        <div>
          <div className="mono" style={{ opacity: 0.7, marginBottom: 8 }}>Grup</div>
          <div className="serif" style={{ fontSize: 22 }}>Cacahuate</div>
        </div>
        <div>
          <div className="mono" style={{ opacity: 0.7, marginBottom: 8 }}>Repte</div>
          <div>1 · Experiències educatives motivadores</div>
        </div>
        <div>
          <div className="mono" style={{ opacity: 0.7, marginBottom: 8 }}>Barri</div>
          <div>Sant Antoni, Barcelona</div>
        </div>
        <div>
          <div className="mono" style={{ opacity: 0.7, marginBottom: 8 }}>Document</div>
          <div>Fitxa 3 · Desenvolupament de la proposta</div>
        </div>
      </div>
    </div>
  </section>
);

/* ──────────────────────────────────────────────────────────────
   APP
   ────────────────────────────────────────────────────────────── */

const App = () => (
  <div>
    <TopBar />
    <Hero />
    <PerQue />
    <Cicles />
    <ComercosTipus />
    <Fases />
    <Usuaris />
    <Gamificacio />
    <Indicadors />
    <Sostenibilitat />
    <Riscos />
    <Diferenciadors />
    <Closing />
  </div>
);

ReactDOM.createRoot(document.getElementById("app")).render(<App />);
