document.addEventListener("DOMContentLoaded", function () {

    const map = L.map('map').setView([7.008, 100.480], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    const container = document.getElementById("shelterContainer");

    fetch("flood_api/getShelters.php")
        .then(res => res.json())
        .then(data => {

            container.innerHTML = "";

            let currentZone = "";

            data.forEach(item => {

                // ✅ แปลงเป็นตัวเลขกันพลาด
                const current = parseInt(item.current);
                const capacity = parseInt(item.capacity);

                // ✅ คำนวณสถานะ
                let statusText = "";
                let statusClass = "";

                if (current >= capacity) {
                    statusText = "เต็มแล้ว";
                    statusClass = "status-full";
                } else if (current >= capacity * 0.8) {
                    statusText = "ใกล้เต็ม";
                    statusClass = "status-warning";
                } else {
                    statusText = "ว่าง";
                    statusClass = "status-available";
                }

                // 🔵 สร้าง marker บนแผนที่
                if (item.latitude && item.longitude) {
                    L.marker([item.latitude, item.longitude])
                        .addTo(map)
                        .bindPopup(`
                            <b>${item.name}</b><br>
                            สถานะ: ${statusText}<br>
                            ${current} / ${capacity} คน
                        `);
                }

                // 🔴 ถ้าเป็นโซนใหม่ ให้สร้างหัวข้อโซน
                if (item.zone !== currentZone) {
                    currentZone = item.zone;
                    container.innerHTML += `<h3>${item.zone}</h3>`;
                }

                // 🟢 สร้างการ์ด
                container.innerHTML += `
                    <div class="shelter-card">
                        <h3>${item.name}</h3>
                        <p>
                          ${statusText}
                          <span class="${statusClass}">
                            (${current} / ${capacity} คน)
                          </span>
                        </p>
                    </div>
                `;
            });

        })
        .catch(err => {
            console.error("โหลดข้อมูลผิดพลาด:", err);
        });

});