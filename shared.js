const APP_KEYS = {
  scenario: "coral_stage1_scenario_v2",
  outcomes: "coral_stage3_outcomes_v2",
  genets: "coral_stage1_genets_v2"
};

const SPECIES = [
  { id: "acropora_cervicornis", name: "Acropora cervicornis" },
  { id: "acropora_palmata", name: "Acropora palmata" },
  { id: "orbicella_annularis", name: "Orbicella annularis" }
];

const SITES = [
  { id: "looe_key", name: "Looe Key (Florida)", lat: 24.546, lon: -81.404 },
  { id: "biscayne", name: "Biscayne Reef (Florida)", lat: 25.414, lon: -80.1 },
  { id: "culebra", name: "Culebra (Puerto Rico)", lat: 18.31, lon: -65.3 },
  { id: "st_croix", name: "St Croix (USVI)", lat: 17.74, lon: -64.72 },
  { id: "bocas", name: "Bocas del Toro (Panama)", lat: 9.34, lon: -82.25 },
  { id: "turneffe", name: "Turneffe Atoll (Belize)", lat: 17.3, lon: -87.81 }
];

const DEFAULT_GENETS = [
  { id: "FL-ACR-101", species: "acropora_cervicornis", site: "Looe Key", lat: 24.546, lon: -81.404, gdiff: 0.22, heat: 0.72, disease: 0.58, growth: 0.79, standingDiv: 0.61 },
  { id: "FL-ACR-204", species: "acropora_cervicornis", site: "Biscayne", lat: 25.414, lon: -80.1, gdiff: 0.27, heat: 0.75, disease: 0.63, growth: 0.69, standingDiv: 0.59 },
  { id: "FL-APR-333", species: "acropora_palmata", site: "Looe Key", lat: 24.57, lon: -81.46, gdiff: 0.31, heat: 0.69, disease: 0.62, growth: 0.71, standingDiv: 0.57 },
  { id: "PR-ACR-008", species: "acropora_cervicornis", site: "Culebra", lat: 18.31, lon: -65.3, gdiff: 0.52, heat: 0.63, disease: 0.67, growth: 0.66, standingDiv: 0.64 },
  { id: "PR-APR-129", species: "acropora_palmata", site: "Culebra", lat: 18.28, lon: -65.24, gdiff: 0.49, heat: 0.61, disease: 0.71, growth: 0.62, standingDiv: 0.68 },
  { id: "USVI-ORB-18", species: "orbicella_annularis", site: "St Croix", lat: 17.74, lon: -64.72, gdiff: 0.57, heat: 0.66, disease: 0.74, growth: 0.58, standingDiv: 0.62 },
  { id: "USVI-ACR-53", species: "acropora_cervicornis", site: "St Croix", lat: 17.76, lon: -64.74, gdiff: 0.55, heat: 0.64, disease: 0.69, growth: 0.61, standingDiv: 0.6 },
  { id: "PA-ACR-71", species: "acropora_cervicornis", site: "Bocas del Toro", lat: 9.34, lon: -82.25, gdiff: 0.73, heat: 0.77, disease: 0.65, growth: 0.64, standingDiv: 0.7 },
  { id: "PA-ORB-88", species: "orbicella_annularis", site: "Bocas del Toro", lat: 9.31, lon: -82.21, gdiff: 0.78, heat: 0.75, disease: 0.71, growth: 0.55, standingDiv: 0.72 },
  { id: "BZ-ACR-41", species: "acropora_cervicornis", site: "Turneffe", lat: 17.3, lon: -87.81, gdiff: 0.84, heat: 0.79, disease: 0.68, growth: 0.67, standingDiv: 0.74 },
  { id: "BZ-APR-67", species: "acropora_palmata", site: "Turneffe", lat: 17.33, lon: -87.78, gdiff: 0.81, heat: 0.74, disease: 0.72, growth: 0.6, standingDiv: 0.73 }
];

const CLIMATE_REFERENCE = {
  current: { temp: 29.0, salinity: 35.8, waterQuality: 0.62 },
  future: { temp: 30.7, salinity: 35.5, waterQuality: 0.56 }
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getGenets() {
  const cached = readJson(APP_KEYS.genets, null);
  if (cached && Array.isArray(cached) && cached.length) {
    return cached;
  }
  writeJson(APP_KEYS.genets, DEFAULT_GENETS);
  return DEFAULT_GENETS;
}

function saveGenets(genets) {
  writeJson(APP_KEYS.genets, genets);
}

function appendGenet(genet) {
  const all = getGenets();
  all.push(genet);
  saveGenets(all);
}

function defaultScenario() {
  return {
    target: { lat: 24.546, lon: -81.404, label: "Looe Key (Florida)" },
    species: "acropora_cervicornis",
    climate: "future",
    degradation: 45,
    tradeoff: 35,
    riskTolerance: 40
  };
}

function getScenario() {
  return { ...defaultScenario(), ...readJson(APP_KEYS.scenario, {}) };
}

function saveScenario(scenario) {
  writeJson(APP_KEYS.scenario, scenario);
}

function getOutcomes() {
  return readJson(APP_KEYS.outcomes, [
    { date: "2025-04-11", reef: "Looe Key", genet: "FL-ACR-101", survival: 77, bleaching: "Moderate", diversity: 0.27, note: "Stable through heat pulse" },
    { date: "2025-10-03", reef: "Looe Key", genet: "FL-APR-333", survival: 48, bleaching: "Severe", diversity: 0.13, note: "Bleaching mortality increased" }
  ]);
}

function saveOutcome(outcome) {
  const all = getOutcomes();
  all.push(outcome);
  writeJson(APP_KEYS.outcomes, all);
}

function speciesName(id) {
  const hit = SPECIES.find((s) => s.id === id);
  return hit ? hit.name : id;
}

function geneticColor(gdiff) {
  if (gdiff < 0.35) {
    return "#2e9f79";
  }
  if (gdiff < 0.6) {
    return "#2d7fb9";
  }
  if (gdiff < 0.75) {
    return "#d28a2c";
  }
  return "#c74242";
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function distanceKm(aLat, aLon, bLat, bLon) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(bLat - aLat);
  const dLon = toRad(bLon - aLon);
  const lat1 = toRad(aLat);
  const lat2 = toRad(bLat);
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function calcClimateMatch(genet, scenario) {
  const climate = CLIMATE_REFERENCE[scenario.climate];
  const tempFit = clamp01(1 - Math.abs(climate.temp - (28.2 + genet.heat * 3.0)) / 2.8);
  const salFit = clamp01(1 - Math.abs(climate.salinity - (35.1 + genet.disease * 1.2)) / 1.6);
  const qualityFit = clamp01(1 - Math.abs(climate.waterQuality - (0.4 + genet.growth * 0.45)) / 0.5);
  return clamp01((tempFit + salFit + qualityFit) / 3);
}

function simulateRecommendations(scenario) {
  const genets = getGenets().filter((g) => g.species === scenario.species);
  const target = scenario.target;

  const survivalWeight = (100 - scenario.tradeoff) / 100;
  const diversityWeight = scenario.tradeoff / 100;
  const riskPenaltyWeight = (100 - scenario.riskTolerance) / 100;
  const degradationBoost = scenario.degradation / 100;

  const scored = genets
    .map((genet) => {
      const km = distanceKm(target.lat, target.lon, genet.lat, genet.lon);
      const distancePenalty = clamp01(km / 1800);
      const climateMatch = calcClimateMatch(genet, scenario);
      const diversity = clamp01((genet.standingDiv + genet.gdiff) / 2);

      const outbreedRisk = genet.gdiff > 0.75;
      const inbreedRisk = genet.standingDiv < 0.55;
      const climateMismatch = climateMatch < 0.45;
      const uncertainty = km > 900 || Math.abs(genet.heat - genet.disease) > 0.25;

      const riskPenalty =
        (outbreedRisk ? 0.12 : 0) +
        (inbreedRisk ? 0.1 : 0) +
        (climateMismatch ? 0.14 : 0) +
        (uncertainty ? 0.08 : 0);

      const score =
        survivalWeight * climateMatch +
        diversityWeight * diversity -
        riskPenaltyWeight * riskPenalty -
        0.08 * distancePenalty +
        0.06 * degradationBoost;

      const fragBase = 20 + Math.round(score * 24);
      const fragments = Math.max(8, fragBase);
      const agf = degradationBoost > 0.55 && diversity > 0.65 && climateMatch < 0.72;

      return {
        ...genet,
        distanceKm: Number(km.toFixed(0)),
        climateMatch: Number(climateMatch.toFixed(3)),
        diversity: Number(diversity.toFixed(3)),
        outbreedRisk,
        inbreedRisk,
        climateMismatch,
        uncertainty,
        riskPenalty: Number(riskPenalty.toFixed(3)),
        score: Number(score.toFixed(3)),
        fragments,
        agf
      };
    })
    .sort((a, b) => b.score - a.score);

  const top = scored.slice(0, 6);
  const positive = top.filter((r) => r.score > 0);
  const pool = positive.length ? positive : top.slice(0, 3);
  const total = pool.reduce((sum, r) => sum + Math.max(r.score, 0.02), 0);

  const portfolio = pool.map((r) => ({
    ...r,
    pct: Number(((Math.max(r.score, 0.02) / total) * 100).toFixed(1))
  }));

  return {
    scored,
    portfolio,
    summary: {
      agfRequired: portfolio.some((r) => r.agf),
      highUncertainty: portfolio.filter((r) => r.uncertainty).length,
      nonLocalUsed: portfolio.filter((r) => r.distanceKm > 350).length
    }
  };
}
