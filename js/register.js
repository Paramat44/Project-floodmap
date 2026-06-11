document.addEventListener("DOMContentLoaded", function(){

loadShelterDropdown();

document.getElementById("registerForm").addEventListener("submit", function(e){
e.preventDefault();
saveRegister();
});

});


// โหลดศูนย์อพยพ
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



// บันทึกข้อมูล
function saveRegister(){

const data = {

name: document.getElementById("name").value,

age: document.getElementById("age").value,

gender: document.getElementById("gender").value,

phone: document.getElementById("phone").value,

shelter_id: document.getElementById("shelter_id").value

};

fetch("flood_api/addEvac.php",{

method:"POST",

headers:{

"Content-Type":"application/json"

},

body:JSON.stringify(data)

})

.then(res => res.json())

.then(res => {

alert(res.message);

document.getElementById("registerForm").reset();

})

.catch(err => {

console.error(err);

alert("ลงทะเบียนไม่สำเร็จ");

});

}