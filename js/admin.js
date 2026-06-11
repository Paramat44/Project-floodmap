document.addEventListener("DOMContentLoaded", function () {

    // ปุ่ม logout
    const logoutBtn = document.querySelector(".logout");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {
            window.location.href = "login.html";
        });
    }

    const shelterBtn = document.querySelector(".manage-shelter");
    if (shelterBtn) {
        shelterBtn.addEventListener("click", function () {
            window.location.href = "admin-shelter.html";
        });
    }

    const levelBtn = document.querySelector(".manage-level");
    if (levelBtn) {
        levelBtn.addEventListener("click", function () {
            window.location.href = "admin-level.html";
        });
    }

    const adminBtn = document.querySelector(".admin-page");
    if (adminBtn) {
        adminBtn.addEventListener("click", function () {
            window.location.href = "admin.html";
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

});
