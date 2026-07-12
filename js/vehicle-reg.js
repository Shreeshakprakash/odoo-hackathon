
let mockVehicles = JSON.parse(localStorage.getItem('transitops_vehicles'));
if (!mockVehicles) mockVehicles = [
    { id: 'XYZ-9012', model: 'Volvo VNL 860', type: 'Truck', capacity: '18000', odometer: '145,200', cost: '145,000', status: 'Available' },
    { id: 'ABC-1234', model: 'Ford Transit 350', type: 'Van', capacity: '2000', odometer: '45,000', cost: '45,000', status: 'On Trip' },
    { id: 'DEF-5678', model: 'Freightliner Cascadia', type: 'Truck', capacity: '25000', odometer: '120,500', cost: '160,000', status: 'In Shop' },
    { id: 'GHI-9012', model: 'Mercedes Sprinter', type: 'Van', capacity: '1800', odometer: '22,100', cost: '52,000', status: 'Available' },
    { id: 'JKL-3456', model: 'Thermo King Reefer', type: 'Reefer', capacity: '12000', odometer: '89,000', cost: '85,000', status: 'Retired' },
    { id: 'MNO-7890', model: 'Chevy Silverado 3500', type: 'Pickup', capacity: '3500', odometer: '12,400', cost: '60,000', status: 'Available' },
    { id: 'PQR-1234', model: 'Peterbilt 579', type: 'Truck', capacity: '24000', odometer: '210,000', cost: '155,000', status: 'On Trip' },
];
if (!localStorage.getItem('transitops_vehicles')) {
    localStorage.setItem('transitops_vehicles', JSON.stringify(mockVehicles));
}

function saveVehicles() {
    localStorage.setItem('transitops_vehicles', JSON.stringify(mockVehicles));
}

function updateMetrics() {
    const total = mockVehicles.length;
    const available = mockVehicles.filter(v => v.status === 'Available').length;
    const onTrip = mockVehicles.filter(v => v.status === 'On Trip').length;
    const inShop = mockVehicles.filter(v => v.status === 'In Shop').length;

    const metricTotal = document.getElementById('metricTotal');
    const metricAvailable = document.getElementById('metricAvailable');
    const metricOnTrip = document.getElementById('metricOnTrip');
    const metricMaintenance = document.getElementById('metricMaintenance');

    if (metricTotal) metricTotal.textContent = total;
    if (metricAvailable) metricAvailable.textContent = available;
    if (metricOnTrip) metricOnTrip.textContent = onTrip;
    if (metricMaintenance) metricMaintenance.textContent = inShop;
}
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

    const viewModal = document.getElementById('viewModal');
    const closeViewBtn = document.getElementById('closeViewModalBtn');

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
                document.getElementById('vehOdometer').value = String(vehicle.odometer || '').replace(/,/g, '');
                document.getElementById('vehCost').value = String(vehicle.cost || '').replace(/,/g, '');
                document.getElementById('vehStatus').value = vehicle.status;

                openModal(true);
            }
        }

        if (viewBtn) {
            const id = viewBtn.getAttribute('data-id');
            const vehicle = mockVehicles.find(v => v.id === id);
            if (vehicle) {
                // Header elements
                document.getElementById('viewMainModel').textContent = vehicle.model;
                document.getElementById('viewRegNumberTitle').textContent = vehicle.id;
                document.getElementById('viewTypeTitle').textContent = vehicle.type;

                const statusBadge = document.getElementById('viewStatusTitle');
                statusBadge.textContent = vehicle.status;
                statusBadge.className = `badge ${getStatusBadgeClass(vehicle.status)}`;

                // Detailed grid
                document.getElementById('viewRegNumber').textContent = vehicle.id;
                document.getElementById('viewModel').textContent = vehicle.model;
                document.getElementById('viewType').textContent = vehicle.type;
                document.getElementById('viewCapacity').textContent = parseInt(vehicle.capacity).toLocaleString() + ' kg';
                document.getElementById('viewOdometer').textContent = vehicle.odometer + ' km';
                document.getElementById('viewCost').textContent = '$' + parseInt(vehicle.cost.replace(/,/g, '')).toLocaleString();

                const statusSpan = document.getElementById('viewStatus');
                statusSpan.textContent = vehicle.status;
                statusSpan.className = `badge ${getStatusBadgeClass(vehicle.status)}`;

                // Load Capacity & Current Trip Logic
                const capacity = parseInt(vehicle.capacity);
                const capacitySection = document.getElementById('capacitySection');
                const tripSection = document.getElementById('currentTripSection');
                const progressBar = document.getElementById('capacityProgressBar');

                // Reset classes
                progressBar.className = 'progress-bar';

                if (vehicle.status === 'In Shop') {
                    capacitySection.style.display = 'block';
                    tripSection.style.display = 'none';
                    document.getElementById('utilizationPercent').textContent = 'N/A';
                    document.getElementById('utilizationLabel').textContent = 'Vehicle under maintenance';
                    progressBar.style.width = '100%';
                    progressBar.style.backgroundColor = '#F59E0B';
                    document.getElementById('loadText').textContent = '-';
                    document.getElementById('remainingLoadText').textContent = '-';
                } else if (vehicle.status === 'Available' || vehicle.status === 'Retired') {
                    capacitySection.style.display = 'block';
                    tripSection.style.display = 'none';
                    document.getElementById('utilizationPercent').textContent = '0% Utilized';
                    document.getElementById('utilizationLabel').textContent = 'No active cargo';
                    progressBar.style.width = '0%';
                    document.getElementById('loadText').textContent = `0 kg loaded / ${capacity.toLocaleString()} kg max`;
                    document.getElementById('remainingLoadText').textContent = `${capacity.toLocaleString()} kg remaining`;
                } else if (vehicle.status === 'On Trip') {
                    capacitySection.style.display = 'block';
                    tripSection.style.display = 'block';

                    // Generate mock load (random between 60% and 105% to test overload)
                    if (!vehicle.currentTrip) {
                        const mockPercent = Math.floor(Math.random() * 46) + 60;
                        const sources = ['Warehouse A (NY)', 'Port of LA (CA)', 'Distribution Center (TX)', 'Factory B (OH)', 'Logistics Hub (IL)'];
                        const dests = ['Distribution Center (NJ)', 'Retail Store (NV)', 'Wholesale Market (AZ)', 'Warehouse C (MI)', 'Retail Store (WI)'];
                        const drivers = ['Marcus Johnson', 'Sarah Connor', 'David Smith', 'Emily Davis', 'Michael Brown'];
                        
                        vehicle.currentTrip = {
                            percent: mockPercent,
                            source: sources[Math.floor(Math.random() * sources.length)],
                            dest: dests[Math.floor(Math.random() * dests.length)],
                            driver: drivers[Math.floor(Math.random() * drivers.length)],
                            distance: (Math.floor(Math.random() * 400) + 20) + ' miles'
                        };
                        saveVehicles();
                    }

                    const mockPercent = vehicle.currentTrip.percent;
                    const mockLoad = Math.floor(capacity * (mockPercent / 100));
                    const remaining = capacity - mockLoad;

                    document.getElementById('utilizationPercent').textContent = `${mockPercent}% Utilized`;
                    document.getElementById('utilizationLabel').textContent = mockPercent > 100 ? 'Overload Warning' : 'Active Cargo';

                    progressBar.style.width = `${Math.min(mockPercent, 100)}%`;
                    if (mockPercent > 100) {
                        progressBar.classList.add('progress-overload');
                    } else if (mockPercent > 90) {
                        progressBar.classList.add('progress-warning');
                    } else {
                        progressBar.classList.add('progress-normal');
                    }

                    document.getElementById('loadText').textContent = `${mockLoad.toLocaleString()} kg loaded / ${capacity.toLocaleString()} kg max`;
                    document.getElementById('remainingLoadText').textContent = remaining < 0 ? 'Exceeds capacity!' : `${remaining.toLocaleString()} kg remaining`;

                    document.getElementById('tripSource').textContent = vehicle.currentTrip.source;
                    document.getElementById('tripDest').textContent = vehicle.currentTrip.dest;
                    document.getElementById('tripDriver').textContent = vehicle.currentTrip.driver;
                    document.getElementById('tripDistance').textContent = vehicle.currentTrip.distance;
                } else {
                    // Reset trip if not on trip
                    if (vehicle.currentTrip) {
                        delete vehicle.currentTrip;
                        saveVehicles();
                    }
                }

                // Vehicle Readiness Logic
                if (!vehicle.readiness || vehicle.readiness.status !== vehicle.status) {
                    let readinessScore = 100;
                    let readinessHtml = '';
                    
                    if (vehicle.status === 'Available') {
                        readinessScore = Math.floor(Math.random() * 10) + 90; // 90-99
                        readinessHtml = `
                            <li><span style="color: #10B981; font-weight: 600;">✓</span> Ready for dispatch</li>
                            <li><span style="color: #10B981; font-weight: 600;">✓</span> Documents valid</li>
                            <li><span style="color: #10B981; font-weight: 600;">✓</span> No active maintenance</li>
                        `;
                    } else if (vehicle.status === 'On Trip') {
                        readinessScore = Math.floor(Math.random() * 15) + 75; // 75-89
                        readinessHtml = `
                            <li><span style="color: #F59E0B; font-weight: 600;">⚠</span> Currently deployed</li>
                            <li><span style="color: #10B981; font-weight: 600;">✓</span> Documents valid</li>
                            <li><span style="color: #10B981; font-weight: 600;">✓</span> Next service in ${Math.floor(Math.random() * 5000) + 1000} km</li>
                        `;
                    } else if (vehicle.status === 'In Shop') {
                        readinessScore = Math.floor(Math.random() * 30) + 20; // 20-49
                        readinessHtml = `
                            <li><span style="color: #EF4444; font-weight: 600;">✗</span> Undergoing maintenance</li>
                            <li><span style="color: #EF4444; font-weight: 600;">✗</span> Unavailable for dispatch</li>
                            <li><span style="color: #F59E0B; font-weight: 600;">⚠</span> Est. completion: ${Math.floor(Math.random() * 5) + 1} days</li>
                        `;
                    } else {
                        readinessScore = 0;
                        readinessHtml = `
                            <li><span style="color: #EF4444; font-weight: 600;">✗</span> Vehicle retired</li>
                            <li><span style="color: #EF4444; font-weight: 600;">✗</span> Documents expired</li>
                        `;
                    }
                    
                    vehicle.readiness = {
                        status: vehicle.status,
                        score: readinessScore,
                        html: readinessHtml
                    };
                    saveVehicles();
                }

                const readinessScore = vehicle.readiness.score;
                const readinessHtml = vehicle.readiness.html;

                const scoreColor = readinessScore > 80 ? '#10B981' : (readinessScore > 50 ? '#F59E0B' : '#EF4444');
                const scoreIcon = readinessScore > 80 ? '🟢' : (readinessScore > 50 ? '🟡' : '🔴');
                
                const scoreEl = document.getElementById('viewReadinessScore');
                if (scoreEl) {
                    scoreEl.textContent = `${readinessScore} / 100 ${scoreIcon}`;
                    scoreEl.style.color = scoreColor;
                }
                
                const listEl = document.getElementById('viewReadinessList');
                if (listEl) {
                    listEl.innerHTML = readinessHtml;
                }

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

    // Mobile Menu Logic is handled below
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const sidebar = document.querySelector('.sidebar');

    if (mobileMenuBtn && sidebar) {
        mobileMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            sidebar.classList.toggle('active');
        });

        document.addEventListener('click', (e) => {
            if (window.innerWidth <= 768 &&
                !sidebar.contains(e.target) &&
                !mobileMenuBtn.contains(e.target)) {
                sidebar.classList.remove('active');
            }
        });
    }
});
