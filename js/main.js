// -------------------------
// 1. สร้างแผนที่
// -------------------------
const map = L.map('map').setView([7.005, 100.490], 13);

let zonesLayer = L.layerGroup().addTo(map);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '© OpenStreetMap contributors'
}).addTo(map);

// -------------------------
// Marker Icons
// -------------------------
const redIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',

  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const blueIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',

  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const startIcon = new L.Icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/64/64113.png',
  iconSize: [30, 30],
  iconAnchor: [15, 30]
});

const shelterImages = {
  1: "images/shelter1.jpg",
  10: "images/shelter3.jpg",
  12: "images/shelter5.jpg"
};

// -------------------------
// 2. จุดเริ่มต้นและปลายทาง
// -------------------------
let userLat = null;
let userLng = null;
let userMarker = null;
let alternativeRouteControl = null;

let nearestShelterId = null;


let startPoint = null;
let endPoint = null;

let startMarker = null;
let endMarker = null;
let routeControl = null;

let destinations = {};
let shelterMarkers = {};
let dangerZones = [];


document.addEventListener("DOMContentLoaded", function () {

  dangerZones = [];
  loadZones();
  
  fetch("flood_api/getShelters.php")
    .then(res => res.json())
    .then(data => {

      const allGroup = document.getElementById("allSheltersGroup");

      data.forEach(shelter => {

        destinations[shelter.id] = {
          name: shelter.name,
          lat: parseFloat(shelter.latitude),
          lng: parseFloat(shelter.longitude)
        };

        // เติม dropdown
        const option = document.createElement("option");
        option.value = shelter.id;
        option.textContent = shelter.name;
        allGroup.appendChild(option);

        // ปักหมุดบน map
        const marker = L.marker([shelter.latitude, shelter.longitude], { 
          icon: blueIcon
        }).addTo(map)
        .bindPopup(`
          <div style="width:200px">
            <img src="${shelterImages[shelter.id]}" style="width:100%; border-radius:8px;">
            <h4>${shelter.name}</h4>
            <p>ความจุ: ${shelter.capacity}</p>
            <p>ผู้พักปัจจุบัน: ${shelter.current}</p>
          </div>
        `);

        shelterMarkers[shelter.id] = marker;

      });

    })
    .catch(error => console.error(error)); 

});

function loadZones(){

  fetch("flood_api/getZones.php")
  .then(res => res.json())
  .then(zones => {

    zonesLayer.clearLayers();

    zones.forEach(zone => {

      let color = "green"; 

      if(zone.zone_type === "danger"){

      dangerZones.push(zone);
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

  })
  .catch(err => console.error("โหลด zone ไม่สำเร็จ", err));

}
// -------------------------
// 4. เลือกจุดปลายทางจาก dropdown
// -------------------------
document.getElementById("endSelect").addEventListener("change", function () {

  const selected = this.value;
  const point = destinations[selected];

  if (!point) return;

  endPoint = L.latLng(point.lat, point.lng);

  if (endMarker) map.removeLayer(endMarker);

  // ถ้าเป็นศูนย์ที่ใกล้ที่สุดให้ใช้สีแดง
  let icon = blueIcon;
  if (selected === nearestShelterId) {
      icon = redIcon;
  }

  endMarker = L.marker(endPoint, { icon: icon }).addTo(map)
    .bindTooltip(point.name + " (จุดปลายทาง)", {
      permanent: true,
      direction: "top",
      offset: [0, -10]
    })
    .openTooltip();

  map.setView(endPoint, 15);

  updateStatus();
});

// -------------------------
// 5. ใช้ตำแหน่งปัจจุบัน (GPS) เป็นจุดเริ่มต้น
// -------------------------
function useMyLocation() {
  if (!navigator.geolocation) {
    alert("เบราว์เซอร์ไม่รองรับ GPS");
    return;
  }

  navigator.geolocation.getCurrentPosition(function(position) {

    userLat = position.coords.latitude;
    userLng = position.coords.longitude;

    startPoint = L.latLng(userLat, userLng); // 🔥 สำคัญมาก

    if (startMarker) map.removeLayer(startMarker);

    startMarker = L.marker(startPoint, { icon: startIcon })
      .addTo(map)
      .bindTooltip("ตำแหน่งของคุณ (จุดเริ่มต้น)", {
        permanent: true,
        direction: "top",
        offset: [0, -10]
      })
      .openTooltip();

    map.setView(startPoint, 15);

    calculateNearestShelter();
    updateStatus();

  });
}

// -------------------------
// 6. แสดง Route 1 (สั้นที่สุด)
// -------------------------

let routingLoading = false;

function showRoute() {

  if (!startPoint || !endPoint) {
    alert("กรุณาเลือกจุดเริ่มต้นและจุดปลายทางก่อน");
    return;
  }

  clearRoutes();

  if (routingLoading) return;
  routingLoading = true;

  routeControl = L.Routing.control({

    waypoints: [startPoint, endPoint],

    routeWhileDragging: false,
    show: false,
    addWaypoints: false,

    showAlternatives: true,
    alternatives: true,

    lineOptions: {
      styles: [{ color: 'red', weight: 5 }]
    },

    altLineOptions: {
      styles: [{ color: 'blue', weight: 4, dashArray: '6,10' }]
    },

    createMarker: () => null,

    router: L.Routing.osrmv1({
      serviceUrl: "https://routing.openstreetmap.de/routed-car/route/v1",
      timeout: 30000
    })

  }).addTo(map);

  routeControl.on('routesfound', function (e) {

    routingLoading = false;

    const routes = e.routes;

    if (!routes || routes.length === 0) {
      alert("ไม่พบเส้นทาง");
      return;
    }

    let safeRoute = null;
    let mainRouteIntersects = false;

    routes.forEach((route, index) => {

      const coords = route.coordinates.map(c => [c.lng, c.lat]);

      const intersects = routeIntersectsZone(coords, dangerZones);

      if (index === 0) {
        mainRouteIntersects = intersects;
      }

      if (!intersects && !safeRoute) {
        safeRoute = route;
      }

    });

    // แสดงระยะทาง
    let distance1 = "-";
    let distance2 = "-";

    if (routes[0]) {
      distance1 = (routes[0].summary.totalDistance / 1000).toFixed(2);
    }

    if (routes[1]) {
      distance2 = (routes[1].summary.totalDistance / 1000).toFixed(2);
    }

    updateDistance(distance1, distance2);


    // ถ้า route หลักผ่านน้ำ
    if (mainRouteIntersects) {

      if (safeRoute) {

        alert("Route หลักผ่านพื้นที่น้ำท่วม เปลี่ยนเป็นเส้นทางปลอดภัย");

        clearRoutes();

        routeControl = L.Routing.control({

          waypoints: [startPoint, endPoint],

          routeWhileDragging: false,
          show: false,
          addWaypoints: false,

          lineOptions: {
            styles: [{ color: 'green', weight: 5 }]
          },

          createMarker: () => null,

          router: L.Routing.osrmv1({
            serviceUrl: "https://routing.openstreetmap.de/routed-car/route/v1",
            timeout: 30000
          })

        }).addTo(map);

      } else {

        alert("ทุกเส้นทางผ่านพื้นที่น้ำท่วม แสดงเส้นทางที่ดีที่สุด");

      }

    }

  });

  routeControl.on('routingerror', function (e) {

    routingLoading = false;

    console.error("Routing error:", e.error);

    alert("ไม่สามารถหาเส้นทางได้ กรุณาลองใหม่");

  });

}

// -------------------------
// 8. ล้างเส้นทาง
// -------------------------
function clearRoutes() {

  if (routeControl) {
      map.removeControl(routeControl);
      routeControl = null;
  } 

  if(alternativeRouteControl){
    map.removeControl(alternativeRouteControl);
    alternativeRouteControl = null;
  }

  document.getElementById("distance").innerHTML = `
    <strong>ระยะทาง</strong><br>
    Route 1: - <br>
    Route 2: -
  `;
}

// -------------------------
// 9. อัปเดตสถานะ
// -------------------------
function updateStatus() {
  const startText = startPoint ? "✔️ เลือกแล้ว" : "❌ ยังไม่เลือก";
  const endText = endPoint ? "✔️ เลือกแล้ว" : "❌ ยังไม่เลือก";

  document.getElementById("status").innerHTML = `
    จุดเริ่มต้น: ${startText}<br>
    จุดปลายทาง: ${endText}
  `;
}

// -------------------------
// 10. อัปเดตระยะทาง
// -------------------------
let route1Distance = "-";
let route2Distance = "-";

function updateDistance(r1, r2) {
  if (r1 !== null) route1Distance = r1;
  if (r2 !== null) route2Distance = r2;

  document.getElementById("distance").innerHTML = `
    <strong>ระยะทาง</strong><br>
    Route 1: ${route1Distance} กม.<br>
    Route 2: ${route2Distance} กม.
  `;
}

// เรียกครั้งแรก
updateStatus();

function showPopup(level) {
    const popup = document.getElementById("popupBox");
    const title = document.getElementById("alertTitle");
    const message = document.getElementById("alertMessage");

    // ล้าง class เดิมก่อน
    popup.classList.remove("safe", "warning", "danger");

    if (level === "green") {
        popup.classList.add("safe");
        title.innerText = "🟢 สถานะปลอดภัย";
        message.innerText = "ระดับน้ำอยู่ในเกณฑ์ปกติ";
    }

    else if (level === "yellow") {
        popup.classList.add("warning");
        title.innerText = "🟡 เตรียมตัวอพยพ";
        message.innerText = "ระดับน้ำเริ่มสูงขึ้น โปรดเตรียมความพร้อม";
    }

    else if (level === "red") {
        popup.classList.add("danger");
        title.innerText = "🔴 อพยพทันที!";
        message.innerText = "ระดับน้ำอยู่ในขั้นอันตราย กรุณาอพยพไปยังจุดปลอดภัยทันที";
    }

    document.getElementById("alertOverlay").style.display = "flex";
}

function closePopup() {
    document.getElementById("alertOverlay").style.display = "none";
}

let popupShown = false;

function checkWaterLevel(level){

    level = parseFloat(level);

    if(popupShown) return;

    if(level < 2){
        showPopup("green");
    }
    else if(level < 3){
        showPopup("yellow");
    }
    else{
        showPopup("red");
    }

    popupShown = true;
}

function generateWaterLevel() {

    let waterLevel = (1.5 + Math.random() * 2.5).toFixed(2);

    checkWaterLevel(waterLevel);
}

document.addEventListener("DOMContentLoaded", function() {

    generateWaterLevel(); 
    setInterval(generateWaterLevel, 5000);

});

function getDistance(lat1, lon1, lat2, lon2) {

    const R = 6371; // km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;

    const a =
        Math.sin(dLat/2) * Math.sin(dLat/2) +
        Math.cos(lat1 * Math.PI/180) *
        Math.cos(lat2 * Math.PI/180) *
        Math.sin(dLon/2) *
        Math.sin(dLon/2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c;
}

function calculateNearestShelter() {

    if (!userLat || !userLng) return;

    let minDistance = Infinity;
    let nearestId = null;

    for (let id in destinations) {

        const shelter = destinations[id];

        const distance = getDistance(
            userLat,
            userLng,
            shelter.lat,
            shelter.lng
        );

        if (distance < minDistance) {
            minDistance = distance;
            nearestId = id;
        }
    }

    // รีเซ็ต marker ทุกอันเป็นสีน้ำเงิน
    for (let id in shelterMarkers) {
        shelterMarkers[id].setIcon(blueIcon);
    }

    // เปลี่ยน marker ศูนย์ที่ใกล้ที่สุดเป็นสีแดง
    if (nearestId) {

      nearestShelterId = nearestId;

        shelterMarkers[nearestId].setIcon(redIcon);

        const recommendGroup = document.getElementById("recommendedGroup");
        recommendGroup.innerHTML = "";

        const option = document.createElement("option");
        option.value = nearestId;
        option.textContent = "แนะนำ : " + destinations[nearestId].name;

        recommendGroup.appendChild(option);
    }
}

function getMarkerIcon(type){

  if(type === "recommended"){
      return redIcon;   // ศูนย์อพยพแนะนำ
  }

  return blueIcon;      // ศูนย์อพยพทั่วไป
}

function routeIntersectsZone(routeCoords, zones){

  const routeLine = turf.lineString(routeCoords);

  for(let zone of zones){

    let coords = zone.coordinates.map(c => [c[1], c[0]]);

    if(coords[0][0] !== coords[coords.length-1][0] ||
       coords[0][1] !== coords[coords.length-1][1]){

      coords.push(coords[0]);
    }

    const polygon = turf.polygon([coords]);

    if(turf.booleanIntersects(routeLine, polygon)){
      return true;
    }

  }

  return false;
}
