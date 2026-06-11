let editId = null;

document.addEventListener("DOMContentLoaded", function(){

   const role = localStorage.getItem("role");

    const menuLevel = document.getElementById("menu-level");
    const menuShelter = document.getElementById("menu-shelter");

   if (role === "evac") {

    // ซ่อนเมนูที่ไม่เกี่ยว
    if (menuLevel) menuLevel.style.display = "none";
    if (menuShelter) menuShelter.style.display = "none";

}


loadEvac();
loadShelterDropdown();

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


document.getElementById("addBtn").onclick = () =>{
editId = null;
document.getElementById("evacForm").reset();
document.getElementById("addModal").classList.add("active");
};

document.getElementById("evacForm").addEventListener("submit",function(e){
e.preventDefault();
saveEvac();
});

});


function loadEvac(){

fetch("flood_api/getEvac.php")
.then(res=>res.json())
.then(data=>{

const table = document.getElementById("evacTable");
table.innerHTML="";

data.forEach(e=>{

table.innerHTML += `
<tr>
<td>${e.name}</td>
<td>${e.age}</td>
<td>${e.gender}</td>
<td>${e.phone}</td>
<td>${e.shelter_name}</td>
<td>${e.checkin_time}</td>

<td>
<button class="btn-edit" onclick="editEvac(${e.id})">แก้ไข</button>
<button class="btn-delete" onclick="deleteEvac(${e.id})">ลบ</button>
</td>

</tr>
`;

});

console.log(data);
});

}


function saveEvac(){

const data = {
id: editId,
name: document.getElementById("name").value,
age: document.getElementById("age").value,
gender: document.getElementById("gender").value,
phone: document.getElementById("phone").value,
shelter_id: document.getElementById("shelter_id").value
};

const url = editId
? "flood_api/updateEvac.php"
: "flood_api/addEvac.php";

fetch(url,{
method:"POST",
headers:{"Content-Type":"application/json"},
body:JSON.stringify(data)
})
.then(res=>res.json())
.then(res=>{
alert(res.message);
loadEvac();
closeModal();
});

}


function editEvac(id){

fetch("flood_api/getEvac.php")
.then(res => res.json())
.then(data => {

const e = data.find(x => x.id == id);

if (!e) {
    alert("ไม่พบข้อมูล");
    return;
}

editId = id;

document.getElementById("name").value = e.name;
document.getElementById("age").value = e.age;
document.getElementById("gender").value = e.gender;
document.getElementById("phone").value = e.phone;
document.getElementById("shelter_id").value = e.shelter_id;

document.getElementById("addModal").classList.add("active");

})
.catch(err => console.error("โหลด evac ไม่สำเร็จ:", err));

}


function deleteEvac(id){

if(!confirm("ต้องการลบหรือไม่")) return;

fetch("flood_api/deleteEvac.php?id="+id)
.then(res=>res.json())
.then(res=>{
alert(res.message);
loadEvac();
});

}


function closeModal(){
document.getElementById("addModal").classList.remove("active");
}

function loadShelterDropdown() {

    fetch("flood_api/getShelterList.php")
        .then(res => res.json())
        .then(data => {

            const select = document.getElementById("shelter_id");

            select.innerHTML = '<option value="">-- เลือกศูนย์อพยพ --</option>';

            data.forEach(shelter => {

               const option = document.createElement("option");

                option.value = shelter.id;
                option.textContent = shelter.name;

                const current = parseInt(shelter.current) || 0;
                const capacity = parseInt(shelter.capacity) || 0;

                if (current >= capacity && capacity > 0) {
                    option.disabled = true;
                    option.textContent += " (เต็ม)";
                }

                select.appendChild(option);

            });

        })
        .catch(err => console.error("โหลด shelter ไม่สำเร็จ:", err));
}