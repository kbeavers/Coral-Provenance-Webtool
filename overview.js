const scenario = getScenario();
const simulation = simulateRecommendations(scenario);

const scenarioSummary = document.getElementById("scenarioSummary");
const simStatus = document.getElementById("simStatus");
const simResults = document.getElementById("simResults");
const strategyRows = document.getElementById("strategyRows");
const warningBadges = document.getElementById("warningBadges");
const pieChart = document.getElementById("pieChart");
const rankedList = document.getElementById("rankedList");
const uncertaintyText = document.getElementById("uncertaintyText");

let map;
let layer;

function markerIcon(type) {
  return L.divIcon({
    className: "",
    html: `<div class="map-dot pin-${type}"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8]
  });
}

function toExplanation(entry) {
  const parts = [];
  parts.push(`Climate match ${entry.climateMatch.toFixed(2)}`);
  parts.push(`diversity ${entry.diversity.toFixed(2)}`);

  if (entry.distanceKm > 350) {
    parts.push("non-local source included for diversity gains");
  } else {
    parts.push("local/regional source preferred");
  }

  if (entry.outbreedRisk) {
    parts.push("outbreeding risk flagged");
  }
  if (entry.inbreedRisk) {
    parts.push("inbreeding risk flagged");
  }
  if (entry.climateMismatch) {
    parts.push("climate mismatch risk");
  }
  if (entry.uncertainty) {
    parts.push("high uncertainty");
  }

  return parts.join("; ");
}

function renderHeader() {
  const label = scenario.climate === "future" ? "Projected future climate" : "Current climate";
  scenarioSummary.textContent = `${speciesName(scenario.species)} | ${label} | target ${scenario.target.lat.toFixed(4)}, ${scenario.target.lon.toFixed(4)} | degradation ${(scenario.degradation / 100).toFixed(2)} | risk tolerance ${(scenario.riskTolerance / 100).toFixed(2)}`;
}

function renderMap() {
  map = L.map("overviewMap", { center: [scenario.target.lat, scenario.target.lon], zoom: 6, minZoom: 3 });
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  layer = L.layerGroup();
  L.marker([scenario.target.lat, scenario.target.lon], { icon: markerIcon("target") })
    .bindPopup("Target restoration site")
    .addTo(layer);

  simulation.scored.slice(0, 20).forEach((entry) => {
    const type = entry.score > 0.45 ? "eligible" : "ineligible";
    const marker = L.marker([entry.lat, entry.lon], { icon: markerIcon(type) });
    marker.bindPopup(`${entry.id}<br>${entry.site}<br>Score ${entry.score.toFixed(2)}`);
    marker.addTo(layer);
  });

  layer.addTo(map);
}

function renderStrategies() {
  strategyRows.innerHTML = "";
  simulation.portfolio.forEach((entry) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${entry.id}</td>
      <td>${entry.site}</td>
      <td>${entry.fragments}</td>
      <td>${entry.agf ? "Required" : "Not required"}</td>
      <td>${toExplanation(entry)}</td>
    `;
    strategyRows.appendChild(row);
  });
}

function renderWarnings() {
  warningBadges.innerHTML = "";
  simulation.portfolio.forEach((entry) => {
    if (!(entry.outbreedRisk || entry.inbreedRisk || entry.climateMismatch)) {
      return;
    }

    const badge = document.createElement("span");
    const severe = entry.outbreedRisk && entry.climateMismatch;
    badge.className = `badge ${severe ? "danger" : "warn"}`;
    const tags = [];
    if (entry.outbreedRisk) {
      tags.push("outbreeding");
    }
    if (entry.inbreedRisk) {
      tags.push("inbreeding");
    }
    if (entry.climateMismatch) {
      tags.push("climate mismatch");
    }
    badge.textContent = `${entry.id}: ${tags.join(", ")}`;
    warningBadges.appendChild(badge);
  });
}

function renderPie() {
  const colors = ["#2f9c73", "#2d7fb9", "#d28a2c", "#c74242", "#7a63d6", "#4b6e9f"];
  let cursor = 0;
  const stops = simulation.portfolio.map((entry, idx) => {
    const start = cursor;
    cursor += entry.pct;
    return `${colors[idx % colors.length]} ${start.toFixed(1)}% ${cursor.toFixed(1)}%`;
  });
  pieChart.style.background = `conic-gradient(${stops.join(",")})`;
}

function renderRankedList() {
  rankedList.innerHTML = "";
  simulation.portfolio.forEach((entry) => {
    const li = document.createElement("li");
    li.textContent = `${entry.id} (${entry.pct.toFixed(1)}%): ${toExplanation(entry)}`;
    rankedList.appendChild(li);
  });

  uncertaintyText.textContent = simulation.summary.highUncertainty
    ? `High uncertainty flagged for ${simulation.summary.highUncertainty} recommended entries.`
    : "No high-uncertainty warnings in top recommendations.";
}

function revealResults() {
  simStatus.classList.add("hidden");
  simResults.classList.remove("hidden");
  renderMap();
  renderStrategies();
  renderWarnings();
  renderPie();
  renderRankedList();
}

renderHeader();
setTimeout(revealResults, 1400);
