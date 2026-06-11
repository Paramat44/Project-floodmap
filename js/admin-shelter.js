let editId = null;

document.addEventListener("DOMContentLoaded", function () {

    const role = localStorage.getItem("role");

    const menuLevel = document.getElementById("menu-level");
    const menuEvac = document.getElementById("menu-evac");

   if (role === "shelter") {

    // ซ่อนเมนูที่ไม่เกี่ยว
    if (menuLevel) menuLevel.style.display = "none";
    if (menuEvac) menuEvac.style.display = "none";

}

    loadShelters();

    // ปุ่ม logout
    const logoutBtn = document.querySelector(".logout");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {
            window.location.href = "login.html";
        });
    }

    const levelBtn = document.querySelector(".manage-level");
    if (levelBtn) {
        levelBtn.addEventListener("click", function () {
            window.location.href = "admin-level.html";
        });
    }

    const EvacBtn = document.querySelector(".manage-evac");
    if (EvacBtn) {
        EvacBtn.addEventListener("click", function () {
            window.location.href = "admin-evac.html";
        });
    }


    console.log("NAME FROM STORAGE:", localStorage.getItem("name"));

    const name = localStorage.getItem("name");
    const nameEl = document.getElementById("adminName");

    console.log("NAME:", name);

    if (nameEl) {
        nameEl.textContent = name ? "👤 " + name : "ไม่พบชื่อ";
    }

    // เปิด Modal
    document.getElementById("addBtn").addEventListener("click", function () {
        editId = null;
        document.getElementById("modalTitle").innerText = "เพิ่มศูนย์อพยพ";
        document.getElementById("addModal").classList.add("active");
    });

    // submit form
    document.getElementById("addForm").addEventListener("submit", function(e) {
    e.preventDefault();

    saveShelter();
});

});


// ==========================
// คำนวณสถานะ
// ==========================
function getStatusLevel(current, capacity) {

    current = parseInt(current);
    capacity = parseInt(capacity);

    if (current >= capacity) {
        return { text: "เต็ม", class: "status-red" };
    } 
    else if (current >= capacity * 0.7) {
        return { text: "ใกล้เต็ม", class: "status-yellow" };
    } 
    else {
        return { text: "ว่าง", class: "status-green" };
    }
}


// ==========================
// โหลดข้อมูล
// ==========================
function loadShelters() {

    fetch("flood_api/getShelters.php")
        .then(res => res.json())
        .then(data => {

            const table = document.getElementById("shelterTable");
            table.innerHTML = "";

            data.forEach(shelter => {

                const status = getStatusLevel(shelter.current, shelter.capacity);


                table.innerHTML += `
                    <tr>
                        <td>${shelter.name}</td>
                        <td>${shelter.zone}</td>
                        <td>${shelter.capacity}</td>
                        <td>${shelter.current}</td>
                        <td>${shelter.latitude}, ${shelter.longitude}</td>
                        <td>
                            <span class="status-badge ${status.class}">
                                ${status.text}
                            </span>
                        </td>
                        <td>
                            <button class="btn-edit"
                                onclick="editShelter(${shelter.id})">
                                แก้ไข
                            </button>

                            <button class="btn-delete"
                                onclick="deleteShelter(${shelter.id})">
                                ลบ
                            </button>
                        </td>
                    </tr>
                `;
            });

        })
        .catch(err => console.error("โหลดข้อมูลผิดพลาด:", err));
}


// ==========================
// ปิด Modal
// ==========================
function closeModal() {

    editId = null;

    document.getElementById("modalTitle").innerText = "เพิ่มศูนย์อพยพ";
    document.getElementById("addModal").classList.remove("active");
    document.getElementById("addForm").reset();
}


// ==========================
// เพิ่ม / แก้ไข
// ==========================
function saveShelter() {

    const data = {
        id: editId,
        name: document.getElementById("name").value,
        zone: document.getElementById("zone").value,
        capacity: document.getElementById("capacity").value,
        latitude: document.getElementById("latitude").value,
        longitude: document.getElementById("longitude").value
    };

    console.log("editId:", editId);

    const url = editId 
        ? "flood_api/updateShelter.php"
        : "flood_api/addShelter.php";

    fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    })
    .then(res => res.json())
    .then(res => {
        alert(res.message);
            closeModal();
            loadShelters(); 
    });
}


// ==========================
// แก้ไข
// ==========================
function editShelter(id) {

    fetch("flood_api/getShelters.php")
        .then(res => res.json())
        .then(data => {

            const shelter = data.find(s => s.id == id);

            editId = id;

            document.getElementById("modalTitle").innerText = "แก้ไขศูนย์อพยพ";

            document.getElementById("name").value = shelter.name;
            document.getElementById("zone").value = shelter.zone;
            document.getElementById("capacity").value = shelter.capacity;
            document.getElementById("latitude").value = shelter.latitude;
            document.getElementById("longitude").value = shelter.longitude;

            document.getElementById("addModal").classList.add("active");
        });
}


// ==========================
// ลบ
// ==========================
function deleteShelter(id) {

    if (!confirm("ต้องการลบข้อมูลนี้หรือไม่?")) return;

    fetch("flood_api/deleteShelter.php?id=" + id)
        .then(res => res.json())
        .then(data => {
            alert(data.message);
            loadShelters();
        })
        .catch(err => console.error("ลบข้อมูลผิดพลาด:", err));
}