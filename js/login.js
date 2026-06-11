document.addEventListener("DOMContentLoaded", function () {

    const form = document.getElementById("loginForm");

    form.addEventListener("submit", function (e) {
        e.preventDefault(); // สำคัญมาก

        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        fetch("http://localhost/floodmap/flood_api/login.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        })
        .then(res => res.json())
        .then(data => {
            console.log("Response:", data);
            console.log("SET NAME:", data.name);

            if (data.success) {

                // 🔥 เก็บ role ไว้ใช้
                localStorage.setItem("name", data.name);
                localStorage.setItem("role", data.role);

                // 🔥 redirect ตาม role
                if (data.role === "shelter") {
                    window.location.href = "admin-shelter.html";
                } 
                else if (data.role === "level") {
                    window.location.href = "admin-level.html";
                } 
                else if (data.role === "evac") {
                    window.location.href = "admin-evac.html";
                } 
                else if (data.role === "super") {
                    window.location.href = "admin-shelter.html";
                }
                else {
                    window.location.href = "admin.html";
                }

            } else {
                document.getElementById("errorMsg").innerText = data.message;
            }
        })
        .catch(error => console.error("Error:", error));
        
    });

});