const scenario = getScenario();

const speciesSelect = document.getElementById("speciesSelect");
const climateSelect = document.getElementById("climateSelect");
const degradationSlider = document.getElementById("degradationSlider");
const tradeoffSlider = document.getElementById("tradeoffSlider");
const riskSlider = document.getElementById("riskSlider");
const degradationVal = document.getElementById("degradationVal");
const tradeoffVal = document.getElementById("tradeoffVal");
const riskVal = document.getElementById("riskVal");
const latInput = document.getElementById("latInput");
const lonInput = document.getElementById("lonInput");
const applyLatLonBtn = document.getElementById("applyLatLonBtn");
const runStage2Btn = document.getElementById("runStage2Btn");
const siteStatus = document.getElementById("siteStatus");

let map;
let targetMarker;
let genetLayer;

function markerIcon(color) {
  return L.divIcon({
    className: "",
    html: `<div class="map-dot" style="background:${color}"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8]
  });
}

function targetIcon() {
  return L.divIcon({
    className: "",
    html: '<div class="map-dot pin-target"></div>',
    iconSize: [16, 16],
    iconAnchor: [8, 8]
  });
}

function syncScenarioFromInputs() {
  scenario.species = speciesSelect.value;
  scenario.climate = climateSelect.value;
  scenario.degradation = Number(degradationSlider.value);
  scenario.tradeoff = Number(tradeoffSlider.value);
  scenario.riskTolerance = Number(riskSlider.value);

  degradationVal.textContent = (scenario.degradation / 100).toFixed(2);
  tradeoffVal.textContent = (scenario.tradeoff / 100).toFixed(2);
  riskVal.textContent = (scenario.riskTolerance / 100).toFixed(2);

  saveScenario(scenario);
}

function updateTargetMarker() {
  if (!map) {
    return;
  }

  if (targetMarker) {
    map.removeLayer(targetMarker);
  }

  targetMarker = L.marker([scenario.target.lat, scenario.target.lon], { icon: targetIcon() }).addTo(map);
  targetMarker.bindPopup(`Restoration target<br>${scenario.target.label || "Custom site"}`);
  latInput.value = String(scenario.target.lat.toFixed(4));
  lonInput.value = String(scenario.target.lon.toFixed(4));
  siteStatus.textContent = `Target site: ${scenario.target.lat.toFixed(4)}, ${scenario.target.lon.toFixed(4)}`;
}

function drawGenets() {
  if (!map) {
    return;
  }
  if (genetLayer) {
    map.removeLayer(genetLayer);
  }
  genetLayer = L.layerGroup();

  getGenets().forEach((genet) => {
    const color = geneticColor(genet.gdiff);
    const marker = L.marker([genet.lat, genet.lon], { icon: markerIcon(color) });
    marker.bindPopup(
      `${genet.id}<br>${speciesName(genet.species)}<br>${genet.site}<br>Genetic differentiation ${genet.gdiff.toFixed(2)}`
    );
    marker.addTo(genetLayer);
  });

  genetLayer.addTo(map);
}

function buildMap() {
  map = L.map("stage1Map", { center: [20.3, -77.8], zoom: 5, minZoom: 3 });
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(map);

  drawGenets();
  updateTargetMarker();

  map.on("click", (event) => {
    scenario.target = {
      lat: Number(event.latlng.lat.toFixed(4)),
      lon: Number(event.latlng.lng.toFixed(4)),
      label: "Map-selected site"
    };
    saveScenario(scenario);
    updateTargetMarker();
  });
}

function initForm() {
  speciesSelect.innerHTML = "";
  SPECIES.forEach((species) => {
    const option = document.createElement("option");
    option.value = species.id;
    option.textContent = species.name;
    option.selected = species.id === scenario.species;
    speciesSelect.appendChild(option);
  });

  climateSelect.value = scenario.climate;
  degradationSlider.value = String(scenario.degradation);
  tradeoffSlider.value = String(scenario.tradeoff);
  riskSlider.value = String(scenario.riskTolerance);
  latInput.value = String(scenario.target.lat.toFixed(4));
  lonInput.value = String(scenario.target.lon.toFixed(4));
  syncScenarioFromInputs();
}

[speciesSelect, climateSelect, degradationSlider, tradeoffSlider, riskSlider].forEach((el) => {
  el.addEventListener("input", syncScenarioFromInputs);
  el.addEventListener("change", syncScenarioFromInputs);
});

applyLatLonBtn.addEventListener("click", () => {
  const lat = Number(latInput.value);
  const lon = Number(lonInput.value);
  if (Number.isNaN(lat) || Number.isNaN(lon) || lat > 90 || lat < -90 || lon > 180 || lon < -180) {
    siteStatus.textContent = "Enter valid latitude and longitude values.";
    return;
  }

  scenario.target = {
    lat: Number(lat.toFixed(4)),
    lon: Number(lon.toFixed(4)),
    label: "Manual coordinate site"
  };
  saveScenario(scenario);
  updateTargetMarker();
  map.setView([scenario.target.lat, scenario.target.lon], 6, { animate: true });
});

runStage2Btn.addEventListener("click", () => {
  syncScenarioFromInputs();
  window.location.href = "overview.html";
});

initForm();
buildMap();
