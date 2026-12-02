/* ------------------------------------------------------------------
   Kenya Financial Inclusion WebGIS
   Leaflet choropleth of the 47 counties, 2024 FinAccess Household Survey
   ------------------------------------------------------------------ */
(function () {
  "use strict";

  const DATA = window.FINACCESS;
  const COUNTIES = DATA.counties;
  const NATIONAL = DATA.national;

  const KENYA_BOUNDS = [[-4.9, 33.7], [5.2, 42.1]];
  const NATIONAL_INC = NATIONAL.inc2024;

  /* ---------------- colour helpers ---------------- */

  function hexToRgb(hex) {
    const h = hex.replace("#", "");
    return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16)
    ];
  }

  function mix(a, b, t) {
    const A = hexToRgb(a), B = hexToRgb(b);
    const c = A.map((v, i) => Math.round(v + (B[i] - v) * t));
    return "rgb(" + c.join(",") + ")";
  }

  // stops: [[value, "#hex"], ...] ordered by value
  function piecewise(value, stops) {
    if (value == null || isNaN(value)) return "#e7ece8";
    if (value <= stops[0][0]) return stops[0][1];
    const last = stops[stops.length - 1];
    if (value >= last[0]) return last[1];
    for (let i = 0; i < stops.length - 1; i++) {
      const [v0, c0] = stops[i];
      const [v1, c1] = stops[i + 1];
      if (value >= v0 && value <= v1) {
        return mix(c0, c1, (value - v0) / (v1 - v0));
      }
    }
    return last[1];
  }

  function cssGradient(stops) {
    const v0 = stops[0][0];
    const v1 = stops[stops.length - 1][0];
    const parts = stops.map(([v, c]) => c + " " + (((v - v0) / (v1 - v0)) * 100).toFixed(1) + "%");
    return "linear-gradient(90deg, " + parts.join(", ") + ")";
  }

  /* ---------------- metrics ---------------- */

  const METRICS = {
    f2024: {
      label: "Formal inclusion",
      sub: "2024, % of adults",
      field: "f2024",
      decimals: 1,
      suffix: "%",
      legend: "Formal financial inclusion, 2024 (%)",
      legendFoot: "Share of adults using at least one formal financial product or service.",
      ticks: [50, 60, 70, 80, 90, 94],
      tickValues: [50, 60, 70, 80, 90, 94],
      stops: [[48, "#eef7f2"], [58, "#cbe9dc"], [68, "#93d2bb"], [78, "#4fae8c"], [87, "#1f7f61"], [95, "#0a4c3a"]],
      higherIsBetter: true
    },
    f2021: {
      label: "Formal inclusion",
      sub: "2021, % of adults",
      field: "f2021",
      decimals: 1,
      suffix: "%",
      legend: "Formal financial inclusion, 2021 (%)",
      legendFoot: "Baseline year for the county comparisons published in the report.",
      tickValues: [58, 68, 78, 88, 95],
      stops: [[55, "#eef7f2"], [65, "#cbe9dc"], [75, "#93d2bb"], [83, "#4fae8c"], [89, "#1f7f61"], [96, "#0a4c3a"]],
      higherIsBetter: true
    },
    change: {
      label: "Change since 2021",
      sub: "percentage points",
      field: "change",
      decimals: 1,
      signed: true,
      suffix: " pp",
      legend: "Change in formal inclusion, 2021 → 2024 (pp)",
      legendFoot: "Green = increase, orange = decline over the three years.",
      tickValues: [-12, -6, 0, 10, 20, 26.3],
      stops: [[-12, "#a8401c"], [-6, "#dd8a5f"], [0, "#f2efe4"], [8, "#b7dfc5"], [16, "#66b58a"], [27, "#1d6a47"]],
      higherIsBetter: true
    },
    households: {
      label: "Survey coverage",
      sub: "households sampled",
      field: "households",
      decimals: 0,
      suffix: "",
      legend: "Households sampled by the survey, 2024",
      legendFoot: "Sample size per county (Appendix 4). Small samples carry wider margins of error.",
      tickValues: [450, 550, 650, 750, 860, 970],
      stops: [[440, "#eef2f8"], [560, "#cddcee"], [680, "#9dbdd9"], [780, "#6b98c0"], [880, "#3a6f9e"], [980, "#1c4c74"]],
      higherIsBetter: true
    }
  };

  let activeMetric = "f2024";
  let activeName = null;

  function fmt(value, metric) {
    const m = METRICS[metric];
    if (value == null || isNaN(value)) return "–";
    const abs = Math.abs(value).toFixed(m.decimals);
    const sign = m.signed && value > 0 ? "+" : (m.signed && value < 0 ? "−" : "");
    return sign + abs + m.suffix;
  }

  /* ---------------- map ---------------- */

  const map = L.map("map", {
    zoomControl: false,
    minZoom: 5,
    maxZoom: 12,
    maxBounds: [[-12, 27], [12, 49]],
    maxBoundsViscosity: 0.6
  });

  L.control.zoom({ position: "topleft" }).addTo(map);
  L.control.scale({ position: "bottomright", imperial: false }).addTo(map);

  const baseLayers = {
    "Carto Positron": L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
      { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>', subdomains: "abcd", maxZoom: 19 }
    ),
    "OpenStreetMap": L.tileLayer(
      "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors', maxZoom: 19 }
    ),
    "Esri World Imagery": L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
      { attribution: "Tiles &copy; Esri, Maxar, Earthstar Geographics", maxZoom: 18 }
    ),
    "Carto Dark": L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
      { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>', subdomains: "abcd", maxZoom: 19 }
    )
  };

  baseLayers["Carto Positron"].addTo(map);
  L.control.layers(baseLayers, null, { position: "topright", collapsed: true }).addTo(map);

  const byGeo = new Map(COUNTIES.map(c => [c.geo.toLowerCase(), c]));
  const statusEl = document.getElementById("map-status");
  let countyLayer = null;
  let geojsonBounds = null;

  function setStatus(html) {
    statusEl.innerHTML = html;
    statusEl.hidden = !html;
  }

  setStatus("<strong>Loading county boundaries…</strong>Fetching 47 county polygons.");

  fetch("data/counties.geojson")
    .then(r => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then(buildLayer)
    .catch(err => {
      setStatus(
        "<strong>Boundaries could not be loaded</strong>" +
        "The map needs to be served over http (for example with a local web server) " +
        "rather than opened directly from the file system. Details: " + err.message
      );
    });

  function buildLayer(geojson) {
    setStatus("");

    countyLayer = L.geoJSON(geojson, {
      style: styleFor,
      onEachFeature: (feature, layer) => {
        const rec = byGeo.get(String(feature.properties.shapeName).toLowerCase());
        feature.properties.__code = rec ? rec.code : null;

        layer.on({
          mouseover: onHoverIn,
          mouseout: onHoverOut,
          click: e => {
            if (e.originalEvent) L.DomEvent.stopPropagation(e);
            if (rec) selectCounty(rec, false);
          }
        });
      }
    }).addTo(map);

    geojsonBounds = countyLayer.getBounds();
    map.fitBounds(geojsonBounds, { padding: [26, 26] });

    // size the choropleth to the county geometry once it is known
    renderLegend();
    renderList();
  }

  function recordFor(layer) {
    const props = layer.feature.properties;
    return byGeo.get(String(props.shapeName).toLowerCase());
  }

  function styleFor(feature) {
    const rec = byGeo.get(String(feature.properties.shapeName).toLowerCase());
    const m = METRICS[activeMetric];
    return {
      fillColor: rec ? piecewise(rec[m.field], m.stops) : "#e7ece8",
      weight: 0.7,
      color: "rgba(255,255,255,.85)",
      fillOpacity: 0.9
    };
  }

  function onHoverIn(e) {
    const rec = recordFor(e.target);
    const m = METRICS[activeMetric];
    e.target.setStyle({ weight: 2, color: "#12211c" });
    e.target.bringToFront();
    if (rec) {
      e.target.bindTooltip(
        "<strong>" + rec.name + "</strong><span>" + m.label + ": " + fmt(rec[m.field], activeMetric) + "</span>",
        { className: "cnty-tip", direction: "top", sticky: true, opacity: 1 }
      ).openTooltip();
    }
  }

  function onHoverOut(e) {
    if (countyLayer) countyLayer.resetStyle(e.target);
    if (activeName) {
      const rec = COUNTIES.find(c => c.name === activeName);
      if (rec) highlightFeature(rec.code, true);
    }
    e.target.closeTooltip();
  }

  function highlightFeature(code, on) {
    if (!countyLayer) return;
    countyLayer.eachLayer(layer => {
      if (layer.feature.properties.__code === code) {
        layer.setStyle(on
          ? { weight: 2.6, color: "#12211c", fillOpacity: 0.96 }
          : { weight: 0.7, color: "rgba(255,255,255,.85)", fillOpacity: 0.9 });
        if (on) layer.bringToFront();
      }
    });
  }

  /* ---------------- legend ---------------- */

  const legendTitle = document.getElementById("legend-title");
  const legendBar = document.getElementById("legend-bar");
  const legendTicks = document.getElementById("legend-ticks");
  const legendFoot = document.getElementById("legend-foot");

  function renderLegend() {
    const m = METRICS[activeMetric];
    legendTitle.textContent = m.legend;
    legendBar.style.background = cssGradient(m.stops);
    legendTicks.innerHTML = m.tickValues
      .map(v => "<span>" + (m.suffix === " pp" && v > 0 ? "+" : "") + v + "</span>")
      .join("");
    legendFoot.textContent = m.legendFoot;
  }

  /* ---------------- county list ---------------- */

  const listEl = document.getElementById("county-list");
  const rankingTitle = document.getElementById("ranking-title");
  const rankingCount = document.getElementById("ranking-count");
  const searchEl = document.getElementById("search");

  function sortedCounties(metric) {
    const m = METRICS[metric];
    return COUNTIES.slice().sort((a, b) => b[m.field] - a[m.field]);
  }

  function renderList() {
    const m = METRICS[activeMetric];
    rankingTitle.textContent = "Ranking · " + m.label;
    const q = searchEl.value.trim().toLowerCase();
    const ordered = sortedCounties(activeMetric);
    const maxVal = Math.max.apply(null, COUNTIES.map(c => c[m.field]));
    const minVal = Math.min.apply(null, COUNTIES.map(c => c[m.field]));
    const span = Math.max(1e-6, maxVal - minVal);

    const rows = [];
    let shown = 0;
    ordered.forEach((c, i) => {
      if (q && c.name.toLowerCase().indexOf(q) === -1) return;
      shown++;
      const pct = ((c[m.field] - minVal) / span) * 100;
      rows.push(
        '<li><button class="county-row' + (c.name === activeName ? " is-active" : "") + '" data-name="' + c.name.replace(/"/g, "&quot;") + '" type="button">' +
          '<span class="rank">' + (i + 1) + "</span>" +
          "<span>" +
            '<span class="cname">' + c.name + "</span>" +
            '<span class="track"><i style="width:' + Math.max(3, pct).toFixed(1) + "%;background:" + piecewise(c[m.field], m.stops) + '"></i></span>' +
          "</span>" +
          '<span class="cval">' + fmt(c[m.field], activeMetric) + "</span>" +
        "</button></li>"
      );
    });

    if (!rows.length) {
      rows.push('<li><p class="muted" style="padding:12px 6px">No county matches “' + searchEl.value + '”.</p></li>');
    }

    listEl.innerHTML = rows.join("");
    rankingCount.textContent = shown + (shown === 1 ? " county" : " counties");
  }

  listEl.addEventListener("click", e => {
    const btn = e.target.closest(".county-row");
    if (!btn) return;
    const rec = COUNTIES.find(c => c.name === btn.dataset.name);
    if (rec) selectCounty(rec, true);
  });

  searchEl.addEventListener("input", renderList);

  /* ---------------- metric switching ---------------- */

  const metricListEl = document.getElementById("metric-list");

  function renderMetricButtons() {
    metricListEl.innerHTML = Object.keys(METRICS).map(key => {
      const m = METRICS[key];
      return '<button class="metric-btn" type="button" data-metric="' + key + '" aria-pressed="' + (key === activeMetric) + '">' +
        "<span>" + m.label + "<small>" + m.sub + "</small></span>" +
        "<span aria-hidden=\"true\">›</span></button>";
    }).join("");
  }

  metricListEl.addEventListener("click", e => {
    const btn = e.target.closest(".metric-btn");
    if (!btn) return;
    setMetric(btn.dataset.metric);
  });

  function setMetric(key) {
    if (!METRICS[key]) return;
    activeMetric = key;
    Array.prototype.forEach.call(metricListEl.children, el => {
      el.setAttribute("aria-pressed", String(el.dataset.metric === key));
    });
    if (countyLayer) countyLayer.setStyle(styleFor);
    renderLegend();
    renderList();
    if (activeName) {
      const rec = COUNTIES.find(c => c.name === activeName);
      if (rec) fillDetail(rec);
    }
  }

  /* ---------------- detail panel ---------------- */

  const detailEl = document.getElementById("detail");
  const detailName = document.getElementById("detail-name");
  const detailCode = document.getElementById("detail-code");
  const detailValue = document.getElementById("detail-value");
  const detailLabel = document.getElementById("detail-label");
  const detailStats = document.getElementById("detail-stats");
  const detailCompare = document.getElementById("detail-compare");
  const detailNote = document.getElementById("detail-note");

  function rankOf(rec, metric) {
    const m = METRICS[metric];
    const ordered = COUNTIES.slice().sort((a, b) => b[m.field] - a[m.field]);
    return ordered.findIndex(c => c.code === rec.code) + 1;
  }

  function stat(label, value, cls) {
    return '<div class="stat"><dt>' + label + "</dt><dd" + (cls ? ' class="' + cls + '"' : "") + ">" + value + "</dd></div>";
  }

  function compareRow(label, valueText, widthPct, isCounty) {
    const w = Math.max(0, Math.min(100, widthPct));
    return '<div class="compare-row">' +
      '<div class="cl"><span>' + label + "</span><b>" + valueText + "</b></div>" +
      '<div class="compare-track' + (isCounty ? " is-county" : "") + '"><i style="width:' + w.toFixed(1) + '%"></i></div>' +
      "</div>";
  }

  function fillDetail(rec) {
    const m = METRICS[activeMetric];
    const value = rec[m.field];

    detailCode.textContent = "County " + rec.code + " · Kenya";
    detailName.textContent = rec.name;
    detailValue.textContent = fmt(value, activeMetric);
    detailLabel.textContent = m.label + " (" + m.sub + ")";

    const rank = rankOf(rec, activeMetric);
    const changeCls = rec.change > 0 ? "up" : (rec.change < 0 ? "down" : "");
    detailStats.innerHTML =
      stat("2024 inclusion", rec.f2024.toFixed(1) + "%") +
      stat("2021 inclusion", rec.f2021.toFixed(1) + "%") +
      stat("Change", (rec.change > 0 ? "+" : rec.change < 0 ? "−" : "") + Math.abs(rec.change).toFixed(1) + " pp", changeCls) +
      stat("Rank", "#" + rank + " of 47");

    const NATIONAL_HH = 28275;
    const maxH = 960;
    const natChange = NATIONAL_INC - NATIONAL.inc2021;

    function signedText(v) {
      return (v > 0 ? "+" : v < 0 ? "−" : "") + Math.abs(v).toFixed(1) + " pp";
    }

    if (activeMetric === "households") {
      detailCompare.innerHTML =
        compareRow(rec.name + " sample", rec.households + " hh", (rec.households / maxH) * 100, true) +
        compareRow("National sample", NATIONAL_HH.toLocaleString("en-US") + " hh", 100, false) +
        '<p class="muted">' + rec.clusters + " clusters visited in " + rec.name + ".</p>";
    } else if (activeMetric === "change") {
      const negColor = "background:#b4481f";
      detailCompare.innerHTML =
        '<div class="compare-row"><div class="cl"><span>' + rec.name + "</span><b>" + signedText(rec.change) + "</b></div>" +
          '<div class="compare-track is-county"><i style="width:' + (Math.abs(rec.change) / 27 * 100).toFixed(1) + "%;" +
          (rec.change < 0 ? negColor : "") + '"></i></div></div>' +
        '<div class="compare-row"><div class="cl"><span>Kenya average</span><b>' + signedText(natChange) + "</b></div>" +
          '<div class="compare-track"><i style="width:' + (Math.abs(natChange) / 27 * 100).toFixed(1) + '%"></i></div></div>' +
        '<p class="muted">Bar length shows the size of the change since 2021; orange marks a decline.</p>';
    } else {
      detailCompare.innerHTML =
        compareRow(rec.name, rec.f2024.toFixed(1) + "%", rec.f2024, true) +
        compareRow("Kenya average", NATIONAL_INC.toFixed(1) + "%", NATIONAL_INC, false);
    }

    const diff = rec.f2024 - NATIONAL_INC;
    const diffTxt = (diff >= 0 ? "above" : "below") + " the national rate of " + NATIONAL_INC.toFixed(1) + "% by " +
      Math.abs(diff).toFixed(1) + " points";

    let badge = "";
    if (DATA.mostIncluded.indexOf(rec.name) !== -1) {
      badge = '<span class="badge inc">Named among the most included counties</span>';
    } else if (DATA.mostExcluded.indexOf(rec.name) !== -1) {
      badge = '<span class="badge exc">Named among the most excluded counties</span>';
    }

    detailNote.innerHTML =
      "<strong>" + rec.name + "</strong> is " + diffTxt + " in 2024. " +
      "Survey sample: " + rec.households + " households in " + rec.clusters + " clusters." +
      badge;

    detailEl.hidden = false;
  }

  function selectCounty(rec, zoom) {
    activeName = rec.name;
    if (countyLayer) {
      countyLayer.eachLayer(layer => {
        if (layer.feature.properties.__code === rec.code) {
          if (zoom) map.flyToBounds(layer.getBounds(), { padding: [40, 40], maxZoom: 9, duration: 0.7 });
          layer.setStyle({ weight: 2.6, color: "#12211c", fillOpacity: 0.96 });
          layer.bringToFront();
        } else {
          layer.setStyle({ weight: 0.7, color: "rgba(255,255,255,.85)", fillOpacity: 0.9 });
        }
      });
    }
    fillDetail(rec);
    renderList();
  }

  function clearSelection() {
    activeName = null;
    detailEl.hidden = true;
    if (countyLayer) countyLayer.setStyle(styleFor);
    renderList();
  }

  document.getElementById("detail-close").addEventListener("click", clearSelection);
  map.on("click", e => {
    // ignore clicks that landed on a county polygon
    const t = e.originalEvent && e.originalEvent.target;
    if (t && t.tagName && t.tagName.toLowerCase() === "path") return;
    if (activeName) clearSelection();
  });

  document.getElementById("btn-reset").addEventListener("click", () => {
    if (geojsonBounds) map.flyToBounds(geojsonBounds, { padding: [26, 26], duration: 0.6 });
    clearSelection();
  });

  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      if (!document.getElementById("modal-table").hidden) closeModal("modal-table");
      else if (!document.getElementById("modal-context").hidden) closeModal("modal-context");
      else if (activeName) clearSelection();
    }
  });

  /* ---------------- data table ---------------- */

  const tableModal = document.getElementById("modal-table");
  const tbody = document.querySelector("#data-table tbody");
  let sortKey = "f2024";
  let sortDir = -1;

  function renderTable() {
    const rows = COUNTIES.slice().sort((a, b) => {
      const va = a[sortKey], vb = b[sortKey];
      if (typeof va === "string") return sortDir * va.localeCompare(vb);
      return sortDir * (va - vb);
    });

    tbody.innerHTML = rows.map(c =>
      "<tr>" +
        '<td class="num">' + c.code + "</td>" +
        '<td class="cname">' + c.name + "</td>" +
        '<td class="num">' + c.f2024.toFixed(1) + "</td>" +
        '<td class="num">' + c.f2021.toFixed(1) + "</td>" +
        '<td class="num">' + (c.change > 0 ? "+" : c.change < 0 ? "−" : "") + Math.abs(c.change).toFixed(1) + "</td>" +
        '<td class="num">' + c.households + "</td>" +
        '<td class="num">' + c.clusters + "</td>" +
      "</tr>"
    ).join("");
  }

  document.querySelectorAll("#data-table thead th").forEach(th => {
    th.addEventListener("click", () => {
      const key = th.dataset.key;
      if (key === sortKey) sortDir *= -1;
      else { sortKey = key; sortDir = key === "code" || key === "name" ? 1 : -1; }
      renderTable();
    });
  });

  function downloadCsv() {
    const header = ["County code", "County", "Formal inclusion 2024 (%)", "Formal inclusion 2021 (%)", "Change (pp)", "Survey households", "Clusters"];
    const lines = [header.join(",")].concat(
      COUNTIES.slice().sort((a, b) => a.code - b.code).map(c =>
        [c.code, '"' + c.name + '"', c.f2024, c.f2021, c.change, c.households, c.clusters].join(",")
      )
    );
    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "finaccess-2024-county-indicators.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /* ---------------- modals ---------------- */

  function openModal(id) {
    document.getElementById(id).hidden = false;
  }
  function closeModal(id) {
    document.getElementById(id).hidden = true;
  }

  document.getElementById("btn-table").addEventListener("click", () => {
    renderTable();
    openModal("modal-table");
  });
  document.getElementById("btn-csv").addEventListener("click", downloadCsv);

  document.querySelectorAll(".modal-close").forEach(b => {
    b.addEventListener("click", () => {
      const m = b.closest(".modal");
      if (m) m.hidden = true;
    });
  });

  document.querySelectorAll(".modal").forEach(m => {
    m.addEventListener("click", e => { if (e.target === m) m.hidden = true; });
  });

  /* ---------------- national findings chart ---------------- */

  let chartBuilt = false;

  function buildChart() {
    if (chartBuilt || typeof Chart === "undefined") return;
    chartBuilt = true;

    const ctx = document.getElementById("context-chart");
    new Chart(ctx, {
      type: "bar",
      data: {
        labels: ["Formal inclusion", "Complete exclusion", "Informal only", "Daily mobile money", "Financially healthy"],
        datasets: [
          {
            label: "2021",
            data: [83.7, 11.6, 4.7, 23.6, 17.1],
            backgroundColor: "#cddcd3",
            borderRadius: 4,
            maxBarThickness: 26
          },
          {
            label: "2024",
            data: [84.8, 9.9, 5.2, 52.6, 18.3],
            backgroundColor: "#0f6b4f",
            borderRadius: 4,
            maxBarThickness: 26
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "bottom",
            labels: { boxWidth: 10, boxHeight: 10, usePointStyle: true, font: { family: "Inter", size: 11 } }
          },
          tooltip: {
            callbacks: { label: c => c.dataset.label + ": " + c.parsed.y + "%" }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 100,
            ticks: { callback: v => v + "%", font: { family: "Inter", size: 11 }, color: "#7a8a83" },
            grid: { color: "#eef2ef" },
            border: { display: false }
          },
          x: {
            ticks: { font: { family: "Inter", size: 11 }, color: "#4a5c55" },
            grid: { display: false },
            border: { color: "#e2e8e3" }
          }
        }
      }
    });
  }

  document.getElementById("btn-context").addEventListener("click", () => {
    openModal("modal-context");
    buildChart();
  });

  /* ---------------- init ---------------- */

  renderMetricButtons();
  renderLegend();
  renderList();
  renderTable();
})();
