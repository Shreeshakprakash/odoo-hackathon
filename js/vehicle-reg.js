
let mockVehicles = [
    { id: 'XYZ-9012', model: 'Volvo VNL 860', type: 'Truck', capacity: '18000', odometer: '145,200', cost: '145,000', status: 'Available' },
    { id: 'ABC-1234', model: 'Ford Transit 350', type: 'Van', capacity: '2000', odometer: '45,000', cost: '45,000', status: 'On Trip' },
    { id: 'DEF-5678', model: 'Freightliner Cascadia', type: 'Truck', capacity: '25000', odometer: '120,500', cost: '160,000', status: 'In Shop' },
    { id: 'GHI-9012', model: 'Mercedes Sprinter', type: 'Van', capacity: '1800', odometer: '22,100', cost: '52,000', status: 'Available' },
    { id: 'JKL-3456', model: 'Thermo King Reefer', type: 'Reefer', capacity: '12000', odometer: '89,000', cost: '85,000', status: 'Retired' },
    { id: 'MNO-7890', model: 'Chevy Silverado 3500', type: 'Pickup', capacity: '3500', odometer: '12,400', cost: '60,000', status: 'Available' },
    { id: 'PQR-1234', model: 'Peterbilt 579', type: 'Truck', capacity: '24000', odometer: '210,000', cost: '155,000', status: 'On Trip' },
];
let currentSearchQuery = '';
let currentStatusFilter = 'All';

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

    const filteredVehicles = mockVehicles.filter(vehicle => {
        const matchesStatus = currentStatusFilter === 'All' || vehicle.status === currentStatusFilter;
        const matchesSearch = vehicle.id.toLowerCase().includes(currentSearchQuery) || 
                              vehicle.model.toLowerCase().includes(currentSearchQuery);
        return matchesStatus && matchesSearch;
    });

    filteredVehicles.forEach(vehicle => {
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
                    <button class="btn-icon edit-btn" data-id="${vehicle.id}" title="Edit"><i class="ph ph-pencil-simple"></i></button>
                    <button class="btn-icon view-btn" data-id="${vehicle.id}" title="View Details"><i class="ph ph-eye"></i></button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

document.addEventListener('DOMContentLoaded', () => {
    renderTable();

    // Filter Logic
    const searchInput = document.getElementById('searchInput');
    const statusFilterDropdown = document.getElementById('statusFilterDropdown');
    const dropdownSelected = document.getElementById('dropdownSelected');
    const dropdownOptions = document.getElementById('dropdownOptions');

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            currentSearchQuery = e.target.value.toLowerCase();
            renderTable();
        });
    }

    if (statusFilterDropdown) {
        // Toggle dropdown open/close
        dropdownSelected.addEventListener('click', (e) => {
            e.stopPropagation();
            statusFilterDropdown.classList.toggle('open');
        });

        // Handle option selection
        dropdownOptions.querySelectorAll('li').forEach(option => {
            option.addEventListener('click', (e) => {
                const value = e.target.getAttribute('data-value');
                const text = e.target.textContent;

                // Update selected text and close
                dropdownSelected.textContent = text;
                statusFilterDropdown.classList.remove('open');

                // Update active class
                dropdownOptions.querySelectorAll('li').forEach(li => li.classList.remove('active'));
                e.target.classList.add('active');

                // Filter table
                currentStatusFilter = value;
                renderTable();
            });
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', () => {
            statusFilterDropdown.classList.remove('open');
        });
    }

    // Modal Logic
    const modal = document.getElementById('vehicleModal');
    const addBtn = document.getElementById('addVehicleBtn');
    const closeBtn = document.getElementById('closeModalBtn');
    const cancelBtn = document.getElementById('cancelModalBtn');
    const form = document.getElementById('vehicleForm');
    const modalTitle = document.getElementById('modalTitle');

    // View Modal Logic
    const viewModal = document.getElementById('viewModal');
    const closeViewBtn = document.getElementById('closeViewModalBtn');
    const doneViewBtn = document.getElementById('doneViewModalBtn');

    function openModal(isEdit = false) {
        modalTitle.textContent = isEdit ? 'Edit Vehicle' : 'Register New Vehicle';
        if (!isEdit) {
            form.reset();
            document.getElementById('editVehicleId').value = '';
        }
        modal.classList.add('active');
    }

    function closeModal() {
        modal.classList.remove('active');
    }

    function openViewModal() {
        viewModal.classList.add('active');
    }

    function closeViewModal() {
        viewModal.classList.remove('active');
    }

    addBtn.addEventListener('click', () => openModal(false));
    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    
    closeViewBtn.addEventListener('click', closeViewModal);
    doneViewBtn.addEventListener('click', closeViewModal);

    // Close on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });
    viewModal.addEventListener('click', (e) => {
        if (e.target === viewModal) closeViewModal();
    });

    // Form submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const idInput = document.getElementById('editVehicleId').value;
        const regNumber = document.getElementById('regNumber').value;
        const model = document.getElementById('vehModel').value;
        const type = document.getElementById('vehType').value;
        const capacity = document.getElementById('vehCapacity').value;
        const odometer = document.getElementById('vehOdometer').value || '0';
        const cost = document.getElementById('vehCost').value || '0';
        const status = document.getElementById('vehStatus').value;

        if (idInput) {
            // Edit existing
            const index = mockVehicles.findIndex(v => v.id === idInput);
            if (index !== -1) {
                mockVehicles[index] = { id: regNumber, model, type, capacity, odometer, cost, status };
                alert('Vehicle updated successfully!');
            }
        } else {
            // Add new
            mockVehicles.push({ id: regNumber, model, type, capacity, odometer, cost, status });
            alert('Vehicle registered successfully!');
        }

        renderTable();
        closeModal();
    });

    // Handle Edit and View buttons via Event Delegation on the table body
    const tbody = document.getElementById('vehicleTableBody');
    tbody.addEventListener('click', (e) => {
        const editBtn = e.target.closest('.edit-btn');
        const viewBtn = e.target.closest('.view-btn');

        if (editBtn) {
            const id = editBtn.getAttribute('data-id');
            const vehicle = mockVehicles.find(v => v.id === id);
            if (vehicle) {
                document.getElementById('editVehicleId').value = vehicle.id;
                document.getElementById('regNumber').value = vehicle.id;
                document.getElementById('vehModel').value = vehicle.model;
                document.getElementById('vehType').value = vehicle.type;
                document.getElementById('vehCapacity').value = vehicle.capacity;
                document.getElementById('vehOdometer').value = vehicle.odometer.replace(/,/g, '');
                document.getElementById('vehCost').value = vehicle.cost.replace(/,/g, '');
                document.getElementById('vehStatus').value = vehicle.status;
                
                openModal(true);
            }
        }

        if (viewBtn) {
            const id = viewBtn.getAttribute('data-id');
            const vehicle = mockVehicles.find(v => v.id === id);
            if (vehicle) {
                document.getElementById('viewRegNumber').textContent = vehicle.id;
                document.getElementById('viewModel').textContent = vehicle.model;
                document.getElementById('viewType').textContent = vehicle.type;
                document.getElementById('viewCapacity').textContent = parseInt(vehicle.capacity).toLocaleString() + ' kg';
                document.getElementById('viewOdometer').textContent = vehicle.odometer + ' km';
                document.getElementById('viewCost').textContent = '$' + parseInt(vehicle.cost.replace(/,/g, '')).toLocaleString();
                
                const statusSpan = document.getElementById('viewStatus');
                statusSpan.textContent = vehicle.status;
                statusSpan.className = `badge ${getStatusBadgeClass(vehicle.status)}`;
                
                openViewModal();
            }
        }
    });

    // Theme Toggle Logic
    const themeToggleBtn = document.getElementById('themeToggleBtn');
    const htmlElement = document.documentElement;
    const themeIcon = themeToggleBtn.querySelector('i');

    const currentTheme = localStorage.getItem('theme') || 'light';
    if (currentTheme === 'dark') {
        htmlElement.setAttribute('data-theme', 'dark');
        themeIcon.classList.replace('ph-moon', 'ph-sun');
    }

    themeToggleBtn.addEventListener('click', () => {
        if (htmlElement.getAttribute('data-theme') === 'dark') {
            htmlElement.removeAttribute('data-theme');
            localStorage.setItem('theme', 'light');
            themeIcon.classList.replace('ph-sun', 'ph-moon');
        } else {
            htmlElement.setAttribute('data-theme', 'dark');
            localStorage.setItem('theme', 'dark');
            themeIcon.classList.replace('ph-moon', 'ph-sun');
        }
    });

    // Mobile Menu Logic
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.querySelector('.sidebar');

    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            sidebar.classList.toggle('active');
        });

        // Close sidebar when clicking outside on mobile
        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 768 && !sidebar.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        });
    }
});
