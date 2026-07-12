
const mockVehicles = [
    { id: 'XYZ-9012', model: 'Volvo VNL 860', type: 'Truck', capacity: '18000', odometer: '145,200', cost: '145,000', status: 'Available' },
    { id: 'ABC-1234', model: 'Ford Transit 350', type: 'Van', capacity: '2000', odometer: '45,000', cost: '45,000', status: 'On Trip' },
    { id: 'DEF-5678', model: 'Freightliner Cascadia', type: 'Truck', capacity: '25000', odometer: '120,500', cost: '160,000', status: 'In Shop' },
    { id: 'GHI-9012', model: 'Mercedes Sprinter', type: 'Van', capacity: '1800', odometer: '22,100', cost: '52,000', status: 'Available' },
    { id: 'JKL-3456', model: 'Thermo King Reefer', type: 'Reefer', capacity: '12000', odometer: '89,000', cost: '85,000', status: 'Retired' },
    { id: 'MNO-7890', model: 'Chevy Silverado 3500', type: 'Pickup', capacity: '3500', odometer: '12,400', cost: '60,000', status: 'Available' },
    { id: 'PQR-1234', model: 'Peterbilt 579', type: 'Truck', capacity: '24000', odometer: '210,000', cost: '155,000', status: 'On Trip' },
];

function getStatusBadgeClass(status) {
    switch (status) {
        case 'Available': return 'badge-available';
        case 'On Trip': return 'badge-trip';
        case 'In Shop': return 'badge-shop';
        case 'Retired': return 'badge-retired';
        default: return 'badge-retired';
    }
}

function renderTable() {
    const tbody = document.getElementById('vehicleTableBody');
    tbody.innerHTML = '';

    mockVehicles.forEach(vehicle => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="vehicle-id">${vehicle.id}</td>
            <td class="vehicle-model">${vehicle.model}</td>
            <td>${vehicle.type}</td>
            <td class="capacity">${parseInt(vehicle.capacity).toLocaleString()} kg</td>
            <td>${vehicle.odometer} km</td>
            <td>$${parseInt(vehicle.cost.replace(',', '')).toLocaleString()}</td>
            <td>
                <span class="badge ${getStatusBadgeClass(vehicle.status)}">${vehicle.status}</span>
            </td>
            <td>
                <div class="actions">
                    <button class="btn-icon" title="Edit"><i class="ph ph-pencil-simple"></i></button>
                    <button class="btn-icon" title="View Details"><i class="ph ph-eye"></i></button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    renderTable();

    // Modal Logic
    const modal = document.getElementById('vehicleModal');
    const addBtn = document.getElementById('addVehicleBtn');
    const closeBtn = document.getElementById('closeModalBtn');
    const cancelBtn = document.getElementById('cancelModalBtn');
    const form = document.getElementById('vehicleForm');

    function openModal() {
        modal.classList.add('active');
    }

    function closeModal() {
        modal.classList.remove('active');
        form.reset();
    }

    addBtn.addEventListener('click', openModal);
    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);

    // Close on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    // Form submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        alert('Vehicle successfully registered!');
        closeModal();
    });
});
