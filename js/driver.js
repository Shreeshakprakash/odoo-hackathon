const API_URL = "http://localhost:3000/api/drivers";

const driverForm = document.getElementById("driverForm");
const driverTableBody = document.getElementById("driverTableBody");

const modal = document.getElementById("driverModal");
const openBtn = document.getElementById("addDriverBtn");
const closeBtn = document.getElementById("closeModalBtn");
const cancelBtn = document.getElementById("cancelModalBtn");

// Modal
openBtn.onclick = () => modal.style.display = "flex";
closeBtn.onclick = () => modal.style.display = "none";
cancelBtn.onclick = () => modal.style.display = "none";

window.onclick = (e) => {
    if (e.target === modal) {
        modal.style.display = "none";
    }
};

// Load drivers
window.onload = () => {
    loadDrivers();
};

// Add Driver
driverForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const driver = {
        name: document.getElementById("name").value,
        license_number: document.getElementById("license_number").value,
        license_category: document.getElementById("license_category").value,
        license_expiry: document.getElementById("license_expiry").value,
        contact_number: document.getElementById("contact_number").value,
        safety_score: document.getElementById("safety_score").value,
        status: document.getElementById("status").value
    };

    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(driver)
    });

    const data = await response.json();

    if (data.success) {
        alert("Driver Added Successfully");
        driverForm.reset();
        modal.style.display = "none";
        loadDrivers();
    } else {
        alert(data.message);
    }

});

// Load Drivers
async function loadDrivers() {

    const response = await fetch(API_URL);
    const drivers = await response.json();

    driverTableBody.innerHTML = "";

    drivers.forEach(driver => {

        driverTableBody.innerHTML += `
        <tr>
            <td>${driver.name}</td>
            <td>${driver.license_number}</td>
            <td>${driver.license_category}</td>
            <td>${driver.license_expiry}</td>
            <td>${driver.contact_number}</td>
            <td>${driver.safety_score}</td>
            <td>${driver.status}</td>
            <td>
                <button class="btn-secondary">Edit</button>
            </td>
        </tr>
        `;

    });

}