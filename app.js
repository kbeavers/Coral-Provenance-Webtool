const reefs = [
  {
    id: "looe_key",
    name: "Looe Key Marine Sanctuary",
    lat: 24.546,
    lon: -81.404,
    mu: "Florida Keys MU",
    distKm: 0,
    env2050: { sst: 30.9, dhw: 9.1, sal: 35.9 },
    genotypeTraits: { heat: 0.71, disease: 0.56, growth: 0.78 }
  },
  {
    id: "sombrero",
    name: "Sombrero Reef",
    lat: 24.627,
    lon: -81.107,
    mu: "Florida Keys MU",
    distKm: 32,
    env2050: { sst: 30.7, dhw: 8.8, sal: 36.0 },
    genotypeTraits: { heat: 0.67, disease: 0.62, growth: 0.73 }
  },
  {
    id: "biscayne",
    name: "Biscayne Outer Reef",
    lat: 25.414,
    lon: -80.1,
    mu: "SE Florida MU",
    distKm: 147,
    env2050: { sst: 30.4, dhw: 8.4, sal: 35.8 },
    genotypeTraits: { heat: 0.74, disease: 0.61, growth: 0.69 }
  },
  {
    id: "tortugas",
    name: "Dry Tortugas Shelf",
    lat: 24.626,
    lon: -82.873,
    mu: "Lower Gulf MU",
    distKm: 140,
    env2050: { sst: 30.8, dhw: 8.6, sal: 36.1 },
    genotypeTraits: { heat: 0.79, disease: 0.58, growth: 0.66 }
  },
  {
    id: "turneffe",
    name: "Turneffe Atoll",
    lat: 17.3,
    lon: -87.81,
    mu: "Belize Barrier MU",
    distKm: 910,
    env2050: { sst: 30.5, dhw: 7.9, sal: 35.6 },
    genotypeTraits: { heat: 0.63, disease: 0.66, growth: 0.72 }
  },
  {
    id: "bonaire",
    name: "Bonaire West Coast",
    lat: 12.151,
    lon: -68.282,
    mu: "Southern Caribbean MU",
    distKm: 1530,
    env2050: { sst: 30.2, dhw: 7.2, sal: 35.1 },
    genotypeTraits: { heat: 0.59, disease: 0.71, growth: 0.65 }
  }
];

const speciesTraits = {
  acropora_cervicornis: { heatWeight: 0.45, diseaseWeight: 0.2, growthWeight: 0.35 },
  acropora_palmata: { heatWeight: 0.4, diseaseWeight: 0.3, growthWeight: 0.3 },
  orbicella_annularis: { heatWeight: 0.35, diseaseWeight: 0.4, growthWeight: 0.25 }
};

const state = {
  year: 2050,
  targetReefId: "looe_key",
  species: "acropora_cervicornis",
  disturbance: 0.45,
  weights: { match: 0.45, diversity: 0.35, risk: 0.2 },
  scoredSites: [],
  portfolio: []
};

let map;
let targetMarker;
let candidateLayer;
let climateCurrentLayer;
let climateFutureLayer;

const reefSearch = document.getElementById("reefSearch");
const reefList = document.getElementById("reefList");
const speciesSelect = document.getElementById("speciesSelect");
const disturbanceSlider = document.getElementById("disturbanceSlider");
const disturbanceValue = document.getElementById("disturbanceValue");
const disturbanceLabel = document.getElementById("disturbanceLabel");
const runAnalysisBtn = document.getElementById("runAnalysisBtn");
const targetSummary = document.getElementById("targetSummary");
const adaptiveUnitList = document.getElementById("adaptiveUnitList");
const matchSummary = document.getElementById("matchSummary");
const yearButtons = [...document.querySelectorAll(".year-btn")];
const weightMatch = document.getElementById("weightMatch");
const weightDiv = document.getElementById("weightDiv");
const weightRisk = document.getElementById("weightRisk");
const weightMatchVal = document.getElementById("weightMatchVal");
const weightDivVal = document.getElementById("weightDivVal");
const weightRiskVal = document.getElementById("weightRiskVal");
const pieChart = document.getElementById("pieChart");
const portfolioList = document.getElementById("portfolioList");
const outcomeSurvival = document.getElementById("outcomeSurvival");
const outcomeDiversity = document.getElementById("outcomeDiversity");
const submitOutcomeBtn = document.getElementById("submitOutcomeBtn");
const feedbackStatus = document.getElementById("feedbackStatus");

function getTarget() {
  return reefs.find((reef) => reef.id === state.targetReefId);
}

function markerIcon(type) {
  return L.divIcon({
    className: "",
    html: `<div class="map-dot pin-${type}"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8]
  });
}

function normalizeWeights() {
  const sum = state.weights.match + state.weights.diversity + state.weights.risk;
  state.weights.match /= sum;
  state.weights.diversity /= sum;
  state.weights.risk /= sum;

  weightMatchVal.textContent = state.weights.match.toFixed(2);
  weightDivVal.textContent = state.weights.diversity.toFixed(2);
  weightRiskVal.textContent = state.weights.risk.toFixed(2);
}

function disturbanceText(value) {
  if (value < 0.35) {
    return "Low disturbance: model favors local/nearby sourcing within MU.";
  }
  if (value < 0.7) {
    return "Moderate disturbance: balanced local and regional admixture.";
  }
  return "High disturbance: model favors broader admixture and climate-forward donors.";
}

function envDistance(a, b) {
  const sst = Math.abs(a.sst - b.sst) / 2.2;
  const dhw = Math.abs(a.dhw - b.dhw) / 3.4;
  const sal = Math.abs(a.sal - b.sal) / 1.8;
  return (sst + dhw + sal) / 3;
}

function predictAdaptiveUnits(reef) {
  const traits = reef.genotypeTraits;
  const traitRows = [
    { name: "Heat tolerant", score: traits.heat },
    { name: "Disease tolerant", score: traits.disease },
    { name: "Fast growers", score: traits.growth }
  ].sort((a, b) => b.score - a.score);

  return traitRows.map((row, idx) => {
    const level = row.score > 0.72 ? "High" : row.score > 0.6 ? "Moderate" : "Emerging";
    return `${idx + 1}. ${row.name} adaptive unit: ${level} (${row.score.toFixed(2)})`;
  });
}

function scoreSites() {
  const target = getTarget();
  const species = speciesTraits[state.species];

  const scored = reefs
    .filter((reef) => reef.id !== target.id)
    .map((reef) => {
      const distancePenalty = Math.min(reef.distKm / 1600, 1);
      const envMatch = 1 - envDistance(target.env2050, reef.env2050);
      const diversity =
        reef.genotypeTraits.heat * species.heatWeight +
        reef.genotypeTraits.disease * species.diseaseWeight +
        reef.genotypeTraits.growth * species.growthWeight;

      const muRisk = reef.mu === target.mu ? 0.1 : 0.6 - state.disturbance * 0.3;
      const disturbanceBoost = state.disturbance * (reef.mu === target.mu ? 0.05 : 0.2);

      const total =
        envMatch * state.weights.match +
        diversity * state.weights.diversity -
        muRisk * state.weights.risk -
        distancePenalty * 0.08 +
        disturbanceBoost;

      return {
        ...reef,
        envMatch: Math.max(envMatch, 0),
        diversity,
        muRisk: Math.max(muRisk, 0.05),
        total
      };
    })
    .sort((a, b) => b.total - a.total);

  state.scoredSites = scored;
}

function buildPortfolio() {
  const top = state.scoredSites.slice(0, 4);
  const positive = top.filter((site) => site.total > 0);
  const pool = positive.length ? positive : top;
  const totalScore = pool.reduce((sum, site) => sum + Math.max(site.total, 0.01), 0);

  state.portfolio = pool.map((site) => {
    const pct = (Math.max(site.total, 0.01) / totalScore) * 100;
    return { ...site, pct };
  });
}

function renderReefList(filter = "") {
  const q = filter.trim().toLowerCase();
  reefList.innerHTML = "";

  reefs
    .filter((reef) => reef.name.toLowerCase().includes(q))
    .forEach((reef) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.textContent = `${reef.name} (${reef.mu})`;
      btn.classList.toggle("active", reef.id === state.targetReefId);
      btn.addEventListener("click", () => {
        state.targetReefId = reef.id;
        renderAll();
      });
      li.appendChild(btn);
      reefList.appendChild(li);
    });
}

function clearLayer(layer) {
  if (layer && map) {
    map.removeLayer(layer);
  }
}

function updateMap() {
  const target = getTarget();

  if (!map) {
    map = L.map("map", { center: [21.6, -76.8], zoom: 5, minZoom: 3 });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);
  }

  if (targetMarker) {
    map.removeLayer(targetMarker);
  }
  targetMarker = L.marker([target.lat, target.lon], { icon: markerIcon("target") }).addTo(map);
  targetMarker.bindPopup(`${target.name}<br>${target.mu}`);

  clearLayer(candidateLayer);
  candidateLayer = L.layerGroup();
  state.portfolio.forEach((reef) => {
    const type = reef.mu === target.mu ? "mu-in" : "mu-out";
    const marker = L.marker([reef.lat, reef.lon], { icon: markerIcon(type) });
    marker.bindPopup(
      `${reef.name}<br>MU: ${reef.mu}<br>Match: ${reef.envMatch.toFixed(2)}<br>Portfolio: ${reef.pct.toFixed(1)}%`
    );
    marker.addTo(candidateLayer);
  });
  candidateLayer.addTo(map);

  clearLayer(climateCurrentLayer);
  clearLayer(climateFutureLayer);

  const lat = target.lat;
  const lon = target.lon;
  const spread = state.year === 2050 ? 1.5 : 2.2;
  climateCurrentLayer = L.circle([lat, lon], {
    radius: 120000,
    color: "#188cb3",
    fillColor: "#188cb3",
    fillOpacity: 0.12,
    weight: 1.2
  }).addTo(map);

  climateFutureLayer = L.polygon([
    [lat + spread * 0.8, lon - spread * 1.4],
    [lat + spread * 1.1, lon + spread * 0.7],
    [lat - spread * 0.3, lon + spread * 1.6],
    [lat - spread * 1.2, lon - spread * 0.6]
  ], {
    color: "#da7a2f",
    fillColor: "#da7a2f",
    fillOpacity: 0.16,
    weight: 1.2
  }).addTo(map);

  map.setView([target.lat, target.lon], 6, { animate: true });
}

function renderLayerA() {
  const target = getTarget();
  targetSummary.textContent = `${target.name} | ${target.mu} | ${state.year} scenario`;

  adaptiveUnitList.innerHTML = "";
  predictAdaptiveUnits(target).forEach((line) => {
    const li = document.createElement("li");
    li.textContent = line;
    adaptiveUnitList.appendChild(li);
  });

  const withinMu = state.scoredSites.filter((site) => site.mu === target.mu && site.envMatch > 0.62).length;
  const outsideMu = state.scoredSites.filter((site) => site.mu !== target.mu && site.envMatch > 0.62).length;
  const suggestedMode = state.disturbance < 0.5 && withinMu > 0 ? "local/nearby provenancing" : "regional admixture";

  matchSummary.textContent = `High-match sites within MU: ${withinMu}. High-match sites outside MU: ${outsideMu}. Suggested strategy: ${suggestedMode}.`;
}

function renderPortfolio() {
  const colors = ["#2e9f79", "#da7a2f", "#188cb3", "#7346d4"];
  let cursor = 0;
  const stops = state.portfolio.map((site, idx) => {
    const start = cursor;
    cursor += site.pct;
    return `${colors[idx % colors.length]} ${start.toFixed(2)}% ${cursor.toFixed(2)}%`;
  });
  pieChart.style.background = `conic-gradient(${stops.join(",")})`;

  portfolioList.innerHTML = "";
  state.portfolio.forEach((site, idx) => {
    const li = document.createElement("li");
    const muTag = site.mu === getTarget().mu ? "within MU" : "outside MU";
    li.textContent = `${idx + 1}. ${site.name}: ${site.pct.toFixed(1)}% | ${site.distKm} km | ${muTag} | match ${site.envMatch.toFixed(2)}`;
    portfolioList.appendChild(li);
  });
}

function renderAll() {
  scoreSites();
  buildPortfolio();
  renderLayerA();
  renderPortfolio();
  renderReefList(reefSearch.value);
  updateMap();
}

reefSearch.addEventListener("input", () => {
  renderReefList(reefSearch.value);
});

speciesSelect.addEventListener("change", () => {
  state.species = speciesSelect.value;
  renderAll();
});

disturbanceSlider.addEventListener("input", () => {
  state.disturbance = Number(disturbanceSlider.value) / 100;
  disturbanceValue.textContent = state.disturbance.toFixed(2);
  disturbanceLabel.textContent = disturbanceText(state.disturbance);
  renderAll();
});

yearButtons.forEach((button) => {
  button.addEventListener("click", () => {
    state.year = Number(button.dataset.year);
    yearButtons.forEach((btn) => btn.classList.toggle("active", btn === button));
    renderAll();
  });
});

[weightMatch, weightDiv, weightRisk].forEach((slider) => {
  slider.addEventListener("input", () => {
    state.weights.match = Number(weightMatch.value) / 100;
    state.weights.diversity = Number(weightDiv.value) / 100;
    state.weights.risk = Number(weightRisk.value) / 100;
    normalizeWeights();
    renderAll();
  });
});

runAnalysisBtn.addEventListener("click", () => {
  renderAll();
});

submitOutcomeBtn.addEventListener("click", () => {
  const survival = Number(outcomeSurvival.value);
  const diversity = Number(outcomeDiversity.value);

  if (Number.isNaN(survival) || Number.isNaN(diversity)) {
    feedbackStatus.textContent = "Enter both survival and diversity outcomes before submitting.";
    return;
  }

  const timestamp = new Date().toISOString().slice(0, 10);
  feedbackStatus.textContent = `Outcome recorded on ${timestamp}: survival ${survival}% and diversity gain ${diversity.toFixed(2)} (mock fine-tune queued).`;
});

normalizeWeights();
renderReefList();
disturbanceLabel.textContent = disturbanceText(state.disturbance);
renderAll();
