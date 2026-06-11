let editId = null;

document.addEventListener("DOMContentLoaded", function () {

    const role = localStorage.getItem("role");

    const menuEvac = document.getElementById("menu-evac");
    const menuShelter = document.getElementById("menu-shelter");

   if (role === "level") {

    // ซ่อนเมนูที่ไม่เกี่ยว
    if (menuEvac) menuEvac.style.display = "none";
    if (menuShelter) menuShelter.style.display = "none";

}

    // ปุ่ม logout
    const logoutBtn = document.querySelector(".logout");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {
            window.location.href = "login.html";
        });
    }

    const EvacBtn = document.querySelector(".manage-evac");
    if (EvacBtn) {
        EvacBtn.addEventListener("click", function () {
            window.location.href = "admin-evac.html";
        });
    }

    const adminBtn = document.querySelector(".admin-page");
    if (adminBtn) {
        adminBtn.addEventListener("click", function () {
            window.location.href = "admin.html";
        });
    }

    const shelterBtn = document.querySelector(".manage-shelter");
    if (shelterBtn) {
        shelterBtn.addEventListener("click", function () {
            window.location.href = "admin-shelter.html";
        });
    }

    console.log("NAME FROM STORAGE:", localStorage.getItem("name"));

    const name = localStorage.getItem("name");
    const nameEl = document.getElementById("adminName");

    console.log("NAME:", name);

    if (nameEl) {
        nameEl.textContent = name ? "👤 " + name : "ไม่พบชื่อ";
    }

});



function getStatusLevel(volumn) {

    volumn = parseInt(volumn);

    if (volumn >= 120) {
        return { text: "อพยพทันที", class: "status-red" };
    } 
    else if (volumn > 60) {
        return { text: "เฝ้าระวัง", class: "status-yellow" };
    } 
    else {
        return { text: "ปลอดภัย", class: "status-green" };
    }
}

document.addEventListener("DOMContentLoaded", function () {

    loadLevels();

    const modal = document.getElementById("addModal");
    const btn = document.getElementById("addBtn");
  

    btn.addEventListener("click", function () {
        modal.classList.add("active");
    });

    document.getElementById("addForm").addEventListener("submit", function(e) {
        e.preventDefault();
        addLevels();
    });

});

function loadLevels() {

fetch("flood_api/getWaterLevels.php")
        .then(res => res.json())
        .then(data => {

            const table = document.getElementById("waterTable");
            table.innerHTML = "";

            data.forEach(level => {

                const status = getStatusLevel(level.volumn);

                table.innerHTML += `
                    <tr>
                        <td>${level.name}</td>
                        <td>${level.volumn}</td>
                        <td>
                            <span class="status-badge ${status.class}">
                                ${status.text}
                            </span>
                         </td>
                        <td>
                            <button class="btn-edit"
                                onclick="editLevel(${level.id}, '${level.name}', ${level.volumn})">
                                แก้ไข
                            </button>
                            <button class="btn-delete"
                                onclick="deleteLevel(${level.id})">
                                ลบ
                            </button>
                        </td>
                    </tr>
                `;
            });

        })
        .catch(err => {
            console.error("โหลดข้อมูลผิดพลาด:", err);
        alert("โหลดข้อมูลไม่สำเร็จ");
        });

}

// ==========================
// ปิด Modal
// ==========================
function closeModal() {
    document.getElementById("modalTitle").innerText = "เพิ่มข้อมูลระดับน้ำ";
    document.getElementById("addModal").classList.remove("active");
    document.getElementById("addForm").reset();
    editId = null;
}

// ==========================
// เพิ่ม / แก้ไข
// ==========================
function addLevels() {

    const name = document.getElementById("name").value;
    const volumn = document.getElementById("volumn").value;

    const url = editId ? "flood_api/updateWaterLevel.php"
                       : "flood_api/addWaterLevel.php";

    fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            id: editId,
            name: name,
            volumn: volumn
        })
    })
    .then(res => {
        if (!res.ok) {
            throw new Error("Server error");
        }
        return res.json();
    })
    .then(data => {
        alert(data.message);
        closeModal();
        loadLevels();
    })
    .catch(err => {
        console.error("เกิดข้อผิดพลาด:", err);
        alert("บันทึกข้อมูลไม่สำเร็จ");
    });
}


// ==========================
// แก้ไข
// ==========================
function editLevel(id, name, volumn) {

    editId = id;

    document.getElementById("modalTitle").innerText = "แก้ไขข้อมูลระดับน้ำ";

    document.getElementById("name").value = name;
    document.getElementById("volumn").value = volumn;

    document.getElementById("addModal").classList.add("active");
}


// ==========================
// ลบ
// ==========================
function deleteLevel(id) {

    if (!confirm("ต้องการลบข้อมูลนี้หรือไม่?")) return;

    fetch("flood_api/deleteWaterLevel.php?id=" + id)
        .then(res => res.json())
        .then(data => {
            alert(data.message);
            loadLevels();
        })
        .catch(err => {
            console.error("ลบข้อมูลผิดพลาด:", err);
            alert("ลบข้อมูลไม่สำเร็จ");
        });
}