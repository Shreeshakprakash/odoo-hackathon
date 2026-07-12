const vehicleCatalog = [
    { id: 'XYZ-9012', model: 'Volvo VNL 860' },
    { id: 'ABC-1234', model: 'Ford Transit 350' },
    { id: 'DEF-5678', model: 'Freightliner Cascadia' },
    { id: 'GHI-9012', model: 'Mercedes Sprinter' },
    { id: 'JKL-3456', model: 'Thermo King Reefer' },
    { id: 'MNO-7890', model: 'Chevy Silverado 3500' },
    { id: 'PQR-1234', model: 'Peterbilt 579' },
];

const STORAGE_KEY = 'fleetExpenses';

function getStoredExpenses() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch (error) {
        return {};
    }
}

function saveStoredExpenses(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function getVehicleExpenseData(vehicleId) {
    const store = getStoredExpenses();
    return store[vehicleId] || { fuel: [], other: [] };
}

function formatCurrency(value) {
    return `$${Number(value || 0).toFixed(2)}`;
}

function getDateValue(value) {
    return value || new Date().toISOString().slice(0, 10);
}

function getLatestDate(data) {
    const dates = [
        ...(data.fuel || []).map((entry) => entry.date),
        ...(data.other || []).map((entry) => entry.date),
    ].filter(Boolean);

    if (!dates.length) {
        return '—';
    }

    return dates.sort((a, b) => new Date(b) - new Date(a))[0];
}

function populateVehicleOptions() {
    const fuelSelect = document.getElementById('fuelVehicle');
    const expenseSelect = document.getElementById('expenseVehicle');

    const optionMarkup = vehicleCatalog.map((vehicle) => {
        return `<option value="${vehicle.id}">${vehicle.id} — ${vehicle.model}</option>`;
    }).join('');

    if (fuelSelect) {
        fuelSelect.innerHTML = optionMarkup;
    }

    if (expenseSelect) {
        expenseSelect.innerHTML = optionMarkup;
    }
}

function renderSummaryCards() {
    const store = getStoredExpenses();
    let totalFuelCost = 0;
    let totalOtherCost = 0;

    Object.values(store).forEach((data) => {
        totalFuelCost += (data.fuel || []).reduce((sum, entry) => sum + Number(entry.cost || 0), 0);
        totalOtherCost += (data.other || []).reduce((sum, entry) => sum + Number(entry.amount || 0), 0);
    });

    const fleetVehiclesValue = document.getElementById('fleetVehiclesValue');
    const fuelSpendValue = document.getElementById('fuelSpendValue');
    const maintenanceSpendValue = document.getElementById('maintenanceSpendValue');
    const operationalCostValue = document.getElementById('operationalCostValue');

    if (fleetVehiclesValue) {
        fleetVehiclesValue.textContent = vehicleCatalog.length;
    }

    if (fuelSpendValue) {
        fuelSpendValue.textContent = formatCurrency(totalFuelCost);
    }

    if (maintenanceSpendValue) {
        maintenanceSpendValue.textContent = formatCurrency(totalOtherCost);
    }

    if (operationalCostValue) {
        operationalCostValue.textContent = formatCurrency(totalFuelCost + totalOtherCost);
    }
}

function renderVehicleTable() {
    const tbody = document.getElementById('expenseTableBody');
    if (!tbody) {
        return;
    }

    tbody.innerHTML = '';

    vehicleCatalog.forEach((vehicle) => {
        const data = getVehicleExpenseData(vehicle.id);
        const fuelCost = (data.fuel || []).reduce((sum, entry) => sum + Number(entry.cost || 0), 0);
        const otherCost = (data.other || []).reduce((sum, entry) => sum + Number(entry.amount || 0), 0);
        const operationalCost = fuelCost + otherCost;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td class="vehicle-id">${vehicle.id}</td>
            <td class="vehicle-model">${vehicle.model}</td>
            <td>${(data.fuel || []).reduce((sum, entry) => sum + Number(entry.liters || 0), 0).toFixed(2)} L</td>
            <td>${formatCurrency(fuelCost)}</td>
            <td>${formatCurrency(otherCost)}</td>
            <td><strong>${formatCurrency(operationalCost)}</strong></td>
            <td>${getLatestDate(data)}</td>
        `;
        tbody.appendChild(row);
    });
}

function renderRecentActivity() {
    const list = document.getElementById('activityList');
    if (!list) {
        return;
    }

    const store = getStoredExpenses();
    const entries = [];

    Object.entries(store).forEach(([vehicleId, data]) => {
        (data.fuel || []).forEach((entry) => {
            entries.push({
                vehicleId,
                type: 'Fuel',
                date: entry.date,
                text: `${entry.liters} L at ${formatCurrency(entry.cost)}`,
            });
        });

        (data.other || []).forEach((entry) => {
            entries.push({
                vehicleId,
                type: entry.category || 'Expense',
                date: entry.date,
                text: `${entry.category || 'Expense'} • ${formatCurrency(entry.amount)}`,
            });
        });
    });

    entries.sort((a, b) => new Date(b.date) - new Date(a.date));

    list.innerHTML = '';

    if (!entries.length) {
        list.innerHTML = '<li class="activity-empty">No fuel or expense logs yet.</li>';
        return;
    }

    entries.slice(0, 8).forEach((entry) => {
        const item = document.createElement('li');
        item.className = 'activity-item';
        item.innerHTML = `
            <div>
                <strong>${entry.vehicleId}</strong>
                <div>${entry.type}</div>
            </div>
            <div class="activity-meta">
                <span>${entry.date}</span>
                <span>${entry.text}</span>
            </div>
        `;
        list.appendChild(item);
    });
}

function refreshViews() {
    renderSummaryCards();
    renderVehicleTable();
    renderRecentActivity();
}

document.addEventListener('DOMContentLoaded', () => {
    populateVehicleOptions();
    refreshViews();

    const fuelForm = document.getElementById('fuelForm');
    const expenseForm = document.getElementById('expenseForm');

    if (fuelForm) {
        fuelForm.addEventListener('submit', (event) => {
            event.preventDefault();

            const vehicleId = fuelForm.querySelector('#fuelVehicle').value;
            const date = getDateValue(fuelForm.querySelector('#fuelDate').value);
            const liters = parseFloat(fuelForm.querySelector('#fuelLiters').value) || 0;
            const cost = parseFloat(fuelForm.querySelector('#fuelCost').value) || 0;

            const store = getStoredExpenses();
            store[vehicleId] = store[vehicleId] || { fuel: [], other: [] };
            store[vehicleId].fuel.push({ date, liters, cost });
            saveStoredExpenses(store);

            fuelForm.reset();
            refreshViews();
        });
    }

    if (expenseForm) {
        expenseForm.addEventListener('submit', (event) => {
            event.preventDefault();

            const vehicleId = expenseForm.querySelector('#expenseVehicle').value;
            const date = getDateValue(expenseForm.querySelector('#expenseDate').value);
            const category = expenseForm.querySelector('#expenseCategory').value || 'Maintenance';
            const amount = parseFloat(expenseForm.querySelector('#expenseAmount').value) || 0;

            const store = getStoredExpenses();
            store[vehicleId] = store[vehicleId] || { fuel: [], other: [] };
            store[vehicleId].other.push({ date, category, amount });
            saveStoredExpenses(store);

            expenseForm.reset();
            refreshViews();
        });
    }
});
