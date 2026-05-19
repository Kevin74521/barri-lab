const { useState, useEffect, useMemo, useRef } = React;

/* ──────────────────────────────────────────────────────────────
   DATA
   ────────────────────────────────────────────────────────────── */

const TIPUS_NEGOCI = [
  "Alimentació", "Moda i complements", "Salut i bellesa",
  "Restauració i bar", "Serveis professionals",
  "Cultura, lleure i llibres", "Llar i decoració", "Altre",
];

const CICLES = [
  { id: "adm", k: "ADM", n: "Administratiu",
    eg: "Arxiu, plantilles de facturació, gestió de proveïdors." },
  { id: "cmp", k: "CMP", n: "Comptabilitat",
    eg: "Tancament comptable, anàlisi de despeses, pressupost." },
  { id: "mkt", k: "MKT", n: "Màrqueting Digital",
    eg: "Xarxes socials, Google Business, Reels, fotografia." },
  { id: "com", k: "COM", n: "Comerç",
    eg: "Aparador, mapa de productes, fitxes, anàlisi local." },
];

const URGENCIA = [
  { v: "cap",    t: "Cap urgència",    d: "Tinc curiositat però sense data." },
  { v: "trim",   t: "Segon trimestre", d: "M'agradaria entrar al pròxim cicle." },
  { v: "curs",   t: "Abans del proper curs", d: "Necessito tancar-ho aviat." },
];

const DIES = ["Dl.", "Dm.", "Dc.", "Dj.", "Dv."];

const STEPS = [
  { id: 1, label: "El teu comerç",     hint: "Qui ets i d'on" },
  { id: 2, label: "Persona de contacte", hint: "Com et trobem" },
  { id: 3, label: "La col·laboració",  hint: "Què necessites" },
  { id: 4, label: "Revisar i enviar",  hint: "Confirmació" },
];

/* ──────────────────────────────────────────────────────────────
   STYLES
   ────────────────────────────────────────────────────────────── */

const inputBase = {
  width: "100%",
  background: "transparent",
  border: "none",
  borderBottom: "1px solid var(--rule)",
  padding: "12px 0 10px",
  fontSize: 18,
  fontFamily: "inherit",
  color: "var(--ink)",
  outline: "none",
  transition: "border-color .2s ease",
};

/* ──────────────────────────────────────────────────────────────
   PRIMITIVES
   ────────────────────────────────────────────────────────────── */

const Field = ({ label, hint, required, error, children, optional }) => (
  <label style={{ display: "block" }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 4 }}>
      <span className="mono" style={{ color: error ? "var(--danger)" : "var(--ink-2)" }}>
        {label}{required && <span style={{ color: "var(--clay)" }}> *</span>}
      </span>
      {optional && <span className="mono" style={{ color: "var(--ink-3)" }}>opcional</span>}
    </div>
    {children}
    <div style={{
      marginTop: 6, fontSize: 13,
      color: error ? "var(--danger)" : "var(--ink-3)",
      minHeight: 18,
    }}>
      {error || hint || ""}
    </div>
  </label>
);

const TextInput = ({ value, onChange, placeholder, type = "text", error, autoFocus }) => {
  const [focus, setFocus] = useState(false);
  return (
    <input
      type={type}
      value={value || ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      autoFocus={autoFocus}
      style={{
        ...inputBase,
        borderBottomColor: error ? "var(--danger)" : focus ? "var(--clay)" : "var(--rule)",
        borderBottomWidth: focus || error ? 2 : 1,
      }}
    />
  );
};

const TextArea = ({ value, onChange, placeholder, maxLength, error }) => {
  const [focus, setFocus] = useState(false);
  return (
    <div>
      <textarea
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        rows={4}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        style={{
          ...inputBase,
          resize: "vertical",
          padding: "12px 14px",
          background: "var(--paper-2)",
          border: `1px solid ${error ? "var(--danger)" : focus ? "var(--clay)" : "var(--rule)"}`,
          borderBottom: `1px solid ${error ? "var(--danger)" : focus ? "var(--clay)" : "var(--rule)"}`,
          borderRadius: 4,
          fontSize: 16,
          lineHeight: 1.5,
        }}
      />
      {maxLength && (
        <div className="mono" style={{ textAlign: "right", color: "var(--ink-3)", marginTop: 4 }}>
          {(value || "").length} / {maxLength}
        </div>
      )}
    </div>
  );
};

const Select = ({ value, onChange, options, placeholder }) => {
  const [focus, setFocus] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      <select
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        style={{
          ...inputBase,
          appearance: "none",
          paddingRight: 32,
          color: value ? "var(--ink)" : "var(--ink-3)",
          borderBottomColor: focus ? "var(--clay)" : "var(--rule)",
          borderBottomWidth: focus ? 2 : 1,
          cursor: "pointer",
        }}
      >
        <option value="" disabled>{placeholder || "Selecciona…"}</option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
      <svg width="14" height="14" viewBox="0 0 14 14" style={{ position: "absolute", right: 4, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}>
        <path d="M3 5 L7 9 L11 5" stroke="var(--ink-2)" strokeWidth="1.5" fill="none" />
      </svg>
    </div>
  );
};

const Number = ({ value, onChange, placeholder, min, max }) => {
  const [focus, setFocus] = useState(false);
  return (
    <input
      type="number"
      value={value === undefined || value === null ? "" : value}
      onChange={(e) => onChange(e.target.value === "" ? "" : parseInt(e.target.value, 10))}
      placeholder={placeholder}
      min={min} max={max}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      style={{
        ...inputBase,
        borderBottomColor: focus ? "var(--clay)" : "var(--rule)",
        borderBottomWidth: focus ? 2 : 1,
      }}
    />
  );
};

const Radio = ({ value, onChange, options }) => (
  <div style={{ display: "grid", gap: 10 }}>
    {options.map((o) => {
      const selected = value === o.v;
      return (
        <button
          key={o.v}
          type="button"
          onClick={() => onChange(o.v)}
          style={{
            display: "grid", gridTemplateColumns: "20px 1fr", gap: 14, alignItems: "start",
            padding: "16px 18px", textAlign: "left",
            background: selected ? "var(--paper-2)" : "transparent",
            border: `1px solid ${selected ? "var(--clay)" : "var(--rule)"}`,
            borderRadius: 4, cursor: "pointer",
            fontFamily: "inherit", color: "inherit",
            transition: "all .15s ease",
          }}
        >
          <span style={{
            width: 16, height: 16, borderRadius: "50%", marginTop: 4,
            border: `1.5px solid ${selected ? "var(--clay)" : "var(--ink-3)"}`,
            background: selected ? "var(--clay)" : "transparent",
            boxShadow: selected ? "inset 0 0 0 3px var(--paper-2)" : "none",
          }} />
          <div>
            <div style={{ fontSize: 17, color: "var(--ink)" }}>{o.t}</div>
            {o.d && <div style={{ fontSize: 14, color: "var(--ink-2)", marginTop: 2 }}>{o.d}</div>}
          </div>
        </button>
      );
    })}
  </div>
);

const Checkbox = ({ checked, onChange, children }) => (
  <label style={{
    display: "grid", gridTemplateColumns: "22px 1fr", gap: 14, alignItems: "start",
    cursor: "pointer", padding: "10px 0",
  }}>
    <span style={{
      width: 18, height: 18, marginTop: 3, borderRadius: 3,
      border: `1.5px solid ${checked ? "var(--clay)" : "var(--ink-3)"}`,
      background: checked ? "var(--clay)" : "transparent",
      display: "flex", alignItems: "center", justifyContent: "center",
      transition: "all .15s ease",
    }}>
      {checked && (
        <svg width="12" height="12" viewBox="0 0 12 12">
          <path d="M2 6 L5 9 L10 3" stroke="var(--paper)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} style={{ position: "absolute", opacity: 0, pointerEvents: "none" }} />
    <span style={{ fontSize: 15, color: "var(--ink)", lineHeight: 1.5 }}>{children}</span>
  </label>
);

/* ──────────────────────────────────────────────────────────────
   HEADER
   ────────────────────────────────────────────────────────────── */

const Logo = () => (
  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
    <svg width="22" height="22" viewBox="0 0 22 22">
      <rect x="1"  y="1"  width="9" height="9" fill="var(--clay)" />
      <rect x="12" y="1"  width="9" height="9" fill="var(--ink)" />
      <rect x="1"  y="12" width="9" height="9" fill="var(--ink)" />
      <rect x="12" y="12" width="9" height="9" fill="var(--olive)" />
    </svg>
    <span className="serif" style={{ fontSize: 20, lineHeight: 1 }}>Barri&nbsp;Lab</span>
  </div>
);

const TopBar = ({ step }) => (
  <div style={{
    position: "sticky", top: 0, zIndex: 40,
    background: "color-mix(in oklch, var(--paper) 90%, transparent)",
    backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)",
    borderBottom: "1px solid var(--rule)",
  }}>
    <div style={{
      maxWidth: 1080, margin: "0 auto", padding: "14px 36px",
      display: "flex", alignItems: "center", justifyContent: "space-between",
    }}>
      <a href="Barri Lab.html" style={{ textDecoration: "none", color: "inherit", display: "flex", alignItems: "center", gap: 14 }}>
        <Logo />
        <span className="mono" style={{ color: "var(--ink-3)" }}>· Apuntar-se com a comerç</span>
      </a>
      <span className="mono" style={{ color: "var(--ink-3)" }}>
        Pas {step} / {STEPS.length}
      </span>
    </div>
    <ProgressBar step={step} />
  </div>
);

const ProgressBar = ({ step }) => (
  <div style={{ height: 3, background: "var(--paper-2)" }}>
    <div style={{
      height: "100%",
      width: `${(step / STEPS.length) * 100}%`,
      background: "var(--clay)",
      transition: "width .45s cubic-bezier(.65,.05,.2,1)",
    }} />
  </div>
);

/* ──────────────────────────────────────────────────────────────
   STEP HEADER
   ────────────────────────────────────────────────────────────── */

const StepHead = ({ step }) => {
  const s = STEPS[step - 1];
  return (
    <div style={{ marginBottom: 56 }}>
      <div className="mono" style={{ color: "var(--clay)", marginBottom: 16 }}>
        Pas {String(step).padStart(2, "0")} · {s.hint}
      </div>
      <h1 className="serif" style={{
        fontSize: "clamp(40px, 6vw, 80px)",
        lineHeight: 0.98, margin: 0, letterSpacing: "-0.015em",
      }}>
        {s.label}.
      </h1>
    </div>
  );
};

/* ──────────────────────────────────────────────────────────────
   STEP 1 — El teu comerç
   ────────────────────────────────────────────────────────────── */

const Step1 = ({ data, set, errors }) => (
  <div style={{ display: "grid", gap: 28 }}>
    <Field label="Nom del comerç" required error={errors.nomComerc}>
      <TextInput value={data.nomComerc} onChange={(v) => set("nomComerc", v)} placeholder="p. ex. Forn de Sant Antoni" autoFocus />
    </Field>

    <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 32 }}>
      <Field label="Tipus de negoci" required error={errors.tipus}>
        <Select value={data.tipus} onChange={(v) => set("tipus", v)} options={TIPUS_NEGOCI} placeholder="Tria un sector…" />
      </Field>
      <Field label="Anys al barri" hint="0 si has obert aquest any.">
        <Number value={data.anys} onChange={(v) => set("anys", v)} placeholder="p. ex. 12" min={0} max={120} />
      </Field>
    </div>

    <Field label="Adreça" required hint="Ha de quedar dins del barri de Sant Antoni o adjacent." error={errors.adreca}>
      <TextInput value={data.adreca} onChange={(v) => set("adreca", v)} placeholder="Carrer, número" />
    </Field>

    <Field label="Web o xarxes socials" optional hint="Una URL ja n'hi ha prou.">
      <TextInput value={data.web} onChange={(v) => set("web", v)} placeholder="instagram.com/elteucomerç" />
    </Field>
  </div>
);

/* ──────────────────────────────────────────────────────────────
   STEP 2 — Persona de contacte
   ────────────────────────────────────────────────────────────── */

const Step2 = ({ data, set, errors }) => (
  <div style={{ display: "grid", gap: 28 }}>
    <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 32 }}>
      <Field label="Nom complet" required error={errors.nomContacte}>
        <TextInput value={data.nomContacte} onChange={(v) => set("nomContacte", v)} placeholder="Nom i cognoms" autoFocus />
      </Field>
      <Field label="Càrrec" hint="Què hi fas dins del comerç.">
        <Select value={data.carrec} onChange={(v) => set("carrec", v)}
          options={["Propietari/a", "Gerent", "Encarregat/da", "Empleat/da", "Altre"]}
          placeholder="Tria un càrrec…" />
      </Field>
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: 32 }}>
      <Field label="Correu electrònic" required error={errors.email}>
        <TextInput type="email" value={data.email} onChange={(v) => set("email", v)} placeholder="nom@comerç.com" />
      </Field>
      <Field label="Telèfon" required error={errors.telefon}>
        <TextInput type="tel" value={data.telefon} onChange={(v) => set("telefon", v)} placeholder="+34 600 000 000" />
      </Field>
    </div>

    <Field label="Idioma preferit per a les reunions" hint="L'alumnat el practicarà en context real.">
      <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
        {["Català", "Castellà", "Tots dos"].map((o) => {
          const sel = data.idioma === o;
          return (
            <button key={o} type="button" onClick={() => set("idioma", o)}
              style={{
                padding: "10px 20px", border: `1px solid ${sel ? "var(--clay)" : "var(--rule)"}`,
                background: sel ? "var(--clay)" : "transparent",
                color: sel ? "var(--paper)" : "var(--ink)",
                borderRadius: 999, cursor: "pointer", fontSize: 14, fontFamily: "inherit",
                transition: "all .15s ease",
              }}>{o}</button>
          );
        })}
      </div>
    </Field>
  </div>
);

/* ──────────────────────────────────────────────────────────────
   STEP 3 — La col·laboració
   ────────────────────────────────────────────────────────────── */

const Step3 = ({ data, set, errors }) => {
  const toggleCicle = (id) => {
    const cur = data.cicles || [];
    set("cicles", cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]);
  };
  const toggleDia = (dia, slot) => {
    const cur = data.disponibilitat || {};
    const key = `${dia}-${slot}`;
    set("disponibilitat", { ...cur, [key]: !cur[key] });
  };

  return (
    <div style={{ display: "grid", gap: 40 }}>
      <Field label="Quins cicles t'interessen" required hint="Tria'n els que vulguis. Si trieu-ne quatre, rebràs una miniagència sencera." error={errors.cicles}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 6 }}>
          {CICLES.map((c) => {
            const sel = (data.cicles || []).includes(c.id);
            return (
              <button key={c.id} type="button" onClick={() => toggleCicle(c.id)}
                style={{
                  padding: "20px 22px", textAlign: "left",
                  background: sel ? "var(--paper-2)" : "transparent",
                  border: `1.5px solid ${sel ? "var(--clay)" : "var(--rule)"}`,
                  borderRadius: 6, cursor: "pointer",
                  fontFamily: "inherit", color: "inherit",
                  transition: "all .15s ease",
                  position: "relative",
                }}>
                {sel && (
                  <span style={{
                    position: "absolute", top: 12, right: 12,
                    width: 20, height: 20, borderRadius: "50%",
                    background: "var(--clay)", color: "var(--paper)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <svg width="11" height="11" viewBox="0 0 12 12">
                      <path d="M2 6 L5 9 L10 3" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
                    </svg>
                  </span>
                )}
                <div className="mono" style={{ color: "var(--clay)", marginBottom: 8, fontSize: 11 }}>{c.k}</div>
                <div className="serif" style={{ fontSize: 22, lineHeight: 1.1, marginBottom: 6 }}>{c.n}</div>
                <div style={{ fontSize: 13, color: "var(--ink-2)" }}>{c.eg}</div>
              </button>
            );
          })}
        </div>
      </Field>

      <Field label="Quina necessitat tens?" required hint="Explica-ho com si parlessis a l'alumnat. Sense formalismes." error={errors.repte}>
        <TextArea value={data.repte} onChange={(v) => set("repte", v)} maxLength={500}
          placeholder="Per exemple: «Tinc el compte d'Instagram però fa un any que no hi publico res i no sé com fer-ho créixer.»" />
      </Field>

      <Field label="Quina urgència té?" required error={errors.urgencia}>
        <Radio value={data.urgencia} onChange={(v) => set("urgencia", v)} options={URGENCIA} />
      </Field>

      <Field label="Disponibilitat per a 3 reunions amb l'alumnat" hint="Marca les franges en què et va bé rebre visites a la botiga.">
        <div style={{
          marginTop: 8, padding: 16, background: "var(--paper-2)",
          border: "1px solid var(--rule)", borderRadius: 4,
        }}>
          <div style={{ display: "grid", gridTemplateColumns: "70px repeat(5, 1fr)", gap: 6, alignItems: "center" }}>
            <span className="mono" style={{ color: "var(--ink-3)" }}></span>
            {DIES.map((d) => (
              <span key={d} className="mono" style={{ color: "var(--ink-2)", textAlign: "center" }}>{d}</span>
            ))}
            {["Matí", "Tarda"].map((slot) => (
              <React.Fragment key={slot}>
                <span className="mono" style={{ color: "var(--ink-2)" }}>{slot}</span>
                {DIES.map((d) => {
                  const key = `${d}-${slot}`;
                  const on = !!(data.disponibilitat || {})[key];
                  return (
                    <button key={key} type="button" onClick={() => toggleDia(d, slot)}
                      style={{
                        height: 42, borderRadius: 4, cursor: "pointer",
                        border: `1px solid ${on ? "var(--clay)" : "var(--rule)"}`,
                        background: on ? "var(--clay)" : "var(--paper)",
                        color: on ? "var(--paper)" : "var(--ink-3)",
                        fontFamily: "inherit", fontSize: 13,
                        transition: "all .12s ease",
                      }}>
                      {on ? "✓" : ""}
                    </button>
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </Field>

      <Field label="Has col·laborat abans amb el centre?">
        <div style={{ display: "flex", gap: 10, marginTop: 6 }}>
          {["Sí, ja he treballat amb alumnat", "No, és la primera vegada"].map((o) => {
            const sel = data.previa === o;
            return (
              <button key={o} type="button" onClick={() => set("previa", o)}
                style={{
                  padding: "10px 20px", border: `1px solid ${sel ? "var(--clay)" : "var(--rule)"}`,
                  background: sel ? "var(--clay)" : "transparent",
                  color: sel ? "var(--paper)" : "var(--ink)",
                  borderRadius: 999, cursor: "pointer", fontSize: 14, fontFamily: "inherit",
                  transition: "all .15s ease",
                }}>{o}</button>
            );
          })}
        </div>
      </Field>
    </div>
  );
};

/* ──────────────────────────────────────────────────────────────
   STEP 4 — Revisar i enviar
   ────────────────────────────────────────────────────────────── */

const SummaryRow = ({ label, value }) => (
  <div style={{
    display: "grid", gridTemplateColumns: "180px 1fr",
    gap: 24, padding: "18px 0",
    borderBottom: "1px solid var(--rule)",
  }}>
    <span className="mono" style={{ color: "var(--ink-3)", paddingTop: 2 }}>{label}</span>
    <span style={{ color: "var(--ink)", fontSize: 16, whiteSpace: "pre-wrap" }}>
      {value || <span style={{ color: "var(--ink-3)", fontStyle: "italic" }}>— sense omplir —</span>}
    </span>
  </div>
);

const Step4 = ({ data, set, errors, goTo }) => {
  const cicleNames = (data.cicles || []).map((id) => CICLES.find((c) => c.id === id)?.n).join(", ");
  const dispDays = Object.entries(data.disponibilitat || {}).filter(([, v]) => v).map(([k]) => k).join(" · ");
  const urgenciaT = URGENCIA.find((u) => u.v === data.urgencia)?.t;

  return (
    <div style={{ display: "grid", gap: 32 }}>
      <div style={{ background: "var(--paper-2)", border: "1px solid var(--rule)", borderRadius: 6, padding: "8px 28px" }}>
        <SectionTitle title="El teu comerç" onEdit={() => goTo(1)} />
        <SummaryRow label="Comerç"  value={data.nomComerc} />
        <SummaryRow label="Sector"  value={data.tipus} />
        <SummaryRow label="Anys"    value={data.anys !== "" && data.anys != null ? `${data.anys} ${data.anys === 1 ? "any" : "anys"} al barri` : ""} />
        <SummaryRow label="Adreça"  value={data.adreca} />
        <SummaryRow label="Web / XX.SS." value={data.web} />
      </div>

      <div style={{ background: "var(--paper-2)", border: "1px solid var(--rule)", borderRadius: 6, padding: "8px 28px" }}>
        <SectionTitle title="Persona de contacte" onEdit={() => goTo(2)} />
        <SummaryRow label="Nom"     value={data.nomContacte} />
        <SummaryRow label="Càrrec"  value={data.carrec} />
        <SummaryRow label="Email"   value={data.email} />
        <SummaryRow label="Telèfon" value={data.telefon} />
        <SummaryRow label="Idioma"  value={data.idioma} />
      </div>

      <div style={{ background: "var(--paper-2)", border: "1px solid var(--rule)", borderRadius: 6, padding: "8px 28px" }}>
        <SectionTitle title="La col·laboració" onEdit={() => goTo(3)} />
        <SummaryRow label="Cicles"        value={cicleNames} />
        <SummaryRow label="Necessitat"    value={data.repte} />
        <SummaryRow label="Urgència"      value={urgenciaT} />
        <SummaryRow label="Disponibilitat" value={dispDays} />
        <SummaryRow label="Col·laboració prèvia" value={data.previa} />
      </div>

      <div style={{
        padding: "28px 32px", background: "var(--paper)", border: "1px solid var(--rule)",
        borderRadius: 6, borderLeft: "3px solid var(--clay)",
      }}>
        <div className="mono" style={{ color: "var(--clay)", marginBottom: 14 }}>Per acabar</div>
        <Checkbox checked={!!data.confidencialitat} onChange={(v) => set("confidencialitat", v)}>
          Accepto signar un <strong>acord de confidencialitat senzill</strong> sobre les dades que comparteixi amb l'alumnat (model d'una sola pàgina).
        </Checkbox>
        <Checkbox checked={!!data.diploma} onChange={(v) => set("diploma", v)}>
          Em comprometo a signar un <strong>diploma de col·laborador</strong> per a l'alumnat al final del trimestre si la feina compleix les expectatives.
        </Checkbox>
        <Checkbox checked={!!data.contactable} onChange={(v) => set("contactable", v)}>
          Autoritzo que el centre em contacti per coordinar la primera reunió.
        </Checkbox>
        {errors.acord && (
          <div style={{ color: "var(--danger)", fontSize: 13, marginTop: 10 }}>{errors.acord}</div>
        )}
      </div>
    </div>
  );
};

const SectionTitle = ({ title, onEdit }) => (
  <div style={{
    display: "flex", justifyContent: "space-between", alignItems: "baseline",
    padding: "16px 0 10px", borderBottom: "1px solid var(--rule)",
  }}>
    <span className="serif" style={{ fontSize: 24 }}>{title}</span>
    <button type="button" onClick={onEdit} className="mono"
      style={{
        background: "transparent", border: "none", color: "var(--clay)",
        cursor: "pointer", fontFamily: "inherit", padding: 0,
      }}>Editar →</button>
  </div>
);

/* ──────────────────────────────────────────────────────────────
   SUCCESS
   ────────────────────────────────────────────────────────────── */

const Success = ({ data, reset }) => (
  <div style={{ paddingTop: 40 }}>
    <div className="mono" style={{ color: "var(--clay)", marginBottom: 28 }}>
      Candidatura rebuda · {new Date().toLocaleDateString("ca", { day: "numeric", month: "long", year: "numeric" })}
    </div>
    <h1 className="serif" style={{
      fontSize: "clamp(56px, 9vw, 132px)", lineHeight: 0.95, margin: "0 0 32px", letterSpacing: "-0.02em",
    }}>
      Gràcies,<br />
      <em>{data.nomComerc || "comerç"}</em>.
    </h1>
    <p style={{ fontSize: 22, color: "var(--ink-2)", maxWidth: 720, lineHeight: 1.4, marginBottom: 56 }}>
      Hem rebut la vostra candidatura. El cap d'estudis us escriurà a <strong style={{ color: "var(--ink)" }}>{data.email || "—"}</strong> en un termini màxim de <strong style={{ color: "var(--ink)" }}>7 dies laborables</strong> per concertar la primera reunió.
    </p>

    <div style={{
      padding: "32px 36px", background: "var(--paper-2)", border: "1px solid var(--rule)",
      borderRadius: 6, marginBottom: 48, maxWidth: 720,
    }}>
      <div className="mono" style={{ color: "var(--clay)", marginBottom: 18 }}>Properes passes</div>
      <ol style={{ margin: 0, paddingLeft: 22, display: "grid", gap: 14, color: "var(--ink)", fontSize: 16 }}>
        <li>Validem que el repte que ens has explicat encaixa amb el trimestre.</li>
        <li>Et truquem per concertar una reunió breu al comerç (uns 30 min).</li>
        <li>Signem l'acord de col·laboració d'una sola pàgina.</li>
        <li>L'alumnat et visita la primera setmana del segon trimestre per al briefing.</li>
      </ol>
    </div>

    <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
      <a href="Barri Lab.html" style={{
        background: "var(--ink)", color: "var(--paper)",
        padding: "16px 28px", borderRadius: 999, textDecoration: "none",
        fontSize: 14,
      }} className="mono">← Tornar a Barri Lab</a>
      <button type="button" onClick={reset} style={{
        background: "transparent", color: "var(--ink)", padding: "16px 28px",
        border: "1px solid var(--rule)", borderRadius: 999, cursor: "pointer",
        fontFamily: "inherit", fontSize: 14,
      }} className="mono">Enviar-ne una altra →</button>
    </div>
  </div>
);

/* ──────────────────────────────────────────────────────────────
   FOOTER NAV
   ────────────────────────────────────────────────────────────── */

const FootNav = ({ step, onPrev, onNext, canSubmit, last, autoSavedAt }) => (
  <div style={{
    marginTop: 64, paddingTop: 28, borderTop: "1px solid var(--rule)",
    display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16,
  }}>
    <div className="mono" style={{ color: "var(--ink-3)", fontSize: 11 }}>
      {autoSavedAt && (<>Guardat localment · {autoSavedAt}</>)}
    </div>
    <div style={{ display: "flex", gap: 12 }}>
      {step > 1 && (
        <button type="button" onClick={onPrev} style={{
          background: "transparent", color: "var(--ink)", padding: "14px 24px",
          border: "1px solid var(--rule)", borderRadius: 999, cursor: "pointer",
          fontFamily: "inherit", fontSize: 14,
        }} className="mono">← Anterior</button>
      )}
      <button type="button" onClick={onNext} style={{
        background: last ? "var(--clay)" : "var(--ink)", color: "var(--paper)",
        padding: "14px 28px", border: "none", borderRadius: 999, cursor: canSubmit ? "pointer" : "pointer",
        fontFamily: "inherit", fontSize: 14, opacity: canSubmit === false ? 0.6 : 1,
      }} className="mono">
        {last ? "Enviar candidatura ✓" : "Següent →"}
      </button>
    </div>
  </div>
);

/* ──────────────────────────────────────────────────────────────
   APP
   ────────────────────────────────────────────────────────────── */

const STORAGE_KEY = "barri-lab-form-v1";

const App = () => {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});
  const [autoSavedAt, setAutoSavedAt] = useState(null);

  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return { idioma: "Català" };
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      const now = new Date();
      setAutoSavedAt(now.toLocaleTimeString("ca", { hour: "2-digit", minute: "2-digit" }));
    } catch (e) {}
  }, [data]);

  const set = (k, v) => {
    setData((d) => ({ ...d, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const validateStep = (s) => {
    const e = {};
    if (s === 1) {
      if (!data.nomComerc?.trim()) e.nomComerc = "Falta el nom del comerç.";
      if (!data.tipus)             e.tipus     = "Tria un sector.";
      if (!data.adreca?.trim())    e.adreca    = "Necessitem una adreça.";
    }
    if (s === 2) {
      if (!data.nomContacte?.trim()) e.nomContacte = "Falta el nom de la persona de contacte.";
      if (!data.email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) e.email = "Correu electrònic no vàlid.";
      if (!data.telefon?.trim())   e.telefon = "Necessitem un telèfon.";
    }
    if (s === 3) {
      if (!data.cicles?.length)    e.cicles   = "Tria almenys un cicle.";
      if (!data.repte?.trim())     e.repte    = "Explica'ns la necessitat (encara que sigui breu).";
      if (!data.urgencia)          e.urgencia = "Marca el nivell d'urgència.";
    }
    if (s === 4) {
      if (!data.confidencialitat || !data.diploma || !data.contactable) {
        e.acord = "Cal acceptar els 3 compromisos abans d'enviar.";
      }
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (!validateStep(step)) return;
    if (step < STEPS.length) {
      setStep(step + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setSubmitted(true);
      try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const prev = () => {
    setStep(Math.max(1, step - 1));
    setErrors({});
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const reset = () => {
    setData({ idioma: "Català" });
    setStep(1);
    setSubmitted(false);
    setErrors({});
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
  };

  if (submitted) {
    return (
      <div>
        <TopBar step={STEPS.length} />
        <main style={{ maxWidth: 1080, margin: "0 auto", padding: "80px 36px 120px" }}>
          <Success data={data} reset={reset} />
        </main>
      </div>
    );
  }

  return (
    <div>
      <TopBar step={step} />
      <main style={{ maxWidth: 1080, margin: "0 auto", padding: "72px 36px 96px" }}>
        <StepHead step={step} />
        {step === 1 && <Step1 data={data} set={set} errors={errors} />}
        {step === 2 && <Step2 data={data} set={set} errors={errors} />}
        {step === 3 && <Step3 data={data} set={set} errors={errors} />}
        {step === 4 && <Step4 data={data} set={set} errors={errors} goTo={setStep} />}
        <FootNav
          step={step}
          onPrev={prev}
          onNext={next}
          last={step === STEPS.length}
          autoSavedAt={autoSavedAt}
        />
      </main>
    </div>
  );
};

ReactDOM.createRoot(document.getElementById("app")).render(<App />);
