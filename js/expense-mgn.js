const mockVehicles = [
    { id: 'XYZ-9012', model: 'Volvo VNL 860', type: 'Truck', capacity: '18000', odometer: '145,200', cost: '145,000', status: 'Available' },
    { id: 'ABC-1234', model: 'Ford Transit 350', type: 'Van', capacity: '2000', odometer: '45,000', cost: '45,000', status: 'On Trip' },
    { id: 'DEF-5678', model: 'Freightliner Cascadia', type: 'Truck', capacity: '25000', odometer: '120,500', cost: '160,000', status: 'In Shop' },
    { id: 'GHI-9012', model: 'Mercedes Sprinter', type: 'Van', capacity: '1800', odometer: '22,100', cost: '52,000', status: 'Available' },
    { id: 'JKL-3456', model: 'Thermo King Reefer', type: 'Reefer', capacity: '12000', odometer: '89,000', cost: '85,000', status: 'Retired' },
    { id: 'MNO-7890', model: 'Chevy Silverado 3500', type: 'Pickup', capacity: '3500', odometer: '12,400', cost: '60,000', status: 'Available' },
    { id: 'PQR-1234', model: 'Peterbilt 579', type: 'Truck', capacity: '24000', odometer: '210,000', cost: '155,000', status: 'On Trip' },
];

const categoryMeta = {
    Fuel: { color: '#F59E0B', label: 'Fuel Refill', icon: 'ph-gas-can', tagClass: 'tag-fuel', iconClass: 'icon-fuel' },
    Maintenance: { color: '#EF4444', label: 'Maintenance & Repairs', icon: 'ph-wrench', tagClass: 'tag-maintenance', iconClass: 'icon-maintenance' },
    Toll: { color: '#3B82F6', label: 'Tolls & Parking', icon: 'ph-map-pin-line', tagClass: 'tag-toll', iconClass: 'icon-toll' },
    Insurance: { color: '#0284C7', label: 'Insurance & Tax', icon: 'ph-shield', tagClass: 'tag-insurance', iconClass: 'icon-insurance' },
    Other: { color: '#8B5CF6', label: 'Other Expenses', icon: 'ph-receipt', tagClass: 'tag-other', iconClass: 'icon-other' }
};

// Seed sample data if localstorage is empty to make it look active and premium immediately
function seedSampleData() {
    let store = {};
    try {
        store = JSON.parse(localStorage.getItem('fleetExpenses') || '{}');
    } catch (e) {
        store = {};
    }

    // Check if any expenses exist. If not, seed a rich history
    const hasData = Object.keys(store).some(key => {
        const v = store[key];
        return (v.fuel && v.fuel.length > 0) || (v.other && v.other.length > 0);
    });

    if (!hasData) {
        const seeded = {
            'XYZ-9012': {
                fuel: [
                    { date: '2026-07-10', liters: 150, cost: 232.50 },
                    { date: '2026-06-18', liters: 145, cost: 217.50 },
                    { date: '2026-05-24', liters: 160, cost: 248.00 },
                    { date: '2026-04-12', liters: 130, cost: 195.00 },
                    { date: '2026-03-05', liters: 140, cost: 210.00 },
                    { date: '2026-02-14', liters: 150, cost: 225.00 }
                ],
                other: [
                    { date: '2026-07-02', category: 'Maintenance', amount: 850.00 },
                    { date: '2026-06-15', category: 'Toll', amount: 45.00 },
                    { date: '2026-05-10', category: 'Insurance', amount: 300.00 },
                    { date: '2026-03-12', category: 'Toll', amount: 45.00 }
                ]
            },
            'ABC-1234': {
                fuel: [
                    { date: '2026-07-11', liters: 55, cost: 82.50 },
                    { date: '2026-06-25', liters: 60, cost: 90.00 },
                    { date: '2026-05-28', liters: 58, cost: 87.00 },
                    { date: '2026-04-19', liters: 62, cost: 93.00 },
                    { date: '2026-03-14', liters: 54, cost: 81.00 },
                    { date: '2026-02-28', liters: 57, cost: 85.50 }
                ],
                other: [
                    { date: '2026-07-05', category: 'Toll', amount: 24.50 },
                    { date: '2026-06-10', category: 'Maintenance', amount: 120.00 },
                    { date: '2026-04-02', category: 'Other', amount: 40.00 }
                ]
            },
            'DEF-5678': {
                fuel: [
                    { date: '2026-07-08', liters: 210, cost: 315.00 },
                    { date: '2026-06-20', liters: 200, cost: 300.00 },
                    { date: '2026-05-15', liters: 220, cost: 330.00 },
                    { date: '2026-04-20', liters: 190, cost: 285.00 },
                    { date: '2026-03-18', liters: 210, cost: 315.00 },
                    { date: '2026-02-10', liters: 205, cost: 307.50 }
                ],
                other: [
                    { date: '2026-07-09', category: 'Maintenance', amount: 1450.00 },
                    { date: '2026-05-04', category: 'Maintenance', amount: 450.00 },
                    { date: '2026-06-01', category: 'Insurance', amount: 420.00 }
                ]
            },
            'GHI-9012': {
                fuel: [
                    { date: '2026-07-04', liters: 50, cost: 75.00 },
                    { date: '2026-06-08', liters: 52, cost: 78.00 },
                    { date: '2026-05-11', liters: 48, cost: 72.00 }
                ],
                other: [
                    { date: '2026-07-06', category: 'Toll', amount: 15.00 }
                ]
            },
            'PQR-1234': {
                fuel: [
                    { date: '2026-07-06', liters: 180, cost: 270.00 },
                    { date: '2026-06-12', liters: 195, cost: 292.50 },
                    { date: '2026-05-09', liters: 190, cost: 285.00 },
                    { date: '2026-04-03', liters: 175, cost: 262.50 }
                ],
                other: [
                    { date: '2026-07-07', category: 'Maintenance', amount: 620.00 },
                    { date: '2026-06-29', category: 'Toll', amount: 80.00 },
                    { date: '2026-04-10', category: 'Other', amount: 150.00 }
                ]
            },
            'JKL-3456': {
                fuel: [
                    { date: '2026-07-01', liters: 120, cost: 180.00 },
                    { date: '2026-06-15', liters: 110, cost: 165.00 },
                    { date: '2026-05-20', liters: 130, cost: 195.00 }
                ],
                other: [
                    { date: '2026-07-10', category: 'Insurance', amount: 400.00 },
                    { date: '2026-06-05', category: 'Maintenance', amount: 800.00 }
                ]
            },
            'MNO-7890': {
                fuel: [
                    { date: '2026-07-09', liters: 40, cost: 60.00 },
                    { date: '2026-06-21', liters: 45, cost: 67.50 },
                    { date: '2026-05-12', liters: 38, cost: 57.00 }
                ],
                other: [
                    { date: '2026-07-08', category: 'Toll', amount: 12.00 },
                    { date: '2026-06-10', category: 'Other', amount: 50.00 }
                ]
            }
        };

    // Merge seeded data with existing store if missing
    let updated = false;
    Object.keys(seeded).forEach(vid => {
        if (!store[vid]) {
            store[vid] = seeded[vid];
            updated = true;
        }
    });

    if (!hasData || updated) {
        localStorage.setItem('fleetExpenses', JSON.stringify(store));
    }
}

// Global data states
let expenseData = [];
let currentFilter = 'all';
let currentSearch = '';
let formType = 'Fuel'; // Fuel or Expense

function getStorage() {
    try {
        return JSON.parse(localStorage.getItem('fleetExpenses') || '{}');
    } catch (e) {
        return {};
    }
}

function saveStorage(store) {
    localStorage.setItem('fleetExpenses', JSON.stringify(store));
}

// Flatten database to simple linear record set
function processExpenses() {
    const store = getStorage();
    const records = [];

    Object.keys(store).forEach(vid => {
        const vehicle = mockVehicles.find(v => v.id === vid) || { model: 'Unknown Vehicle' };
        const vdata = store[vid];

        if (vdata.fuel) {
            vdata.fuel.forEach((f, idx) => {
                records.push({
                    id: `f-${vid}-${idx}`,
                    vehicleId: vid,
                    vehicleModel: vehicle.model,
                    date: f.date,
                    category: 'Fuel',
                    amount: Number(f.cost),
                    details: `${f.liters} Liters refueled`
                });
            });
        }

        if (vdata.other) {
            vdata.other.forEach((o, idx) => {
                records.push({
                    id: `o-${vid}-${idx}`,
                    vehicleId: vid,
                    vehicleModel: vehicle.model,
                    date: o.date,
                    category: o.category || 'Other',
                    amount: Number(o.amount),
                    details: o.category === 'Toll' ? 'Toll & dispatch charges' : 'General charge'
                });
            });
        }
    });

    // Sort newest first
    records.sort((a, b) => new Date(b.date) - new Date(a.date));
    expenseData = records;
}

// Calculate totals and render statistics
function updateMetrics() {
    let totalFuel = 0;
    let totalMaint = 0;
    let totalOthers = 0;

    expenseData.forEach(rec => {
        if (rec.category === 'Fuel') {
            totalFuel += rec.amount;
        } else if (rec.category === 'Maintenance') {
            totalMaint += rec.amount;
        } else {
            totalOthers += rec.amount;
        }
    });

    const totalFleet = totalFuel + totalMaint + totalOthers;

    const fleetVehiclesValue = document.getElementById('fleetVehiclesValue');
    const fuelSpendValue = document.getElementById('fuelSpendValue');
    const maintenanceSpendValue = document.getElementById('maintenanceSpendValue');
    const operationalCostValue = document.getElementById('operationalCostValue');

    if (fleetVehiclesValue) fleetVehiclesValue.textContent = mockVehicles.length.toString();
    if (fuelSpendValue) fuelSpendValue.textContent = `$${totalFuel.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (maintenanceSpendValue) maintenanceSpendValue.textContent = `$${(totalMaint + totalOthers).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    if (operationalCostValue) operationalCostValue.textContent = `$${totalFleet.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

    const budgetTarget = 20000;
    const progressPercent = Math.min((totalFleet / budgetTarget) * 100, 100);
    const progressFill = document.getElementById('fleetBudgetBar');
    if (progressFill) {
        progressFill.style.width = `${progressPercent}%`;
        const budgetCaption = progressFill.parentElement?.nextElementSibling;
        if (budgetCaption) {
            budgetCaption.textContent = `${progressPercent.toFixed(0)}% of monthly budget utilized ($${totalFleet.toLocaleString('en-US', {maximumFractionDigits:0})} / $${budgetTarget.toLocaleString()})`;
        }
    }
}

// Build SVG Donut Chart (Spending Breakdown)
function renderDonutChart() {
    const donutSvg = document.getElementById('svgDonutChart');
    const legendContainer = document.getElementById('donutLegend');
    const tooltip = document.getElementById('donutTooltip');

    // Aggregate values
    const categories = { Fuel: 0, Maintenance: 0, Toll: 0, Insurance: 0, Other: 0 };
    expenseData.forEach(r => {
        if (categories[r.category] !== undefined) {
            categories[r.category] += r.amount;
        } else {
            categories.Other += r.amount;
        }
    });

    const total = Object.values(categories).reduce((sum, v) => sum + v, 0);

    // Clear previous segments
    const segments = donutSvg.querySelectorAll('.svg-donut-segment');
    segments.forEach(s => s.remove());

    legendContainer.innerHTML = '';

    if (total === 0) {
        // Draw empty fallback circle
        return;
    }

    const radius = 70;
    const circumference = 2 * Math.PI * radius; // ~439.82
    let accumulatedAngle = 0;

    Object.keys(categories).forEach(cat => {
        const value = categories[cat];
        if (value === 0) return;

        const percent = value / total;
        const strokeLength = percent * circumference;
        const strokeOffset = circumference - strokeLength + accumulatedAngle;

        // Create Circle Element
        const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        circle.setAttribute('class', 'svg-donut-segment');
        circle.setAttribute('cx', '110');
        circle.setAttribute('cy', '110');
        circle.setAttribute('r', radius.toString());
        circle.setAttribute('fill', 'transparent');
        circle.setAttribute('stroke', categoryMeta[cat].color);
        circle.setAttribute('stroke-width', '20');
        circle.setAttribute('stroke-dasharray', `${strokeLength} ${circumference}`);
        circle.setAttribute('stroke-dashoffset', strokeOffset.toString());
        circle.setAttribute('transform', 'rotate(-90 110 110)'); // Start from top
        
        // Tooltip interaction
        circle.addEventListener('mouseenter', (e) => {
            circle.style.strokeWidth = '24';
            tooltip.style.opacity = '1';
            tooltip.innerHTML = `<strong>${categoryMeta[cat].label}</strong><br/>$${value.toFixed(2)} (${(percent*100).toFixed(1)}%)`;
            moveTooltip(e);
        });

        circle.addEventListener('mousemove', moveTooltip);

        circle.addEventListener('mouseleave', () => {
            circle.style.strokeWidth = '20';
            tooltip.style.opacity = '0';
        });

        donutSvg.appendChild(circle);

        // Add Legend Item
        const legItem = document.createElement('div');
        legItem.className = 'legend-item';
        legItem.innerHTML = `
            <div class="legend-color" style="background-color: ${categoryMeta[cat].color};"></div>
            <span>${cat} (${(percent*100).toFixed(0)}%)</span>
        `;
        legendContainer.appendChild(legItem);

        accumulatedAngle -= strokeLength;
    });

    function moveTooltip(e) {
        const bounds = donutSvg.getBoundingClientRect();
        const mouseX = e.clientX - bounds.left;
        const mouseY = e.clientY - bounds.top;
        tooltip.style.left = `${mouseX + 15}px`;
        tooltip.style.top = `${mouseY - 15}px`;
    }
}

// Build SVG Line Chart (6-Month Trend)
function renderLineChart() {
    const pathsGroup = document.getElementById('lineChartPaths');
    const pointsGroup = document.getElementById('lineChartPoints');
    const lineTooltip = document.getElementById('lineTooltip');
    const lineChartSvg = document.getElementById('svgLineChart');

    pathsGroup.innerHTML = '';
    pointsGroup.innerHTML = '';

    // Generate monthly bins (last 6 months, from current date downwards)
    // E.g., Feb 2026 to Jul 2026
    const months = [];
    const now = new Date(2026, 6, 12); // Reference current local time July 2026
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        months.push({
            year: d.getFullYear(),
            month: d.getMonth(),
            label: d.toLocaleString('en-US', { month: 'short' }),
            fuel: 0,
            other: 0
        });
    }

    // Accumulate transactions into month bins
    expenseData.forEach(r => {
        const rdate = new Date(r.date);
        const bin = months.find(m => m.year === rdate.getFullYear() && m.month === rdate.getMonth());
        if (bin) {
            if (r.category === 'Fuel') {
                bin.fuel += r.amount;
            } else {
                bin.other += r.amount;
            }
        }
    });

    // Determine max value to scale Y axis
    const maxVal = Math.max(...months.map(m => Math.max(m.fuel, m.other)), 500); // minimum scale ceiling $500

    // Coordinates mapping config
    const xMin = 40;
    const xMax = 460;
    const yMin = 20;
    const yMax = 160;
    const chartHeight = yMax - yMin;

    function getCoords(index, amount) {
        const x = xMin + (index / 5) * (xMax - xMin);
        // high amount = low Y coordinate (near top)
        const y = yMax - (amount / maxVal) * chartHeight;
        return { x, y };
    }

    // Create Path Data
    let fuelPoints = [];
    let otherPoints = [];

    months.forEach((m, idx) => {
        fuelPoints.push(getCoords(idx, m.fuel));
        otherPoints.push(getCoords(idx, m.other));
    });

    function drawLine(points, strokeColor, labelName) {
        let pathD = `M ${points[0].x} ${points[0].y}`;
        for (let i = 1; i < points.length; i++) {
            // Cubic bezier curve approximation for smoother look
            const cpX1 = points[i-1].x + (points[i].x - points[i-1].x) / 2;
            const cpY1 = points[i-1].y;
            const cpX2 = points[i-1].x + (points[i].x - points[i-1].x) / 2;
            const cpY2 = points[i].y;
            pathD += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${points[i].x} ${points[i].y}`;
        }

        // Draw Line Path
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', pathD);
        path.setAttribute('fill', 'none');
        path.setAttribute('stroke', strokeColor);
        path.setAttribute('stroke-width', '3');
        path.setAttribute('stroke-linecap', 'round');
        path.setAttribute('stroke-linejoin', 'round');
        pathsGroup.appendChild(path);

        // Draw Points & Tooltips
        points.forEach((pt, idx) => {
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', pt.x.toString());
            circle.setAttribute('cy', pt.y.toString());
            circle.setAttribute('r', '5');
            circle.setAttribute('fill', '#ffffff');
            circle.setAttribute('stroke', strokeColor);
            circle.setAttribute('stroke-width', '2.5');
            circle.setAttribute('style', 'cursor: pointer; transition: r 0.2s;');

            circle.addEventListener('mouseenter', (e) => {
                circle.setAttribute('r', '8');
                lineTooltip.style.opacity = '1';
                const amt = months[idx][labelName === 'Fuel' ? 'fuel' : 'other'];
                lineTooltip.innerHTML = `<strong>${months[idx].label} — ${labelName}</strong><br/>$${amt.toFixed(2)}`;
                moveTooltip(e);
            });

            circle.addEventListener('mousemove', moveTooltip);

            circle.addEventListener('mouseleave', () => {
                circle.setAttribute('r', '5');
                lineTooltip.style.opacity = '0';
            });

            pointsGroup.appendChild(circle);
        });
    }

    drawLine(fuelPoints, categoryMeta.Fuel.color, 'Fuel');
    drawLine(otherPoints, categoryMeta.Maintenance.color, 'Other Expenses');

    // Draw Month Labels along the bottom
    months.forEach((m, idx) => {
        const x = xMin + (idx / 5) * (xMax - xMin);
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', x.toString());
        text.setAttribute('y', '190');
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('fill', '#6b7280');
        text.setAttribute('font-size', '10px');
        text.setAttribute('font-weight', '500');
        text.textContent = m.label;
        pointsGroup.appendChild(text);
    });

    function moveTooltip(e) {
        const bounds = lineChartSvg.getBoundingClientRect();
        const mouseX = e.clientX - bounds.left;
        const mouseY = e.clientY - bounds.top;
        lineTooltip.style.left = `${mouseX + 15}px`;
        lineTooltip.style.top = `${mouseY - 15}px`;
    }
}

// Render dynamic log items
function renderTimeline() {
    const list = document.getElementById('timelineList');
    list.innerHTML = '';

    // Apply Filter & Search
    const filtered = expenseData.filter(rec => {
        const matchesCat = currentFilter === 'all' || rec.category === currentFilter;
        const matchesSearch = currentSearch === '' || rec.vehicleId.toLowerCase().includes(currentSearch.toLowerCase()) || rec.vehicleModel.toLowerCase().includes(currentSearch.toLowerCase());
        return matchesCat && matchesSearch;
    });

    if (filtered.length === 0) {
        list.innerHTML = `<div class="activity-empty">No transactions found matching criteria.</div>`;
        return;
    }

    filtered.forEach(rec => {
        const meta = categoryMeta[rec.category] || categoryMeta.Other;
        const item = document.createElement('div');
        item.className = 'log-item';
        
        item.innerHTML = `
            <div class="log-details">
                <div class="log-icon-wrapper ${meta.iconClass}">
                    <i class="ph ${meta.icon}"></i>
                </div>
                <div class="log-info">
                    <span class="log-title">${rec.vehicleModel} (${rec.vehicleId})</span>
                    <span class="log-subtitle">${rec.details}</span>
                </div>
            </div>
            <div class="log-amount-container">
                <div class="log-amount">$${rec.amount.toFixed(2)}</div>
                <span class="tag ${meta.tagClass}">${rec.category}</span>
                <div class="log-date">${rec.date}</div>
            </div>
        `;
        list.appendChild(item);
    });
}

function populateVehicleSelects() {
    const fuelSelect = document.getElementById('fuelVehicle');
    const expenseSelect = document.getElementById('expenseVehicle');

    [fuelSelect, expenseSelect].forEach(select => {
        if (!select) return;
        select.innerHTML = '<option value="">Choose a vehicle...</option>';
        mockVehicles.forEach(vehicle => {
            const option = document.createElement('option');
            option.value = vehicle.id;
            option.textContent = `${vehicle.model} (${vehicle.id})`;
            select.appendChild(option);
        });
    });
}

function bindFormHandlers() {
    const fuelForm = document.getElementById('fuelForm');
    const expenseForm = document.getElementById('expenseForm');
    const today = new Date().toISOString().slice(0, 10);

    const fuelDate = document.getElementById('fuelDate');
    const expenseDate = document.getElementById('expenseDate');
    if (fuelDate) fuelDate.value = today;
    if (expenseDate) expenseDate.value = today;

    if (fuelForm) {
        fuelForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const vehicleId = document.getElementById('fuelVehicle').value;
            const date = document.getElementById('fuelDate').value;

            if (!vehicleId || !date) {
                alert('Please select a vehicle and date for this fuel entry.');
                return;
            }

            const liters = parseFloat(document.getElementById('fuelLiters').value);
            const cost = parseFloat(document.getElementById('fuelCost').value);

            if (isNaN(liters) || isNaN(cost) || liters <= 0 || cost <= 0) {
                alert('Please enter valid fuel quantity and cost.');
                return;
            }

            const store = getStorage();
            store[vehicleId] = store[vehicleId] || { fuel: [], other: [] };
            store[vehicleId].fuel.push({ date, liters, cost });
            saveStorage(store);

            processExpenses();
            updateMetrics();
            renderDonutChart();
            renderLineChart();
            renderTimeline();

            fuelForm.reset();
            if (fuelDate) fuelDate.value = today;
            alert('Fuel entry logged successfully!');
        });
    }

    if (expenseForm) {
        expenseForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const vehicleId = document.getElementById('expenseVehicle').value;
            const date = document.getElementById('expenseDate').value;

            if (!vehicleId || !date) {
                alert('Please select a vehicle and date for this expense.');
                return;
            }

            const category = document.getElementById('expenseCategory').value.trim();
            const amount = parseFloat(document.getElementById('expenseAmount').value);

            if (!category || isNaN(amount) || amount <= 0) {
                alert('Please enter a category and valid amount.');
                return;
            }

            const store = getStorage();
            store[vehicleId] = store[vehicleId] || { fuel: [], other: [] };
            store[vehicleId].other.push({ date, category, amount });
            saveStorage(store);

            processExpenses();
            updateMetrics();
            renderDonutChart();
            renderLineChart();
            renderTimeline();

            expenseForm.reset();
            if (expenseDate) expenseDate.value = today;
            alert('Expense entry logged successfully!');
        });
    }
}

// Set up UI filtering controls
function initFilters() {
    const tabs = document.querySelectorAll('.filter-tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentFilter = tab.getAttribute('data-filter');
            renderTimeline();
        });
    });

    const searchInput = document.getElementById('globalSearchInput');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            currentSearch = e.target.value;
            renderTimeline();
        });
    }
}

// DOM Setup on load
document.addEventListener('DOMContentLoaded', () => {
    seedSampleData();
    populateVehicleSelects();
    processExpenses();
    updateMetrics();
    renderDonutChart();
    renderLineChart();
    renderTimeline();
    bindFormHandlers();
    initFilters();
});
