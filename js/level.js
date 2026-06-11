document.addEventListener("DOMContentLoaded", function () {

const map = L.map('map').setView([7.008, 100.480], 13);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '© OpenStreetMap contributors'
}).addTo(map);

const tableBody = document.getElementById("zoneTable");
let markersLayer = L.layerGroup().addTo(map);
let zonesLayer = L.layerGroup().addTo(map);

const warningLevel = 60;
const dangerLevel = 120;

// ======================
// STATUS
// ======================

function getColor(volumn) {
  if (volumn >= dangerLevel) return "red";
  if (volumn >= warningLevel) return "yellow";
  return "green";
}

function getStatus(volumn) {
  if (volumn >= dangerLevel) return "ควรอพยพทันที";
  if (volumn >= warningLevel) return "เฝ้าระวัง";
  return "ปลอดภัย";
}

function getLevelClass(volumn) {
  if (volumn >= dangerLevel) return "level-red";
  if (volumn>= warningLevel) return "level-yellow";
  return "level-green";
}

// ======================
// MARKER
// ======================

function renderMarkers(data) {

  markersLayer.clearLayers();
  tableBody.innerHTML = "";

  data.forEach(point => {

    const volumn = parseFloat(point.volumn);

    L.marker([parseFloat(point.lat), parseFloat(point.lng)])
      .addTo(markersLayer)
      .bindPopup(`
        วันที่: ${point.record_date}<br>
        <b>${point.name}</b><br>
        เขต: ${point.zone_name || '-'}<br>
        ระดับน้ำ: ${volumn} มม.<br>
        สถานะ: ${getStatus(volumn)}
      `);

    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${point.record_date}</td>
      <td>${point.name}</td>
      <td>${point.zone_name || '-'}</td>
      <td>${volumn}</td>
      <td class="${getLevelClass(volumn)}">
        ${getStatus(volumn)}
      </td>
    `;
    tableBody.appendChild(row);
  });
}

// ======================
// LOAD WATER LEVELS
// ======================

fetch("flood_api/getWaterLevels.php")
  .then(res => res.json())
  .then(data => {
    renderMarkers(data);
  });

// ======================
// LOAD ZONES
// ======================

fetch("flood_api/getZones.php")
  .then(res => res.json())
  .then(zones => {

    zonesLayer.clearLayers();

    zones.forEach(zone => {

  let color = "green"; // default

  if (zone.zone_type === "danger") {
    color = "red";
  } else if (zone.zone_type === "yellow") {
    color = "yellow";
  } else if (zone.zone_type === "green") {
    color = "green";
  }

  L.polygon(zone.coordinates, {
    color: color,
    fillColor: color,
    fillOpacity: 0.4
  })
  .addTo(zonesLayer)
  .bindPopup(`<b>${zone.zone_name}</b>`);

});

  });

});