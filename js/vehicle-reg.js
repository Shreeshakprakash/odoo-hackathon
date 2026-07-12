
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
        // compute operational cost from localStorage (fuel + other)
        const store = (() => {
            try { return JSON.parse(localStorage.getItem('fleetExpenses') || '{}'); } catch (e) { return {}; }
        })();
        const vdata = store[vehicle.id] || { fuel: [], other: [] };
        const totalFuelCost = (vdata.fuel || []).reduce((s, it) => s + Number(it.cost || 0), 0);
        const totalOther = (vdata.other || []).reduce((s, it) => s + Number(it.amount || 0), 0);
        const operational = (totalFuelCost + totalOther).toFixed(2);

        row.innerHTML = `
            <td class="vehicle-id">${vehicle.id}</td>
            <td class="vehicle-model">${vehicle.model}</td>
            <td>${vehicle.type}</td>
            <td class="capacity">${parseInt(vehicle.capacity).toLocaleString()} kg</td>
            <td>${vehicle.odometer} km</td>
            <td>$${parseInt(vehicle.cost.replace(',', '')).toLocaleString()}</td>
            <td>$${operational}</td>
            <td>
                <span class="badge ${getStatusBadgeClass(vehicle.status)}">${vehicle.status}</span>
            </td>
            <td>
                <div class="actions">
                    <button class="btn-icon" title="Edit"><i class="ph ph-pencil-simple"></i></button>
                    <button class="btn-icon btn-view" data-vehicle-id="${vehicle.id}" title="Fuel & Expenses"><i class="ph ph-receipt"></i></button>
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

    // Expense / Fuel modal logic
    const expenseModal = document.getElementById('expenseModal');
    const expenseVehicleIdSpan = document.getElementById('expenseVehicleId');
    const closeExpenseModalBtn = document.getElementById('closeExpenseModalBtn');
    const closeExpenseFooterBtn = document.getElementById('closeExpenseFooterBtn');
    const addFuelBtn = document.getElementById('addFuelBtn');
    const addExpenseBtn = document.getElementById('addExpenseBtn');
    const fuelDate = document.getElementById('fuelDate');
    const fuelLiters = document.getElementById('fuelLiters');
    const fuelCost = document.getElementById('fuelCost');
    const expDate = document.getElementById('expDate');
    const expCategory = document.getElementById('expCategory');
    const expAmount = document.getElementById('expAmount');
    const totalFuelCostSpan = document.getElementById('totalFuelCost');
    const totalOtherCostSpan = document.getElementById('totalOtherCost');
    const totalOperationalSpan = document.getElementById('totalOperational');
    const entriesList = document.getElementById('entriesList');

    let currentVehicleId = null;

    function getExpensesStorage() {
        try {
            return JSON.parse(localStorage.getItem('fleetExpenses') || '{}');
        } catch (e) {
            return {};
        }
    }

    function saveExpensesStorage(obj) {
        localStorage.setItem('fleetExpenses', JSON.stringify(obj));
    }

    function openExpenseModal(vehicleId) {
        currentVehicleId = vehicleId;
        expenseVehicleIdSpan.textContent = vehicleId;
        expenseModal.classList.add('active');
        renderExpenseData();
    }

    function closeExpenseModal() {
        expenseModal.classList.remove('active');
        currentVehicleId = null;
        // clear inputs
        fuelDate.value = '';
        fuelLiters.value = '';
        fuelCost.value = '';
        expDate.value = '';
        expCategory.value = '';
        expAmount.value = '';
    }

    function renderExpenseData() {
        const store = getExpensesStorage();
        const data = store[currentVehicleId] || { fuel: [], other: [] };

        // compute totals
        const totalFuelCost = data.fuel.reduce((s, it) => s + Number(it.cost || 0), 0);
        const totalOther = data.other.reduce((s, it) => s + Number(it.amount || 0), 0);
        totalFuelCostSpan.textContent = totalFuelCost.toFixed(2);
        totalOtherCostSpan.textContent = totalOther.toFixed(2);
        totalOperationalSpan.textContent = (totalFuelCost + totalOther).toFixed(2);

        // render entries (recent first)
        const entries = [];
        data.fuel.forEach(f => entries.push({ type: 'Fuel', date: f.date, desc: `${f.liters} L`, amount: Number(f.cost) }));
        data.other.forEach(o => entries.push({ type: o.category || 'Expense', date: o.date, desc: '', amount: Number(o.amount) }));
        entries.sort((a, b) => new Date(b.date) - new Date(a.date));

        entriesList.innerHTML = '';
        if (entries.length === 0) {
            entriesList.textContent = 'No entries yet.';
        } else {
            const ul = document.createElement('ul');
            entries.forEach(en => {
                const li = document.createElement('li');
                li.textContent = `${en.date} — ${en.type} ${en.desc} — $${Number(en.amount).toFixed(2)}`;
                ul.appendChild(li);
            });
            entriesList.appendChild(ul);
        }
    }

    // delegate click on view buttons
    document.getElementById('vehicleTableBody').addEventListener('click', (e) => {
        const btn = e.target.closest('.btn-view');
        if (btn) {
            const vid = btn.getAttribute('data-vehicle-id');
            openExpenseModal(vid);
        }
    });

    closeExpenseModalBtn.addEventListener('click', closeExpenseModal);
    closeExpenseFooterBtn.addEventListener('click', closeExpenseModal);

    // add fuel
    addFuelBtn.addEventListener('click', () => {
        if (!currentVehicleId) return;
        const date = fuelDate.value || new Date().toISOString().slice(0, 10);
        const liters = parseFloat(fuelLiters.value) || 0;
        const cost = parseFloat(fuelCost.value) || 0;
        const store = getExpensesStorage();
        store[currentVehicleId] = store[currentVehicleId] || { fuel: [], other: [] };
        store[currentVehicleId].fuel.push({ date, liters, cost });
        saveExpensesStorage(store);
        renderExpenseData();
        fuelDate.value = '';
        fuelLiters.value = '';
        fuelCost.value = '';
    });

    // add expense
    addExpenseBtn.addEventListener('click', () => {
        if (!currentVehicleId) return;
        const date = expDate.value || new Date().toISOString().slice(0, 10);
        const category = expCategory.value || 'Other';
        const amount = parseFloat(expAmount.value) || 0;
        const store = getExpensesStorage();
        store[currentVehicleId] = store[currentVehicleId] || { fuel: [], other: [] };
        store[currentVehicleId].other.push({ date, category, amount });
        saveExpensesStorage(store);
        renderExpenseData();
        expDate.value = '';
        expCategory.value = '';
        expAmount.value = '';
    });
});
