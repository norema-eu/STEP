/* Rendering pagina progetto STEP — legge pubblico.json (copia per i partner generata da build.py) dalla stessa cartella */
(function () {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const eur = (n) => n == null ? "—" : "€ " + Number(n).toLocaleString("it-IT", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const eur0 = (n) => n == null ? "—" : "€ " + Number(n).toLocaleString("it-IT", { maximumFractionDigits: 0 });
  const MESI = ["gen", "feb", "mar", "apr", "mag", "giu", "lug", "ago", "set", "ott", "nov", "dic"];
  const d = (iso) => { if (!iso) return "da definire"; const x = new Date(iso + "T00:00:00"); return `${String(x.getDate()).padStart(2, "0")} ${MESI[x.getMonth()]} ${x.getFullYear()}`; };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = (iso) => Math.round((new Date(iso + "T00:00:00") - today) / 864e5);
  const STATI = { completato: ["ok", "Completato"], in_corso: ["prog", "In corso"], da_avviare: ["todo", "Da avviare"], in_ritardo: ["risk", "In ritardo"], attenzione: ["warn", "Attenzione"] };
  const badge = (s) => { const [c, l] = STATI[s] || ["todo", s || "—"]; return `<span class="b ${c}">${esc(l)}</span>`; };

  async function load() {
    const inline = document.getElementById("project-data");
    if (inline) return JSON.parse(inline.textContent);
    const r = await fetch("pubblico.json?v=" + Date.now(), { cache: "no-store", credentials: "same-origin" });
    if (!r.ok) throw new Error("dati non disponibili, HTTP " + r.status);
    return r.json();
  }

  // Pagina HTML vecchia rimasta in cache del browser (manca il riquadro CUP introdotto il 28/10/2026):
  // ricarica una sola volta con un parametro che obbliga a scaricare la versione aggiornata.
  if ((!document.getElementById("cup") || !document.getElementById("partenariato-s")) && !/[?&]r=/.test(location.search) && location.protocol !== "file:") {
    location.replace(location.pathname + "?r=" + Date.now() + location.hash);
    return;
  }

  function render(D) {
    const P = D.progetto;
    document.title = `${P.acronimo} · STEP Lazio · NOREMA`;
    if (P.tema) document.documentElement.dataset.tema = P.tema;
    $("#updated").textContent = "Aggiornato il " + new Date(D.aggiornato).toLocaleString("it-IT", { dateStyle: "long", timeStyle: "short" });
    $("#acr").textContent = P.acronimo;
    $("#title").textContent = P.titolo || "";
    $("#chips").innerHTML = [
      `<span class="chip status">${esc(P.stato)}</span>`,
      `<span class="chip">Domanda <b>${esc(P.protocollo)}</b></span>`,
      P.concessione ? `<span class="chip">Concessione <b>${esc(P.concessione)}</b></span>` : "",
      `<span class="chip">Capofila <b>${esc(P.capofila)}</b></span>`,
      P.punteggio ? `<span class="chip">Punteggio <b>${esc(P.punteggio)}</b></span>` : ""
    ].join("");
    // Comunicazione FESR: titolo divulgativo, dicitura di cofinanziamento, riferimento all'Avviso, partner e CUP
    const COM = P.comunicazione || {};
    if ($("#slogan")) $("#slogan").textContent = COM.slogan || "";
    if ($("#cofin")) $("#cofin").textContent = [COM.dicitura_cofinanziamento, COM.dicitura_avviso].filter(Boolean).join(" · ");
    if ($("#fund")) $("#fund").innerHTML = `<div class="wrap"><img src="../assets/fascia-loghi-istituzionali.svg" alt="Coesione Italia 21-27 Lazio · Cofinanziato dall'Unione europea · Repubblica Italiana · Regione Lazio">
      <p><b>${esc(COM.nome || P.acronimo)}</b>${COM.slogan ? " – " + esc(COM.slogan) : ""}</p>
      ${COM.partner ? `<p>Partner: ${COM.partner.map(esc).join(" · ")}</p>` : ""}
      <p class="f-cup">CUP ${esc(P.cup || "—")}</p>
      ${COM.dicitura_avviso ? `<p>${esc(COM.dicitura_avviso)}</p>` : ""}
      ${COM.dicitura_cofinanziamento ? `<p>${esc(COM.dicitura_cofinanziamento)}</p>` : ""}</div>`;
    if ($("#cup")) $("#cup").textContent = P.cup || "—";
    if ($("#cup-copy")) $("#cup-copy").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(P.cup); $("#cup-copy").textContent = "Copiato"; setTimeout(() => ($("#cup-copy").textContent = "Copia"), 1500); } catch (e) {}
    });

    // KPI
    const next = (D.scadenze || []).filter((s) => s.data && days(s.data) >= 0 && s.stato !== "completato").sort((a, b) => a.data.localeCompare(b.data))[0];
    const crit = (D.criticita || []).filter((c) => c.stato !== "risolta").length;
    $("#kpis").innerHTML = `
      <div class="kpi"><div class="l">Costo ammesso</div><div class="v">${eur0(D.budget.costo_ammesso)}</div><div class="n">intero progetto</div></div>
      <div class="kpi"><div class="l">Contributo concesso</div><div class="v">${eur0(D.budget.contributo_concesso)}</div><div class="n">${D.budget.costo_ammesso ? Math.round(D.budget.contributo_concesso / D.budget.costo_ammesso * 100) + "% del costo" : ""}</div></div>
      <div class="kpi ${next && days(next.data) <= 7 ? "alert" : ""}"><div class="l">Prossima scadenza</div><div class="v">${next ? (days(next.data) === 0 ? "oggi" : days(next.data) + " gg") : "—"}</div><div class="n">${next ? esc(next.titolo) + " · " + d(next.data) : "nessuna in calendario"}</div></div>
      <div class="kpi ${crit ? "alert" : ""}"><div class="l">Criticità aperte</div><div class="v">${crit}</div><div class="n">${(D.partner || []).length} partner nel partenariato</div></div>`;

    // Sintesi
    $("#sintesi").innerHTML = `<p style="margin:0">${esc(P.sintesi || "")}</p>` +
      (P.periodo ? `<p class="lead" style="margin:10px 0 0">${esc(P.periodo)}</p>` : "");

    // Partner & budget
    const tot = D.budget.costo_ammesso || 1;
    $("#partner").innerHTML = (D.partner || []).map((p) => `
      <tr><td><b>${esc(p.nome)}</b><span class="role">${esc(p.ruolo)}${p.referente ? " · " + esc(p.referente) : ""}</span></td>
      <td class="num">${eur(p.costo_ammesso)}</td><td class="num">${eur(p.contributo_concesso)}</td>
      <td class="num">${p.costo_ammesso ? Math.round(p.contributo_concesso / p.costo_ammesso * 100) + "%" : "—"}</td>
      <td><div class="bar" title="${Math.round(p.costo_ammesso / tot * 100)}% del progetto"><i style="width:${(p.costo_ammesso / tot * 100).toFixed(1)}%"></i></div></td>
      <td>${esc(p.rna || "—")}</td></tr>`).join("");
    $("#partner-tot").innerHTML = `<tr><td>Totale progetto</td><td class="num">${eur(D.budget.costo_ammesso)}</td><td class="num">${eur(D.budget.contributo_concesso)}</td><td class="num">${Math.round(D.budget.contributo_concesso / tot * 100)}%</td><td></td><td></td></tr>`;

    // Ruoli dei partner
    $("#ruoli").innerHTML = (D.partner || []).map((p) => `
      <div class="card role-card">
        <div class="role-head"><b>${esc(p.nome)}</b><span class="b prog">${esc(p.tipo || "")}</span></div>
        ${p.wp ? `<div class="role-wp">${esc(p.wp)}</div>` : ""}
        <p>${esc(p.descrizione || "")}</p>
        ${p.team ? `<div class="x">${esc(p.team)}</div>` : ""}
      </div>`).join("");

    // Spesa rendicontata
    const sp = D.budget.rendicontato || [];
    $("#spesa").innerHTML = sp.length ? sp.map((r) => `<div style="margin:10px 0"><div style="display:flex;justify-content:space-between;font-size:13.5px"><span>${esc(r.partner)}</span><span>${eur0(r.importo)} / ${eur0(r.previsto)}</span></div><div class="bar"><i style="width:${Math.min(100, r.importo / r.previsto * 100).toFixed(1)}%"></i></div></div>`).join("")
      : `<div class="empty">${esc(D.budget.nota_rendicontazione || "Nessuna spesa rendicontata.")}</div>`;

    // WP gantt
    const wps = D.wp || [];
    if (wps.length && P.durata_mesi) {
      const m = P.durata_mesi;
      let monthsNow = null;
      const startIso = P.data_avvio || P.data_inizio;
      const start = startIso ? new Date(startIso + "T00:00:00") : null;
      if (start) monthsNow = (today - start) / (30.44 * 864e5);
      // data di inizio del mese di progetto n (M1 = data di inizio)
      const mStart = (n) => new Date(start.getFullYear(), start.getMonth() + n - 1, start.getDate());
      const mEnd = (n) => { const x = mStart(n + 1); x.setDate(x.getDate() - 1); return x; };
      const my = (x) => `${MESI[x.getMonth()]} ${x.getFullYear()}`;
      const head = Array.from({ length: m }, (_, i) => {
        const q = (i + 1) % 3 === 0 || i === 0;
        if (!start) return `<span>${q ? "M" + (i + 1) : ""}</span>`;
        const x = mStart(i + 1), yr = i === 0 || x.getMonth() === 0;
        return `<span class="${q ? "q" : ""}${yr ? " yr" : ""}" title="M${i + 1}: ${x.toLocaleDateString("it-IT")} – ${mEnd(i + 1).toLocaleDateString("it-IT")}"><b>M${i + 1}</b><i>${MESI[x.getMonth()]}</i><em>${yr ? x.getFullYear() : ""}</em></span>`;
      }).join("");
      const DL = ((D.deliverable_list || {}).deliverable) || [];
      $("#gantt").innerHTML = `<div class="h">Attività</div><div class="h months">${head}</div>` + wps.map((w) => {
        const left = ((w.mese_inizio - 1) / m * 100).toFixed(2), width = ((w.mese_fine - w.mese_inizio + 1) / m * 100).toFixed(2);
        const tl = monthsNow != null && monthsNow >= 0 && monthsNow <= m ? `<i class="todayline" style="left:${(monthsNow / m * 100).toFixed(2)}%"></i>` : "";
        return `<div class="lbl"><b>${esc(w.codice)}</b>${esc(w.titolo)}<small>${esc(w.responsabile || "")} · M${w.mese_inizio}–M${w.mese_fine}${start ? " (" + my(mStart(w.mese_inizio)) + " – " + my(mEnd(w.mese_fine)) + ")" : ""} · ${badge(w.stato)}</small></div>
                <div class="trk" style="--m:${m}"><span class="seg ${w.stato === "in_corso" ? "on" : ""}" style="left:${left}%;width:${width}%"></span>${tl}${DL.filter((x) => x.wp === w.codice).flatMap((x) => (x.mesi || []).filter((mm) => mm >= 1 && mm <= m).map((mm) => `<i class="dmk" style="left:${((mm - 0.5) / m * 100).toFixed(2)}%" title="${esc(x.codice)} · ${esc(x.titolo || "")} · ${esc(x.responsabile || "")} · M${mm}${start ? " (" + my(mEnd(mm)) + ")" : ""}"></i>`)).join("")}</div>`;
      }).join("");
      $("#gantt-note").textContent = start
        ? `I mesi di progetto decorrono dalla data di concessione (${start.toLocaleDateString("it-IT")}): M1 inizia quel giorno e i ${m} mesi terminano il ${mEnd(m).toLocaleDateString("it-IT")}. La linea rossa indica la data di oggi.`
        : "Mesi conteggiati dalla data di avvio, non ancora fissata (decorre dalla firma dell'Atto di Impegno).";
    } else { $("#gantt").outerHTML = `<div class="empty">Piano di lavoro in caricamento.</div>`; }
    // Deliverable e responsabili
    (() => {
      const DL = ((D.deliverable_list || {}).deliverable) || [], tb = $("#dlv"); if (!tb) return;
      if (!DL.length) { tb.closest(".card").remove(); $("#dlv-h").remove(); return; }
      const st = P.data_inizio || P.data_avvio, s0 = st ? new Date(st + "T00:00:00") : null;
      const due = (mm) => { if (!s0) return `M${mm}`; const x = new Date(s0.getFullYear(), s0.getMonth() + mm, s0.getDate()); x.setDate(x.getDate() - 1); return `M${mm} · ${x.toLocaleDateString("it-IT")}`; };
      const wpBy = Object.fromEntries((D.wp || []).map((w) => [w.codice, w]));
      const groups = [...new Set(DL.map((x) => x.wp))];
      tb.innerHTML = `<thead><tr><th>Codice</th><th>Deliverable</th><th>Tipo</th><th>Consegna</th><th>Responsabile</th></tr></thead><tbody>` +
        groups.map((g) => { const w = wpBy[g] || {};
          return `<tr class="wp"><td colspan="5"><b>${esc(g)}</b> ${esc(w.titolo || "")}<span>leader: ${esc(w.responsabile || "—")}</span></td></tr>` +
            DL.filter((x) => x.wp === g).map((x) => `<tr><td class="cd">${esc(x.codice)}</td><td>${esc(x.titolo || "—")}</td><td class="tp">${esc(x.tipo || "—")}</td><td class="dt">${(x.mesi || []).map(due).join("<br>")}</td><td><b>${esc(x.responsabile || "—")}</b>${x.responsabile_da_wp ? `<small>leader del WP (non indicato nel formulario)</small>` : ""}</td></tr>`).join(""); }).join("") + `</tbody>`;
      $("#dlv-src").textContent = "Fonte: " + ((D.deliverable_list || {}).fonte || "formulario presentato") + ". Le date di consegna decorrono dalla Data di Concessione; il rombo sul diagramma indica il mese di consegna.";
    })();

    // Personale per partner: ore per WP del formulario distribuite in modo uniforme sui mesi del WP
    const PE = D.personale;
    if (PE && (PE.partner || []).length && $("#personale-s")) {
      const m = P.durata_mesi || Math.max(...(D.wp || []).map((w) => w.mese_fine), 24);
      const wpM = Object.fromEntries((D.wp || []).map((w) => [w.codice, [w.mese_inizio, w.mese_fine]]));
      const startIso = P.data_avvio || P.data_inizio, st = startIso ? new Date(startIso + "T00:00:00") : null;
      const mLab = (n) => st ? (() => { const x = new Date(st.getFullYear(), st.getMonth() + n - 1, 1); return `${MESI[x.getMonth()]} ${String(x.getFullYear()).slice(2)}`; })() : "";
      let senzaWp = false;
      const profilo = (x) => { // ore per mese, con la ripartizione per WP (w[codice] = array dei mesi)
        const v = new Array(m).fill(0), w = {}, add = (k, i, h) => { if (!h) return; v[i] += h; (w[k] = w[k] || new Array(m).fill(0))[i] += h; };
        if (x.mensile && Object.keys(x.mensile).length) { Object.entries(x.mensile).forEach(([k, arr]) => arr.slice(0, m).forEach((h, i) => add(k, i, +h || 0))); return { v, w }; }
        const opw = Object.entries(x.ore_per_wp || {}).filter(([k, h]) => h && wpM[k]);
        const res = (x.wp_residuo || []).filter((k) => wpM[k]);
        if (res.length && x.ore_totali) { const ms = [...new Set(res.flatMap((k) => { const [a, b] = wpM[k]; return Array.from({ length: b - a + 1 }, (_, i) => a + i); }))]; ms.forEach((i) => add(res.join("+"), i - 1, x.ore_totali / ms.length)); return { v, w }; }
        if (opw.length) opw.forEach(([k, h]) => { const [a, b] = wpM[k]; for (let i = a; i <= b; i++) add(k, i - 1, h / (b - a + 1)); });
        else if (x.ore_totali) { senzaWp = true; for (let i = 0; i < m; i++) add("n.d.", i, x.ore_totali / m); }
        return { v, w };
      };
      const mensileDaFile = PE.partner.some((pa) => (pa.persone || []).some((x) => x.mensile));
      const parts = PE.partner.map((pa) => {
        const pp = (pa.persone || []).map((x) => ({ ...x, ...profilo(x) }));
        const v = Array.from({ length: m }, (_, i) => pp.reduce((s, x) => s + x.v[i], 0));
        const w = {}; pp.forEach((x) => Object.entries(x.w).forEach(([k, arr]) => { w[k] = w[k] || new Array(m).fill(0); arr.forEach((h, i) => (w[k][i] += h)); }));
        return { ...pa, pp, v, w, tot: v.reduce((s, y) => s + y, 0) };
      });
      const n0 = (x) => Math.round(x).toLocaleString("it-IT");
      const short = (nm) => String(nm).replace(/Università di Roma "La Sapienza" – /, "Sapienza – ").replace(/ S\.r\.l\.s?\.?/i, "");
      const grand = parts.reduce((s, p) => s + p.tot, 0);
      $("#pers-sum").innerHTML = `<thead><tr><th>Partner</th><th class="num">Persone</th><th class="num">Ore totali</th><th class="num">Media ore/mese</th><th class="num">Mese di picco</th><th class="num">Quota ore</th></tr></thead><tbody>` +
        parts.map((p) => { const pk = p.v.indexOf(Math.max(...p.v)); return `<tr><td>${esc(short(p.nome))}</td><td class="num">${p.pp.filter((x) => !x.wp_residuo).length}</td><td class="num">${n0(p.tot)}</td><td class="num">${n0(p.tot / m)}</td><td class="num">M${pk + 1}${st ? " · " + mLab(pk + 1) : ""} (${n0(p.v[pk])} h)</td><td class="num">${grand ? Math.round(p.tot / grand * 100) : 0}%</td></tr>`; }).join("") +
        `</tbody><tfoot><tr><td>Totale progetto</td><td class="num">${parts.reduce((s, p) => s + p.pp.filter((x) => !x.wp_residuo).length, 0)}</td><td class="num">${n0(grand)}</td><td class="num">${n0(grand / m)}</td><td></td><td></td></tr></tfoot>`;
      let fsel = "tutti";
      $("#pers-f").innerHTML = `<button data-v="tutti">Tutti i partner</button>` + parts.map((p, i) => `<button data-v="${i}">${esc(short(p.nome))}</button>`).join("");
      const drawHeat = () => {
        document.querySelectorAll("#pers-f button").forEach((b) => b.classList.toggle("on", b.dataset.v === String(fsel)));
        const shown = fsel === "tutti" ? parts : [parts[+fsel]];
        const max = Math.max(1, ...shown.flatMap((p) => p.pp.flatMap((x) => x.v)));
        const tipAttr = (tit, w, i) => `data-tip="${esc(JSON.stringify({ t: tit, w: Object.keys(w).sort().map((k) => [k, w[k][i]]).filter(([, h]) => h >= 0.5) }))}"`;
        const cell = (h, tip, w, i) => { if (h < 0.5) return `<td class="z"></td>`; const t = Math.min(1, h / max), pct = Math.round(12 + t * 78);
          return `<td ${tipAttr(tip, w, i)} style="background:color-mix(in srgb, var(--teal-2) ${pct}%, #fff);color:${pct > 55 ? "#fff" : "var(--text)"}">${n0(h)}</td>`; };
        const head = `<thead><tr><th class="who">Persona</th>${Array.from({ length: m }, (_, i) => `<th title="${mLab(i + 1)}">M${i + 1}${st ? `<small>${mLab(i + 1)}</small>` : ""}</th>`).join("")}<th class="tot">Totale</th></tr></thead>`;
        $("#pers-heat").innerHTML = head + `<tbody>` + shown.map((p) =>
          `<tr class="ph"><th class="who">${esc(short(p.nome))}<small>carico mensile del partner</small></th>${p.v.map((h, i) => `<td class="ptot" ${h >= 0.5 ? tipAttr(`${short(p.nome)} · M${i + 1}${st ? " " + mLab(i + 1) : ""}`, p.w, i) : ""}>${h >= 0.5 ? n0(h) : ""}</td>`).join("")}<td class="tot">${n0(p.tot)}</td></tr>` +
          p.pp.map((x) => `<tr><th class="who">${esc(x.nome)}<small>${esc([x.ruolo, x.inquadramento].filter(Boolean).join(" · "))}</small></th>${x.v.map((h, i) => cell(h, `${x.nome} · M${i + 1}${st ? " " + mLab(i + 1) : ""}`, x.w, i)).join("")}<td class="tot">${n0(x.v.reduce((s, y) => s + y, 0))}</td></tr>`).join("")).join("") + `</tbody>`;
        $("#pers-leg").innerHTML = `<span>Ore al mese:</span><i style="background:color-mix(in srgb, var(--teal-2) 12%, #fff)"></i>poche<i style="background:color-mix(in srgb, var(--teal-2) 50%, #fff)"></i><i style="background:color-mix(in srgb, var(--teal-2) 90%, #fff)"></i>${n0(max)} h<span style="margin-left:12px">La riga del partner somma le ore del suo personale. Passa il mouse su una cella per vedere la ripartizione tra i work package.</span>`;
      };
      // tooltip: ripartizione delle ore del mese tra i WP
      const WPC = ["#1f6f8b", "#e07a2f", "#3a9d5d", "#8a5cc2", "#c94f6d", "#7a7a7a"];
      const wpCol = (k) => { const n = parseInt(String(k).replace(/\D/g, ""), 10); return WPC[(isNaN(n) ? 6 : n) - 1] || WPC[5]; };
      const wpNome = Object.fromEntries((D.wp || []).map((w) => [w.codice, w.titolo || w.nome || ""]));
      let tipEl = document.getElementById("heat-tip");
      if (!tipEl) { tipEl = document.createElement("div"); tipEl.id = "heat-tip"; tipEl.className = "heat-tip"; document.body.appendChild(tipEl); }
      const heatEl = $("#pers-heat");
      heatEl.addEventListener("mouseover", (e) => {
        const td = e.target.closest("td[data-tip]"); if (!td) return;
        let o; try { o = JSON.parse(td.dataset.tip); } catch { return; }
        const tot = o.w.reduce((s, [, h]) => s + h, 0);
        tipEl.innerHTML = `<b>${esc(o.t)}</b><div class="tt-tot">${n0(tot)} h nel mese</div>` + (o.w.length ? `<div class="tt-bar">${o.w.map(([k, h]) => `<i style="width:${h / tot * 100}%;background:${wpCol(k)}"></i>`).join("")}</div>` +
          o.w.map(([k, h]) => `<div class="tt-row"><i style="background:${wpCol(k)}"></i><span>${esc(k)}${wpNome[k] ? ` <small>${esc(wpNome[k])}</small>` : ""}</span><b>${n0(h)} h</b></div>`).join("") : "");
        tipEl.style.display = "block";
      });
      heatEl.addEventListener("mousemove", (e) => {
        if (tipEl.style.display !== "block") return;
        const r = tipEl.getBoundingClientRect(), x = e.clientX + 14 + r.width > innerWidth ? e.clientX - r.width - 14 : e.clientX + 14, y = e.clientY + 14 + r.height > innerHeight ? e.clientY - r.height - 14 : e.clientY + 14;
        tipEl.style.left = x + "px"; tipEl.style.top = y + "px";
      });
      heatEl.addEventListener("mouseout", (e) => { if (!e.relatedTarget || !e.relatedTarget.closest || !e.relatedTarget.closest("td[data-tip]")) tipEl.style.display = "none"; });
      document.querySelectorAll("#pers-f button").forEach((b) => b.addEventListener("click", () => { fsel = b.dataset.v === "tutti" ? "tutti" : +b.dataset.v; drawHeat(); }));
      drawHeat();
      $("#pers-note").textContent = mensileDaFile ? `Ore previste per ciascuna persona e per ogni mese di progetto, con la ripartizione tra i work package (passa il mouse sulle celle). Le ore totali di ciascun partner sono coerenti con il costo del personale del piano dei costi approvato (costi standard orari, B.1.1); la ripartizione mensile è un piano indicativo e le ore effettive risultano dai timesheet.` : `Personale indicato nel formulario per ciascun partner e carico mensile stimato: le ore previste per ogni work package sono distribuite in modo uniforme sui mesi del WP${senzaWp ? " (dove il formulario non ripartisce le ore per WP, sull'intera durata)" : ""}. Le ore totali di ciascun partner coincidono con le ore valorizzate nel piano dei costi approvato (costi standard orari, B.1.1); la ripartizione mensile è indicativa e le ore effettive risultano dai timesheet.`;
      $("#pers-src").textContent = "Fonte: " + (PE.fonte || "formulario presentato");
    } else if ($("#personale-s")) {
      $("#pers-sum").closest(".card").outerHTML = `<div class="empty">Dati del personale in caricamento.</div>`;
      document.querySelectorAll("#personale-s .card, #personale-s .filters").forEach((e) => e.remove());
    }

    // Ipotesi di flusso di cassa (costo standard ammesso; regole di erogazione art. 9 dell'Avviso)
    (() => {
      const card = $("#cf-card"); if (!card) return;
      const startIso = P.data_inizio || P.data_avvio, PA = (D.partner || []).filter((x) => x.costo_ammesso && x.contributo_concesso);
      if (!startIso || !PA.length) { card.remove(); return; }
      const t0 = new Date(startIso + "T00:00:00"), Dm = P.durata_mesi || 24;
      const addM = (dt, n) => new Date(dt.getFullYear(), dt.getMonth() + n, Math.min(dt.getDate(), 28));
      const addD = (dt, n) => new Date(dt.getTime() + n * 864e5);
      const mKey = (dt) => dt.getFullYear() * 12 + dt.getMonth();
      const ym = (dt) => `${MESI[dt.getMonth()]} ${String(dt.getFullYear()).slice(2)}`;
      const e0 = (v) => "€ " + Math.round(v).toLocaleString("it-IT");
      const wpM = Object.fromEntries((D.wp || []).map((w) => [w.codice, [w.mese_inizio, w.mese_fine]]));
      const key = (n) => String(n || "").toLowerCase().replace(/[^a-z]/g, "").slice(0, 12);
      const persBy = Object.fromEntries(((D.personale || {}).partner || []).map((pa) => [key(pa.nome), pa.persone || []]));
      const profilo = (pa) => { // quota mensile del costo, dalle ore del personale per WP
        const v = new Array(Dm).fill(0);
        (persBy[key(pa.nome)] || []).forEach((x) => {
          if (x.mensile && Object.keys(x.mensile).length) { Object.values(x.mensile).forEach((arr) => arr.slice(0, Dm).forEach((h, i) => (v[i] += +h || 0))); return; }
          const res = (x.wp_residuo || []).filter((k) => wpM[k]);
          if (res.length && x.ore_totali) { const ms = [...new Set(res.flatMap((k) => { const [a, b] = wpM[k]; return Array.from({ length: b - a + 1 }, (_, i) => a + i); }))]; ms.forEach((i) => i <= Dm && (v[i - 1] += x.ore_totali / ms.length)); return; }
          const opw = Object.entries(x.ore_per_wp || {}).filter(([k, h]) => h && wpM[k]);
          if (opw.length) opw.forEach(([k, h]) => { const [a, b] = wpM[k]; for (let i = a; i <= Math.min(b, Dm); i++) v[i - 1] += h / (b - a + 1); });
          else if (x.ore_totali) for (let i = 0; i < Dm; i++) v[i] += x.ore_totali / Dm;
        });
        const tot = v.reduce((a, b) => a + b, 0);
        return tot ? v.map((h) => h / tot * pa.costo_ammesso) : v.map(() => pa.costo_ammesso / Dm);
      };
      const erog = (pa, prof, lag) => {
        const K = pa.costo_ammesso, C = pa.contributo_concesso, r = C / K, ev = []; let e = 0;
        const push = (tipo, rich, imp) => { imp = Math.max(0, imp); e += imp; ev.push({ tipo, inc: addD(rich, lag), imp }); };
        push("anticipo 40%", addD(t0, 90), 0.4 * C);
        let prev = 0; [8, 16].forEach((m, i) => { const c = prof.slice(prev, m).reduce((a, b) => a + b, 0); push(`SAL ${i + 1}`, addM(t0, m), Math.min(c * r, 0.8 * C - e)); prev = m; });
        push("saldo", addM(t0, Dm), C - e);
        return ev;
      };
      const st = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (_) { return null; } };
      const li = $("#cf-li"), cf = $("#cf-cf");
      li.value = st("cf_li") || 60; cf.value = st("cf_cf") || 15;
      const short = (nm) => String(nm).replace(/Università di Roma "La Sapienza" – /, "Sapienza – ").replace(/ S\.r\.l\.s?\.?/i, "");
      let sel = "tutti";
      $("#cf-f").innerHTML = `<button data-v="tutti">Tutto il progetto</button>` + PA.map((x, i) => `<button data-v="${i}">${esc(short(x.nome))}</button>`).join("");
      const draw = () => {
        document.querySelectorAll("#cf-f button").forEach((b) => b.classList.toggle("on", b.dataset.v === String(sel)));
        const lag = (+li.value || 0) + (+cf.value || 0);
        const shown = sel === "tutti" ? PA : [PA[+sel]];
        const months = new Map(), get = (dt) => { const k = mKey(dt); if (!months.has(k)) months.set(k, { out: 0, inn: 0, ev: [] }); return months.get(k); };
        shown.forEach((pa) => { const prof = profilo(pa); prof.forEach((v, i) => (get(addM(t0, i)).out += v));
          erog(pa, prof, lag).forEach((x) => { const m = get(x.inc); m.inn += x.imp; m.ev.push(`${sel === "tutti" ? short(pa.nome) + ": " : ""}${x.tipo} ${e0(x.imp)}`); }); });
        const ks = [...months.keys()], k0 = Math.min(...ks), k1 = Math.max(...ks), rows = []; let cum = 0;
        for (let k = k0; k <= k1; k++) { const m = months.get(k) || { out: 0, inn: 0, ev: [] }; cum += m.inn - m.out; rows.push({ dt: new Date(Math.floor(k / 12), k % 12, 1), ...m, cum }); }
        const minR = rows.reduce((a, b) => (b.cum < a.cum ? b : a), rows[0]);
        const K = shown.reduce((a, x) => a + x.costo_ammesso, 0), C = shown.reduce((a, x) => a + x.contributo_concesso, 0);
        $("#cf-lead").innerHTML = `Uscite: costo ammesso (costi standard) distribuito sui mesi in base alle ore del personale per work package. Entrate: anticipo del 40% (richiesto entro 90 giorni dalla concessione), SAL a 8 e 16 mesi (anticipo + SAL entro l'80% del contributo) e saldo a fine progetto, incassati ${lag} giorni dopo la richiesta (art. 9 dell'Avviso). <b>Massima esposizione: ${e0(-Math.min(0, minR.cum))}</b> (${ym(minR.dt)}); a fine progetto resta il cofinanziamento di ${e0(K - C)}. Stima indicativa: i costi reali possono differire dai costi standard.`;
        const W = 1100, H = 320, pL = 64, pR = 14, pT = 12, pB = 34;
        const mx = Math.max(...rows.map((r) => Math.max(r.inn, r.cum, 0)), 1), mn = Math.min(...rows.map((r) => Math.min(-r.out, r.cum, 0)), -1);
        const y = (v) => pT + (mx - v) / (mx - mn) * (H - pT - pB), bw = (W - pL - pR) / rows.length, x = (i) => pL + i * bw;
        const stp = (() => { const raw = (mx - mn) / 5, p10 = Math.pow(10, Math.floor(Math.log10(raw))); return [1, 2, 2.5, 5, 10].map((f) => f * p10).find((s) => s >= raw); })();
        let g = ""; for (let v = Math.ceil(mn / stp) * stp; v <= mx; v += stp) g += `<line x1="${pL}" x2="${W - pR}" y1="${y(v)}" y2="${y(v)}"/><text x="${pL - 8}" y="${y(v) + 4}" text-anchor="end">${Math.round(v / 1000).toLocaleString("it-IT")}k</text>`;
        const bars = rows.map((r, i) => { const w = Math.max(2, bw - 3), bx = x(i) + 1.5;
          return (r.inn ? `<rect x="${bx}" y="${y(r.inn)}" width="${w}" height="${Math.max(1, y(0) - y(r.inn))}" rx="3" fill="var(--cf-in)"/>` : "") + (r.out ? `<rect x="${bx}" y="${y(0) + 1}" width="${w}" height="${Math.max(1, y(-r.out) - y(0) - 1)}" rx="3" fill="var(--cf-out)"/>` : ""); }).join("");
        const line = rows.map((r, i) => `${i ? "L" : "M"}${(x(i) + bw / 2).toFixed(1)},${y(r.cum).toFixed(1)}`).join(" ");
        const xl = rows.map((r, i) => (r.dt.getMonth() % 3 === 0 ? `<text x="${x(i) + bw / 2}" y="${H - 10}" text-anchor="middle">${ym(r.dt)}</text>` : "")).join("");
        const hits = rows.map((r, i) => `<rect class="hit" data-i="${i}" x="${x(i)}" y="${pT}" width="${bw}" height="${H - pT - pB}" fill="transparent"/>`).join("");
        $("#cf-chart").innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><g class="grid">${g}</g><line class="zero" x1="${pL}" x2="${W - pR}" y1="${y(0)}" y2="${y(0)}"/>${bars}<path d="${line}" fill="none" stroke="var(--cf-cum)" stroke-width="2"/><circle cx="${x(rows.indexOf(minR)) + bw / 2}" cy="${y(minR.cum)}" r="5" fill="var(--cf-cum)" stroke="#fff" stroke-width="2"/><g>${xl}</g>${hits}</svg><div class="cf-tip" hidden></div>`;
        $("#cf-leg").innerHTML = `<span><i style="background:var(--cf-in)"></i>Entrate (contributo incassato)</span><span><i style="background:var(--cf-out)"></i>Uscite (costo ammesso)</span><span><i class="ln" style="background:var(--cf-cum)"></i>Saldo di cassa cumulato</span>`;
        const tip = $("#cf-chart .cf-tip");
        document.querySelectorAll("#cf-chart .hit").forEach((h) => {
          h.addEventListener("mousemove", (ev) => { const r = rows[+h.dataset.i], bx = $("#cf-chart").getBoundingClientRect(); tip.hidden = false;
            tip.style.left = Math.min(ev.clientX - bx.left + 12, bx.width - 220) + "px"; tip.style.top = ev.clientY - bx.top + 12 + "px";
            tip.innerHTML = `<b>${ym(r.dt)}</b><div><span>Entrate</span><span>${e0(r.inn)}</span></div><div><span>Uscite</span><span>${e0(r.out)}</span></div><div><span>Cumulato</span><span>${e0(r.cum)}</span></div>${r.ev.length ? `<div class="evs">${r.ev.map(esc).join("<br>")}</div>` : ""}`; });
          h.addEventListener("mouseleave", () => (tip.hidden = true)); });
        const o = rows.reduce((a, r) => a + r.out, 0), n = rows.reduce((a, r) => a + r.inn, 0);
        $("#cf-table").innerHTML = `<thead><tr><th>Mese</th><th class="num">Uscite</th><th class="num">Entrate</th><th class="num">Cumulato</th><th>Erogazioni</th></tr></thead><tbody>` +
          rows.map((r) => `<tr><td>${ym(r.dt)}</td><td class="num">${e0(r.out)}</td><td class="num">${r.inn ? e0(r.inn) : "—"}</td><td class="num">${e0(r.cum)}</td><td>${r.ev.map(esc).join("; ")}</td></tr>`).join("") +
          `</tbody><tfoot><tr><td>Totale</td><td class="num">${e0(o)}</td><td class="num">${e0(n)}</td><td class="num">${e0(n - o)}</td><td></td></tr></tfoot>`;
      };
      document.querySelectorAll("#cf-f button").forEach((b) => b.addEventListener("click", () => { sel = b.dataset.v === "tutti" ? "tutti" : +b.dataset.v; draw(); }));
      [li, cf].forEach((el) => el.addEventListener("input", () => { st("cf_li", li.value); st("cf_cf", cf.value); draw(); }));
      draw();
    })();

    // Documenti dell'Avviso (comuni ai tre progetti, cartella AVVISO)
    fetch("../AVVISO/documenti.json", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((A) => {
      const box = $("#avviso-docs"); if (!box) return;
      if (!A || !(A.documenti || []).length) { $("#avviso-card").remove(); return; }
      const ext = (f) => f.split(".").pop().toUpperCase(), size = (kb) => (kb >= 1024 ? (kb / 1024).toFixed(1).replace(".", ",") + " MB" : kb + " KB");
      box.innerHTML = [...new Set(A.documenti.map((d) => d.gruppo))].map((g) => `<div class="avv-g"><h4>${esc(g)}</h4><ul>` +
        A.documenti.filter((d) => d.gruppo === g).map((d) => `<li><a href="../AVVISO/${encodeURIComponent(d.file)}" ${/\.pdf$/i.test(d.file) ? 'target="_blank" rel="noopener"' : "download"}>${esc(d.nome)}</a><small>${ext(d.file)} · ${size(d.kb)}${d.nota ? " · " + esc(d.nota) : ""}</small></li>`).join("") + `</ul></div>`).join("");
    }).catch(() => $("#avviso-card")?.remove());

    // Scadenze
    // dalla più recente alla più vecchia; le scadenze ancora senza data (da definire) in cima
    const sc = (D.scadenze || []).slice().sort((a, b) => (b.data || "9999").localeCompare(a.data || "9999"));
    $("#scadenze").innerHTML = sc.length ? sc.map((s) => {
      const past = s.data && days(s.data) < 0;
      const dd = s.data ? (past ? "" : days(s.data) === 0 ? "oggi" : "tra " + days(s.data) + " gg") : "";
      return `<li class="${past && s.stato === "completato" ? "past" : ""}"><div class="d">${d(s.data)}<small>${dd}</small></div>
        <div><div class="t">${esc(s.titolo)}</div><div class="x">${esc(s.descrizione || "")}${s.chi ? " — <i>" + esc(s.chi) + "</i>" : ""}</div></div>${badge(s.stato)}</li>`;
    }).join("") : `<li class="empty">Nessuna scadenza.</li>`;

    // Criticità
    const cr = D.criticita || [];
    $("#criticita").innerHTML = cr.length ? cr.map((c) => `<li><div class="d">${d(c.data)}</div><div><div class="t">${esc(c.titolo)} ${c.stato === "risolta" ? '<span class="b ok">Risolta</span>' : `<span class="b ${c.livello === "alta" ? "risk" : "warn"}">${c.livello === "alta" ? "Priorità alta" : "Da monitorare"}</span>`}</div><div class="x">${esc(c.descrizione)}</div></div></li>`).join("") : `<li class="empty">Nessuna criticità aperta.</li>`;

    // Comunicazioni
    const fe = (D.comunicazioni || []).slice().sort((a, b) => b.data.localeCompare(a.data));
    $("#feed").innerHTML = fe.length ? fe.map((f) => `<li><div class="d">${d(f.data)}</div><div><div class="t">${esc(f.titolo)}</div><div class="x">${esc(f.sintesi)}</div></div></li>`).join("") : `<li class="empty">Nessuna comunicazione registrata.</li>`;

    // Riunioni
    const ri = (D.riunioni || []).slice().sort((a, b) => b.data.localeCompare(a.data));
    $("#riunioni").innerHTML = ri.length ? ri.map((r) => `<li><div class="d">${d(r.data)}</div><div><div class="t">${esc(r.titolo)}</div><div class="x">${esc(r.esito || "")}</div></div></li>`).join("") : `<li class="empty">Nessuna riunione registrata.</li>`;

    // Documenti
    const ico = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke-width="1.5"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>`;
    const docs = D.documenti || [];
    const url = (f) => "documenti/" + f.split("/").map(encodeURIComponent).join("/");
    const ext = (f) => (f.split(".").pop() || "").toUpperCase();
    const cats = [];
    docs.forEach((x) => { const c = x.categoria || "Altro"; if (!cats.includes(c)) cats.push(c); });
    $("#documenti").innerHTML = docs.length ? cats.map((c) => `<div class="doc-cat">${esc(c)}</div>` + docs.map((x, i) => [x, i]).filter(([x]) => (x.categoria || "Altro") === c).map(([x, i]) => `
      <div class="doc ${x.file ? "has-file" : "no-file"}" data-i="${i}" ${x.file ? 'tabindex="0" role="button"' : ""}>${ico}
        <div style="flex:1;min-width:0"><div class="doc-name">${esc(x.nome)} ${x.stato !== "completato" ? badge(x.stato) : ""}</div>
        <div class="x">${x.data ? d(x.data) : ""}${x.data && x.nota ? " · " : ""}${x.nota ? esc(x.nota) : ""}${!x.file ? (x.data || x.nota ? " · " : "") + "non ancora disponibile" : ""}</div></div>
        ${x.file ? `<a class="b ok dl" href="${url(x.file)}" download title="Scarica ${esc(x.nome)}">${esc(ext(x.file))} ↓</a>` : ""}
      </div>`).join("")).join("") : `<div class="empty">Nessun documento.</div>`;

    const body = $("#viewer-body"), vt = $("#viewer-title"), vdl = $("#viewer-dl");
    let token = 0;
    const msg = (t) => { body.innerHTML = `<div class="empty">${esc(t)}</div>`; };
    async function renderPdf(src, my) {
      if (!window.pdfjsLib) throw new Error("visualizzatore non caricato");
      pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      // il file si scarica nella pagina (che ha già le credenziali della cartella protetta) e si passa a pdf.js
      const r = await fetch(src, { cache: "no-store", credentials: "same-origin" });
      if (!r.ok) throw new Error("file non raggiungibile (" + r.status + ")");
      const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(await r.arrayBuffer()) }).promise;
      if (my !== token) return;
      body.innerHTML = "";
      const width = body.clientWidth - 24, dpr = Math.min(window.devicePixelRatio || 1, 2);
      for (let n = 1; n <= pdf.numPages; n++) {
        if (my !== token) return;
        const page = await pdf.getPage(n);
        const vp0 = page.getViewport({ scale: 1 }), scale = width / vp0.width, vp = page.getViewport({ scale: scale * dpr });
        const c = document.createElement("canvas");
        c.width = vp.width; c.height = vp.height; c.style.width = width + "px"; c.style.height = (vp.height / dpr) + "px";
        c.className = "pdf-page"; body.appendChild(c);
        await page.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
      }
    }
    async function renderHtml(src, my) {
      const r = await fetch(src, { cache: "no-store", credentials: "same-origin" });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const doc = new DOMParser().parseFromString(await r.text(), "text/html");
      if (my !== token) return;
      body.innerHTML = "";
      const host = document.createElement("div"); body.appendChild(host);
      const root = host.attachShadow({ mode: "open" });
      root.innerHTML = [...doc.querySelectorAll("style")].map((s) => s.outerHTML).join("") + doc.body.innerHTML;
    }
    const show = async (i) => {
      const x = docs[i]; if (!x || !x.file) return;
      const my = ++token;
      document.querySelectorAll(".doc.sel").forEach((e) => e.classList.remove("sel"));
      const el = document.querySelector(`.doc[data-i="${i}"]`); if (el) el.classList.add("sel");
      vt.textContent = x.nome;
      vdl.hidden = false; vdl.href = url(x.file); vdl.textContent = "Scarica " + ext(x.file);
      if (window.innerWidth < 860) document.querySelector(".docs-viewer").scrollIntoView({ behavior: "smooth", block: "start" });
      const pv = x.anteprima || (x.file.toLowerCase().endsWith(".pdf") ? x.file : null);
      if (!pv) return msg("Anteprima non disponibile per questo formato: scarica il file.");
      msg("Caricamento anteprima…");
      try { pv.toLowerCase().endsWith(".pdf") ? await renderPdf(url(pv), my) : await renderHtml(url(pv), my); }
      catch (e) { if (my === token) msg("Anteprima non disponibile (" + e.message + "). Usa il pulsante per scaricare il file."); }
    };
    document.querySelectorAll(".doc.has-file").forEach((el) => {
      el.addEventListener("click", (e) => { if (e.target.closest("a.dl")) return; show(+el.dataset.i); });
      el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(+el.dataset.i); } });
    });
    const first = docs.findIndex((x) => x.file);

    // Partenariato: anagrafica e referenti
    if ($("#partenariato-s")) try {
    const mail = (e) => e ? `<a href="mailto:${esc(e)}">${esc(e)}</a>` : "";
    const tel = (t) => t ? `<a href="tel:${esc(t.replace(/\s/g, ""))}">${esc(t)}</a>` : "";
    const row = (l, v) => v ? `<div class="pt-r"><dt>${esc(l)}</dt><dd>${v}</dd></div>` : "";
    const piva = (a) => a.codice_fiscale && a.partita_iva && a.codice_fiscale !== a.partita_iva
      ? `C.F. ${esc(a.codice_fiscale)} · P.IVA ${esc(a.partita_iva)}` : esc(a.partita_iva || a.codice_fiscale || "");
    const parts = D.partner || [];
    $("#anagrafica").innerHTML = parts.length ? parts.map((p) => {
      const a = p.anagrafica || {}, refs = p.referenti || [];
      return `<div class="card pt-card">
        <div class="role-head"><b>${esc(a.ragione_sociale || p.nome)}</b><span class="b prog">${esc(p.tipo || "")}</span></div>
        <div class="role-wp">${esc(p.ruolo || "")}</div>
        <dl class="pt-dl">
          ${row("Sede legale", esc(a.sede_legale))}${row("Sede operativa", esc(a.sede_operativa))}
          ${row(a.codice_fiscale && a.partita_iva && a.codice_fiscale !== a.partita_iva ? "Codici fiscali" : "C.F. / P.IVA", piva(a))}
          ${row("REA", esc(a.rea))}${row("Legale rappresentante", esc(a.legale_rappresentante))}
          ${row("PEC", mail(a.pec))}${row("Email", mail(a.email_generale))}${row("Telefono", tel(a.telefono))}
          ${row("Codice RNA", esc(p.rna))}${row("CUP del partner", esc(a.cup_partner))}${row("Note", esc(a.altro))}
        </dl>
        ${refs.length ? `<div class="pt-h">Referenti</div><ul class="pt-refs">${refs.map((r) => `<li><b>${esc(r.nome)}</b><span>${esc(r.ruolo || "")}</span>${r.email || r.telefono ? `<span class="pt-c">${mail(r.email)}${r.email && r.telefono ? " · " : ""}${tel(r.telefono)}</span>` : ""}</li>`).join("")}</ul>` : ""}
      </div>`;
    }).join("") : `<div class="empty">Anagrafica in caricamento.</div>`;
    const L = D.lazio_innova;
    if (L) $("#lazio-innova").innerHTML = `<div class="role-head"><b>${esc(L.ente)}</b><span class="b prog">Soggetto gestore</span></div>
      <dl class="pt-dl">${row("Tutor di progetto", esc(L.tutor) + (L.email_tutor ? " · " + mail(L.email_tutor) : ""))}${row("PEC", mail(L.pec))}</dl>
      ${L.nota ? `<div class="x">${esc(L.nota)}</div>` : ""}`;
    else $("#lazio-innova").remove();
    const allMails = [...new Set(parts.flatMap((p) => (p.referenti || []).map((r) => r.email).filter(Boolean)))];
    if (!allMails.length) $(".pt-tools").remove();
    else $("#pt-copy").addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(allMails.join("; ")); $("#pt-copied").hidden = false; setTimeout(() => ($("#pt-copied").hidden = true), 1800); } catch (e) {}
    });
    } catch (e) { console.error("Partenariato", e); }

    $("#fonte").textContent = D.fonte || "";

    // Navigazione a schede: una sezione alla volta
    const links = [...document.querySelectorAll(".tabs a")];
    const sections = [...document.querySelectorAll("main section[id]")];
    const activate = (id, push) => {
      if (!sections.some((s) => s.id === id)) id = sections[0].id;
      sections.forEach((s) => (s.hidden = s.id !== id));
      links.forEach((a) => { const on = a.getAttribute("href") === "#" + id; a.classList.toggle("on", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
      if (push) history.replaceState(null, "", "#" + id);
      const tabs = document.querySelector(".tabs");
      if (push && tabs.getBoundingClientRect().top < 0) tabs.scrollIntoView({ block: "start" });
      if (id === "documenti-s" && !document.querySelector(".doc.sel") && first >= 0) show(first);
    };
    links.forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); activate(a.getAttribute("href").slice(1), true); }));
    window.addEventListener("hashchange", () => activate(location.hash.slice(1), false));
    activate(location.hash.slice(1), false);
  }

  const tabsOnly = () => {
    const links = [...document.querySelectorAll(".tabs a")], sections = [...document.querySelectorAll("main section[id]")];
    if (!sections.length || sections.some((x) => x.hidden)) return;
    const id = sections.some((x) => x.id === location.hash.slice(1)) ? location.hash.slice(1) : sections[0].id;
    sections.forEach((x) => (x.hidden = x.id !== id));
    links.forEach((l) => l.classList.toggle("on", l.getAttribute("href") === "#" + id));
  };
  load().then(render).catch((e) => { document.body.insertAdjacentHTML("beforeend", `<div class="wrap empty">Impossibile caricare i dati del progetto (${esc(e.message)}).</div>`); tabsOnly(); });
})();
