// Koordinat diturunkan langsung dari Point di KML, lalu dinormalisasi ke viewBox 1000x680.
/*
 * Lengkah - aplikasi penunjuk rute kampus.
 * File ini mengelola data tampilan, pencarian lokasi, interaksi peta,
 * pembangunan graf, Dijkstra, rute alternatif, dan pembaruan hasil UI.
 * Konstanta positions dan normalEdges harus tetap sinkron dengan KML/data laporan.
 */

const positions = {
  1: [781, 604], 2: [599, 608], 3: [229, 610], 4: [281, 436],
  5: [147, 499], 6: [300, 562], 7: [469, 432], 8: [700, 411],
  9: [583, 241], 10: [560, 340], 11: [374, 300], 12: [462, 193],
  13: [70, 237], 14: [105, 70], 15: [213, 242], 16: [314, 190],
  17: [854, 545], 18: [930, 246], 19: [910, 170], 20: [563, 175],
  21: [239, 128], 22: [840, 384]
};

const spots = [
  { id: 1, name: "Gerbang 1" }, { id: 2, name: "Gerbang 2" },
  { id: 3, name: "Gerbang 3" }, { id: 4, name: "Lapangan" },
  { id: 5, name: "Masjid" }, { id: 6, name: "Kantin" },
  { id: 7, name: "Gedung Baru" }, { id: 8, name: "Gedung Biru" },
  { id: 9, name: "Gedung belakang" }, { id: 10, name: "Taman bundar" },
  { id: 11, name: "Gedung belakang 2" }, { id: 12, name: "Gedung E" },
  { id: 13, name: "Taman Multiliterasi" }, { id: 14, name: "Asrama Perempuan" },
  { id: 15, name: "Parkiran depan labschool" }, { id: 16, name: "Labschool PGSD" },
  { id: 17, name: "Kolam" }, { id: 18, name: "GateBall" },
  { id: 19, name: "Parkiran Sementara" }, { id: 20, name: "Parkiran Dosen" },
  { id: 21, name: "Parkiran Asrama" }, { id: 22, name: "Lapangan Hitam" }
];

const restrictedSpots = new Set([2, 3, 4]);

const normalEdges = [
  [22,8,33.4],[1,8,48.1],[17,8,47.4],[18,8,65.9],[19,8,74.2],
  [5,6,38.7],[6,7,49.7],[19,9,78.3],[9,7,51.3],[9,8,47.7],
  [20,9,16],[11,7,37.8],[4,7,44.1],[15,5,61.3],[15,11,39.9],
  [15,4,47.5],[13,15,33.6],[14,13,39.3],[14,21,34.2],[21,13,46.9],
  [21,15,26.8],[15,16,26.4],[16,12,34.8],[12,11,32.3],[12,9,30.5],
  [19,18,18.2],[18,22,38.2],[22,17,37],[1,17,21.9],[20,12,23.9],
  [19,20,81.3],[13,5,63],[12,7,55.1],[11,4,38.1],[5,4,34.7],
  [10,7,29.9],[9,10,23.4],[8,7,54.2],[8,10,36.5],
  [3,5,108.8],[3,6,70.7],[2,8,119.4],[2,7,69.6]
];

const startSelect = document.querySelector("#start");
const destinationSelect = document.querySelector("#destination");
const form = document.querySelector("#route-form");
const result = document.querySelector("#result");
const edgeLayer = document.querySelector("#edge-layer");
const routeLayer = document.querySelector("#route-layer");
const nodeLayer = document.querySelector("#node-layer");
const mapStatus = document.querySelector("#map-status");
const locationPicker = document.querySelector("#location-picker");
const pickerTitle = document.querySelector("#location-picker-title");
const pickerSearch = document.querySelector("#spot-search");
const pickerResults = document.querySelector("#picker-results");
const pickerClose = document.querySelector("#picker-close");
const openStartPicker = document.querySelector("#open-start-picker");
const openDestinationPicker = document.querySelector("#open-destination-picker");
const pickStart = document.querySelector("#pick-start");
const pickDestination = document.querySelector("#pick-destination");
let selectionMode = null;
let pickerMode = null;
let pickerIndex = 0;

function svgElement(name, attributes = {}) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", name);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  return element;
}

function addEdges(edges) {
  edgeLayer.replaceChildren();
  edges.forEach(([a, b]) => {
    const [x1, y1] = positions[a];
    const [x2, y2] = positions[b];
    edgeLayer.append(svgElement("line", { x1, y1, x2, y2, class: "edge" }));
  });
}

function renderNodes() {
  nodeLayer.replaceChildren();
  spots.forEach(({ id, name }) => {
    if (!positions[id]) return;
    const [x, y] = positions[id];
    const group = svgElement("g", { class: "node", "data-id": id, tabindex: "0", role: "button", "aria-label": name });
    group.append(svgElement("circle", { cx: x, cy: y, r: 13 }));

    const idText = svgElement("text", { x, y, dy: "1px", class: "node-id" });
    idText.textContent = id;
    group.append(idText);

    const nameText = svgElement("text", {
      x: x + 16,
      y: y - 12,
      class: "node-name"
    });
    nameText.textContent = name;
    group.append(nameText);

    const tooltip = svgElement("title");
    tooltip.textContent = `${id}. ${name}`;
    group.append(tooltip);

    group.addEventListener("click", () => {
      if (selectionMode === "start") {
        setSpotValue(startSelect, id);
        selectionMode = null;
      } else if (selectionMode === "destination") {
        setSpotValue(destinationSelect, id);
        selectionMode = null;
      } else {
        setSpotValue(destinationSelect, id);
      }

      pickStart.classList.remove("active");
      pickDestination.classList.remove("active");
      form.requestSubmit();
    });
    nodeLayer.append(group);
  });
}

function drawRoute(route, alternative = false) {
  for (let i = 0; i < route.length - 1; i += 1) {
    const [x1, y1] = positions[route[i]];
    const [x2, y2] = positions[route[i + 1]];
    routeLayer.append(svgElement("line", {
      x1, y1, x2, y2,
      class: alternative ? "route-edge dashed" : "route-edge"
    }));
  }
}

function markNodes(start, destination) {
  document.querySelectorAll(".node").forEach((node) => {
    node.classList.remove("selected", "destination", "closed");
    const id = Number(node.dataset.id);
    if (id === start) node.classList.add("selected");
    if (id === destination) node.classList.add("destination");
    if (restrictedSpots.has(id) && document.querySelector("input[name='condition']:checked")?.value === "renovation") {
      node.classList.add("closed");
    }
  });
}

function spotName(id) {
  return spots.find((spot) => spot.id === id)?.name || String(id);
}

function routeName(route) {
  return route.map(spotName).join(" - ");
}

// Mengubah daftar sisi berbobot menjadi daftar tetangga tak berarah.
function buildGraph(edges) {
  const graph = {};
  edges.forEach(([a, b, distance]) => {
    graph[a] ||= [];
    graph[b] ||= [];
    graph[a].push([b, distance]);
    graph[b].push([a, distance]);
  });
  return graph;
}

// Mencari jarak dan urutan simpul terpendek menggunakan Dijkstra.
function dijkstra(graph, start, destination) {
  const distances = { [start]: 0 };
  const previous = {};
  const queue = [[0, start]];

  while (queue.length) {
    queue.sort((a, b) => a[0] - b[0]);
    const [currentDistance, current] = queue.shift();
    if (current === destination) break;
    if (currentDistance > (distances[current] ?? Infinity)) continue;

    (graph[current] || []).forEach(([neighbor, weight]) => {
      const nextDistance = currentDistance + weight;
      if (nextDistance < (distances[neighbor] ?? Infinity)) {
        distances[neighbor] = nextDistance;
        previous[neighbor] = current;
        queue.push([nextDistance, neighbor]);
      }
    });
  }

  if (!(destination in distances)) return null;
  const route = [destination];
  while (route[route.length - 1] !== start) {
    route.push(previous[route[route.length - 1]]);
  }
  route.reverse();
  return { distance: Math.round(distances[destination] * 10) / 10, route };
}

// Mencari jalur sederhana lain dengan total tidak melebihi batas alternatif.
function alternativeRoutes(graph, start, destination, limit) {
  const results = [];

  function visit(current, route, total) {
    if (total > limit) return;
    if (current === destination) {
      results.push([Math.round(total * 10) / 10, [...route]]);
      return;
    }
    (graph[current] || []).forEach(([neighbor, weight]) => {
      if (!route.includes(neighbor)) {
        route.push(neighbor);
        visit(neighbor, route, total + weight);
        route.pop();
      }
    });
  }

  visit(start, [start], 0);
  results.sort((a, b) => a[0] - b[0]);
  return results;
}

function setSpotValue(input, id) {
  const spot = spots.find((item) => item.id === id);
  if (spot) input.value = `${spot.id}. ${spot.name}`;
}

function getSpotId(input) {
  const value = input.value.trim();
  const numericMatch = value.match(/^\d+/);
  if (numericMatch) {
    const id = Number(numericMatch[0]);
    if (spots.some((spot) => spot.id === id)) return id;
  }
  const exactName = spots.find((spot) => spot.name.toLowerCase() === value.toLowerCase());
  if (exactName) return exactName.id;

  const query = value.toLowerCase();
  const partialName = spots.find((spot) => spot.name.toLowerCase().includes(query));
  return partialName?.id;
}

// Custom picker: satu dialog dipakai untuk awal/tujuan agar pencarian tidak
// bergantung pada dropdown browser atau datalist.
function filteredSpots(query) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return spots;
  return spots.filter((spot) =>
    `${spot.id} ${spot.name}`.toLowerCase().includes(normalized)
  );
}

function renderPickerResults(query = "") {
  const matches = filteredSpots(query);
  pickerIndex = 0;
  pickerResults.replaceChildren();

  if (!matches.length) {
    const empty = document.createElement("p");
    empty.className = "picker-empty";
    empty.textContent = "Spot tidak ditemukan.";
    pickerResults.append(empty);
    return;
  }

  matches.forEach((spot, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `picker-result${index === 0 ? " active" : ""}`;
    button.setAttribute("role", "option");
    button.dataset.id = spot.id;
    button.innerHTML = `<span class="picker-result-id">${spot.id}</span><span class="picker-result-name">${spot.name}</span><span class="picker-result-arrow">→</span>`;
    button.addEventListener("click", () => selectSpotFromPicker(spot.id));
    pickerResults.append(button);
  });
}

function openLocationPicker(mode) {
  pickerMode = mode;
  pickerTitle.textContent = mode === "start" ? "Lokasi awal" : "Tujuan";
  pickerSearch.value = "";
  renderPickerResults();
  locationPicker.showModal();
  requestAnimationFrame(() => pickerSearch.focus());
}

function selectSpotFromPicker(id) {
  const input = pickerMode === "start" ? startSelect : destinationSelect;
  setSpotValue(input, id);
  locationPicker.close();
  form.requestSubmit();
}

pickerSearch.addEventListener("input", () => renderPickerResults(pickerSearch.value));
pickerClose.addEventListener("click", () => locationPicker.close());
locationPicker.addEventListener("click", (event) => {
  if (event.target === locationPicker) locationPicker.close();
});

pickerSearch.addEventListener("keydown", (event) => {
  const buttons = [...pickerResults.querySelectorAll(".picker-result")];
  if (!buttons.length) return;
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    pickerIndex = event.key === "ArrowDown"
      ? Math.min(pickerIndex + 1, buttons.length - 1)
      : Math.max(pickerIndex - 1, 0);
    buttons.forEach((button, index) => button.classList.toggle("active", index === pickerIndex));
    buttons[pickerIndex].scrollIntoView({ block: "nearest" });
  }
  if (event.key === "Enter") {
    event.preventDefault();
    selectSpotFromPicker(Number(buttons[pickerIndex].dataset.id));
  }
});

openStartPicker.addEventListener("click", () => openLocationPicker("start"));
openDestinationPicker.addEventListener("click", () => openLocationPicker("destination"));
startSelect.addEventListener("click", () => openLocationPicker("start"));
destinationSelect.addEventListener("click", () => openLocationPicker("destination"));

function loadSpots() {
  setSpotValue(startSelect, 18);
  setSpotValue(destinationSelect, 7);

  addEdges(normalEdges);
  renderNodes();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const start = getSpotId(startSelect);
  const destination = getSpotId(destinationSelect);
  if (!start || !destination) {
    result.innerHTML = '<div class="route-name"><strong>Lokasi tidak dikenali.</strong><br>Pilih nama atau nomor spot dari daftar pencarian.</div>';
    return;
  }
  const condition = document.querySelector("input[name='condition']:checked").value;

  result.innerHTML = '<p class="result-empty">Mencari rute...</p>';
  routeLayer.replaceChildren();
  addEdges(condition === "normal" ? normalEdges : normalEdges.filter(([a, b]) => !restrictedSpots.has(a) && !restrictedSpots.has(b)));

  markNodes(start, destination);

  if (start === destination) {
    result.innerHTML = '<div class="route-name"><strong>Anda sudah sampai di tujuan.</strong></div>';
  } else {
    const edges = condition === "normal"
      ? normalEdges
      : normalEdges.filter(([a, b]) => !restrictedSpots.has(a) && !restrictedSpots.has(b));
    const graph = buildGraph(edges);
    const shortest = dijkstra(graph, start, destination);

    if (!shortest) {
      result.innerHTML = '<div class="route-name"><strong>Tidak ada jalur yang tersedia.</strong><br>Spot ini terisolasi atau ditutup.</div>';
    } else {
      const alternatives = alternativeRoutes(graph, start, destination, shortest.distance * 1.3)
        .filter(([, route]) => route.join(",") !== shortest.route.join(","))
        .slice(0, 3);

      drawRoute(shortest.route);
      alternatives.forEach(([, route]) => drawRoute(route, true));

      const alternativeButtons = alternatives.map(([, route], index) => {
        const alternative = alternatives[index];
        return `<button class="alt-button" type="button" data-route="${route.join(",")}"><span>Alternatif ${index + 1}</span><span>${alternative[0]} m</span></button>`;
      }).join("");

      result.innerHTML = `
        <div class="result-distance"><strong>${shortest.distance}</strong><span>meter</span></div>
        <p class="route-name">${routeName(shortest.route)}</p>
        ${alternativeButtons ? `<div class="alternatives"><small>Rute alternatif</small>${alternativeButtons}</div>` : ""}
      `;

      document.querySelectorAll(".alt-button").forEach((button) => {
        button.addEventListener("click", () => {
          routeLayer.replaceChildren();
          drawRoute(shortest.route);
          drawRoute(button.dataset.route.split(",").map(Number), true);
        });
      });
    }
  }

  mapStatus.innerHTML = `<span class="status-dot"></span> Peta kondisi ${condition === "normal" ? "normal" : "akses terbatas"}`;
});

function activatePickMode(mode) {
  selectionMode = selectionMode === mode ? null : mode;
  pickStart.classList.toggle("active", selectionMode === "start");
  pickDestination.classList.toggle("active", selectionMode === "destination");
  const condition = document.querySelector("input[name='condition']:checked").value;
  const conditionLabel = condition === "normal" ? "normal" : "akses terbatas";
  mapStatus.innerHTML = selectionMode
    ? `<span class="status-dot"></span> Klik peta untuk memilih ${selectionMode === "start" ? "lokasi awal" : "tujuan"}`
    : `<span class="status-dot"></span> Peta kondisi ${conditionLabel}`;
}

pickStart.addEventListener("click", () => activatePickMode("start"));
pickDestination.addEventListener("click", () => activatePickMode("destination"));

[startSelect, destinationSelect].forEach((input) => {
  input.addEventListener("change", () => {
    const id = getSpotId(input);
    if (id) setSpotValue(input, id);
  });
});

document.querySelector("#swap").addEventListener("click", () => {
  const start = startSelect.value;
  startSelect.value = destinationSelect.value;
  destinationSelect.value = start;
  form.requestSubmit();
});

document.querySelectorAll("input[name='condition']").forEach((radio) => {
  radio.addEventListener("change", () => form.requestSubmit());
});

document.querySelector("#reset-map").addEventListener("click", () => {
  routeLayer.replaceChildren();
  document.querySelectorAll(".node").forEach((node) => node.classList.remove("selected", "destination", "closed"));
  const condition = document.querySelector("input[name='condition']:checked").value;
  addEdges(condition === "normal" ? normalEdges : normalEdges.filter(([a, b]) => !restrictedSpots.has(a) && !restrictedSpots.has(b)));
});

loadSpots();
form.requestSubmit();
