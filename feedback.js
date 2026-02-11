const timeline = document.getElementById("timeline");
const newSpecies = document.getElementById("newSpecies");
const newGenetId = document.getElementById("newGenetId");
const newSite = document.getElementById("newSite");
const newLat = document.getElementById("newLat");
const newLon = document.getElementById("newLon");
const newGdiff = document.getElementById("newGdiff");
const newHeat = document.getElementById("newHeat");
const newDisease = document.getElementById("newDisease");
const newGrowth = document.getElementById("newGrowth");
const addGenetBtn = document.getElementById("addGenetBtn");

const outcomeDate = document.getElementById("outcomeDate");
const outcomeReef = document.getElementById("outcomeReef");
const outcomeGenet = document.getElementById("outcomeGenet");
const outcomeSurvival = document.getElementById("outcomeSurvival");
const outcomeBleaching = document.getElementById("outcomeBleaching");
const outcomeDiversity = document.getElementById("outcomeDiversity");
const outcomeNote = document.getElementById("outcomeNote");
const submitOutcomeBtn = document.getElementById("submitOutcomeBtn");
const status = document.getElementById("status");

function refreshTimeline() {
  timeline.innerHTML = "";
  const rows = getOutcomes().sort((a, b) => b.date.localeCompare(a.date));

  rows.forEach((row) => {
    const item = document.createElement("article");
    item.className = "timeline-item";
    item.innerHTML = `
      <h4>${row.date} | ${row.reef} | ${row.genet}</h4>
      <p>Survival ${row.survival}% | Bleaching ${row.bleaching} | Diversity ${Number(row.diversity).toFixed(2)}</p>
      <p>${row.note}</p>
    `;
    timeline.appendChild(item);
  });
}

function fillSpecies() {
  newSpecies.innerHTML = "";
  SPECIES.forEach((s) => {
    const option = document.createElement("option");
    option.value = s.id;
    option.textContent = s.name;
    newSpecies.appendChild(option);
  });
}

function resetGenetForm() {
  newGenetId.value = "";
  newSite.value = "";
  newLat.value = "";
  newLon.value = "";
  newGdiff.value = "";
  newHeat.value = "";
  newDisease.value = "";
  newGrowth.value = "";
}

addGenetBtn.addEventListener("click", () => {
  const id = newGenetId.value.trim();
  const site = newSite.value.trim();
  const lat = Number(newLat.value);
  const lon = Number(newLon.value);
  const gdiff = Number(newGdiff.value);
  const heat = Number(newHeat.value);
  const disease = Number(newDisease.value);
  const growth = Number(newGrowth.value);

  if (!id || !site || Number.isNaN(lat) || Number.isNaN(lon)) {
    status.textContent = "Genet ID, site, latitude, and longitude are required.";
    return;
  }

  const standingDiv = Math.max(0.1, Math.min(0.95, (heat + disease + growth) / 3));

  appendGenet({
    id,
    species: newSpecies.value,
    site,
    lat,
    lon,
    gdiff: Number.isNaN(gdiff) ? 0.5 : Math.max(0, Math.min(1, gdiff)),
    heat: Number.isNaN(heat) ? 0.5 : Math.max(0, Math.min(1, heat)),
    disease: Number.isNaN(disease) ? 0.5 : Math.max(0, Math.min(1, disease)),
    growth: Number.isNaN(growth) ? 0.5 : Math.max(0, Math.min(1, growth)),
    standingDiv: Number(standingDiv.toFixed(2))
  });

  status.textContent = `Added genet ${id}. Stage 1 map and future Stage 2 runs now include it.`;
  resetGenetForm();
});

submitOutcomeBtn.addEventListener("click", () => {
  const genet = outcomeGenet.value.trim();
  const date = outcomeDate.value;
  const reef = outcomeReef.value.trim();
  const survival = Number(outcomeSurvival.value);
  const diversity = Number(outcomeDiversity.value);

  if (!genet || !date || !reef || Number.isNaN(survival) || Number.isNaN(diversity)) {
    status.textContent = "Date, reef, genet ID, survival, and diversity are required.";
    return;
  }

  saveOutcome({
    date,
    reef,
    genet,
    survival,
    bleaching: outcomeBleaching.value,
    diversity,
    note: outcomeNote.value.trim() || "No additional notes"
  });

  status.textContent = `Outcome recorded for ${genet}. This will inform the next Stage 2 run.`;
  refreshTimeline();

  outcomeGenet.value = "";
  outcomeSurvival.value = "";
  outcomeDiversity.value = "";
  outcomeNote.value = "";
});

fillSpecies();
outcomeDate.value = new Date().toISOString().slice(0, 10);
refreshTimeline();
