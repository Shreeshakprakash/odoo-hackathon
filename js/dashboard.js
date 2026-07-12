const mockVehicles = [
    { id: 'XYZ-9012', model: 'Volvo VNL 860', type: 'Truck', capacity: '18000', odometer: '145,200', cost: '145,000', status: 'Available' },
    { id: 'ABC-1234', model: 'Ford Transit 350', type: 'Van', capacity: '2000', odometer: '45,000', cost: '45,000', status: 'On Trip' },
    { id: 'DEF-5678', model: 'Freightliner Cascadia', type: 'Truck', capacity: '25000', odometer: '120,500', cost: '160,000', status: 'In Shop' },
    { id: 'GHI-9012', model: 'Mercedes Sprinter', type: 'Van', capacity: '1800', odometer: '22,100', cost: '52,000', status: 'Available' },
    { id: 'JKL-3456', model: 'Thermo King Reefer', type: 'Reefer', capacity: '12000', odometer: '89,000', cost: '85,000', status: 'Retired' },
    { id: 'MNO-7890', model: 'Chevy Silverado 3500', type: 'Pickup', capacity: '3500', odometer: '12,400', cost: '60,000', status: 'Available' },
    { id: 'PQR-1234', model: 'Peterbilt 579', type: 'Truck', capacity: '24000', odometer: '210,000', cost: '155,000', status: 'On Trip' },
];

const mockDrivers = [
    { name: 'Marcus Vance', avatar: 'MV', status: 'Active Duty', sub: 'Driving XYZ-9012', class: 'badge-driver-active' },
    { name: 'Elena Rostova', avatar: 'ER', status: 'Active Duty', sub: 'Driving ABC-1234', class: 'badge-driver-active' },
    { name: 'David Chen', avatar: 'DC', status: 'Rest Break', sub: 'Standby at Depot', class: 'badge-driver-break' },
    { name: 'Clara Oswald', avatar: 'CO', status: 'Active Duty', sub: 'Driving PQR-1234', class: 'badge-driver-active' },
    { name: 'James Carter', avatar: 'JC', status: 'On Standby', sub: 'Awaiting dispatch', class: 'badge-driver-standby' }
];

// Logistics network coordinates
const depots = {
    'Seattle': { x: 50, y: 60, label: 'Seattle (SEA)' },
    'Chicago': { x: 260, y: 80, label: 'Chicago (CHI)' },
    'New York': { x: 420, y: 90, label: 'New York (NYC)' },
    'Los Angeles': { x: 70, y: 260, label: 'Los Angeles (LAX)' },
    'Dallas': { x: 240, y: 280, label: 'Dallas (DAL)' },
    'Atlanta': { x: 370, y: 240, label: 'Atlanta (ATL)' },
    'Miami': { x: 430, y: 330, label: 'Miami (MIA)' }
};

// Route connection lines
const routes = [
    ['Seattle', 'Chicago'],
    ['Chicago', 'New York'],
    ['Seattle', 'Los Angeles'],
    ['Los Angeles', 'Dallas'],
    ['Dallas', 'Atlanta'],
    ['Atlanta', 'Miami'],
    ['Chicago', 'Dallas'],
    ['Atlanta', 'New York']
];

// Moving simulated trucks
const trucks = [
    { id: 'XYZ-9012', model: 'Volvo VNL', driver: 'Marcus Vance', start: 'Seattle', end: 'Chicago', progress: 0.1, speed: 64, cargo: 'Electronics' },
    { id: 'ABC-1234', model: 'Ford Transit', driver: 'Elena Rostova', start: 'Chicago', end: 'New York', progress: 0.45, speed: 58, cargo: 'Medical Supplies' },
    { id: 'PQR-1234', model: 'Peterbilt 579', driver: 'Clara Oswald', start: 'Dallas', end: 'Atlanta', progress: 0.72, speed: 62, cargo: 'Fresh Produce' },
    { id: 'DEF-5678', model: 'Freightliner', driver: 'Standby Driver', start: 'Los Angeles', end: 'Seattle', progress: 0.3, speed: 55, cargo: 'Automotive Parts' }
];

// Initialize metrics from localStorage registry & expenses
function syncDashboardMetrics() {
    let store = {};
    try {
        store = JSON.parse(localStorage.getItem('fleetExpenses') || '{}');
    } catch (e) {
        store = {};
    }

    // Spend calculations
    let totalSpent = 0;
    Object.keys(store).forEach(vid => {
        const vdata = store[vid];
        if (vdata.fuel) vdata.fuel.forEach(f => totalSpent += Number(f.cost));
        if (vdata.other) vdata.other.forEach(o => totalSpent += Number(o.amount));
    });

    // Asset counts
    const activeSize = mockVehicles.length;
    const dispatchCount = mockVehicles.filter(v => v.status === 'On Trip').length || 3;
    const shopCount = mockVehicles.filter(v => v.status === 'In Shop').length || 2;

    document.getElementById('kpiFleetSize').textContent = activeSize;
    document.getElementById('kpiDispatches').textContent = dispatchCount;
    document.getElementById('kpiShopAlerts').textContent = shopCount;
    document.getElementById('kpiBudgetUtilized').textContent = `$${totalSpent.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// Draw and animate the interactive Logistics Map
function runMapTracker() {
    const canvas = document.getElementById('mapCanvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const container = canvas.parentElement;

    // Handle high DPI displays
    function resizeCanvas() {
        const rect = container.getBoundingClientRect();
        canvas.width = rect.width;
        canvas.height = rect.height;
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Mouse movement state
    let mousePos = { x: 0, y: 0 };
    let activeHoverIndex = -1;
    const tooltip = document.getElementById('mapTooltip');

    canvas.addEventListener('mousemove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mousePos.x = e.clientX - rect.left;
        mousePos.y = e.clientY - rect.top;
    });

    // Core Animation Frame Loop
    function animate() {
        // Clear background
        ctx.fillStyle = '#0f172a'; // Sleek dark slate
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw connections (roads)
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 1.5;
        routes.forEach(route => {
            const from = depots[route[0]];
            const to = depots[route[1]];
            if (from && to) {
                ctx.beginPath();
                ctx.moveTo(from.x, from.y);
                ctx.lineTo(to.x, to.y);
                ctx.stroke();
            }
        });

        // Draw depots (nodes)
        Object.keys(depots).forEach(key => {
            const dp = depots[key];
            
            // Draw glow
            ctx.beginPath();
            ctx.arc(dp.x, dp.y, 6, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(79, 70, 229, 0.4)';
            ctx.fill();

            // Draw center node
            ctx.beginPath();
            ctx.arc(dp.x, dp.y, 3.5, 0, Math.PI * 2);
            ctx.fillStyle = '#818cf8';
            ctx.fill();

            // Text Label
            ctx.fillStyle = '#94a3b8';
            ctx.font = 'bold 9px Inter, sans-serif';
            ctx.fillText(dp.label, dp.x + 8, dp.y + 3);
        });

        // Update physics and draw trucks
        let hoveredTruckIdx = -1;

        trucks.forEach((truck, idx) => {
            const startDepot = depots[truck.start];
            const endDepot = depots[truck.end];
            if (!startDepot || !endDepot) return;

            // Increment progression
            truck.progress += 0.0006;
            if (truck.progress >= 1.0) {
                truck.progress = 0;
                // Alternate destinations
                const temp = truck.start;
                truck.start = truck.end;
                truck.end = temp;
            }

            // Interpolate position coordinates
            const tx = startDepot.x + (endDepot.x - startDepot.x) * truck.progress;
            const ty = startDepot.y + (endDepot.y - startDepot.y) * truck.progress;

            // Collision check for tooltip (within 12px)
            const dist = Math.hypot(tx - mousePos.x, ty - mousePos.y);
            if (dist < 12) {
                hoveredTruckIdx = idx;
            }

            // Draw path trails
            ctx.beginPath();
            ctx.arc(tx, ty, 5.5, 0, Math.PI * 2);
            ctx.fillStyle = hoveredTruckIdx === idx ? '#10b981' : '#4f46e5';
            ctx.fill();
            
            // Draw center dot
            ctx.beginPath();
            ctx.arc(tx, ty, 2.5, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.fill();

            // Draw vehicle plate labeling
            ctx.fillStyle = '#e2e8f0';
            ctx.font = '500 8px Inter, sans-serif';
            ctx.fillText(truck.id, tx - 16, ty - 8);

            // Store temporary positions for tooltip render outside this loop
            truck.currentX = tx;
            truck.currentY = ty;
        });

        // Display tooltip on hover
        if (hoveredTruckIdx !== -1) {
            const tr = trucks[hoveredTruckIdx];
            activeHoverIndex = hoveredTruckIdx;
            tooltip.style.opacity = '1';
            tooltip.style.left = `${tr.currentX + 15}px`;
            tooltip.style.top = `${tr.currentY - 15}px`;
            tooltip.innerHTML = `
                <div style="font-weight: 700; color: #10b981; margin-bottom: 3px;">🚚 ${tr.model} (${tr.id})</div>
                <div><strong>Driver:</strong> ${tr.driver}</div>
                <div><strong>Route:</strong> ${tr.start} ➜ ${tr.end}</div>
                <div><strong>Speed:</strong> ${tr.speed} mph</div>
                <div><strong>Cargo:</strong> ${tr.cargo}</div>
            `;
        } else {
            activeHoverIndex = -1;
            tooltip.style.opacity = '0';
        }

        requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
}

// Render dynamic duty roster status lists
function renderDutyRoster() {
    const list = document.getElementById('driverRoster');
    if (!list) return;

    list.innerHTML = '';
    mockDrivers.forEach(dr => {
        const item = document.createElement('div');
        item.className = 'driver-row';
        item.innerHTML = `
            <div class="driver-profile-info">
                <div class="driver-circle-avatar">${dr.avatar}</div>
                <div class="driver-name-box">
                    <span>${dr.name}</span>
                    <small>${dr.sub}</small>
                </div>
            </div>
            <span class="badge-driver ${dr.class}">${dr.status}</span>
        `;
        list.appendChild(item);
    });
}

// Real-time operations activity logger feed simulator
function initActivityTicker() {
    const ticker = document.getElementById('dispatchTicker');
    if (!ticker) return;

    const initialEvents = [
        { text: 'Volvo VNL 860 (XYZ-9012) departed Seattle. Cargo: Electronics.', type: 'normal', time: 'Just now' },
        { text: 'Ford Transit 350 (ABC-1234) arrived in New York safely.', type: 'success', time: '3 min ago' },
        { text: 'Routine oil inspection logged for Mercedes Sprinter (GHI-9012).', type: 'normal', time: '12 min ago' },
        { text: 'Speed Warning: Peterbilt 579 (PQR-1234) detected at 78mph near Dallas.', type: 'alert', time: '20 min ago' },
        { text: 'Expense entry of $420.00 logged for Insurance on DEF-5678.', type: 'normal', time: '1 hr ago' }
    ];

    function createTickerItem(ev) {
        const item = document.createElement('div');
        item.className = 'ticker-item';
        
        let dotClass = '';
        if (ev.type === 'alert') dotClass = 'alert';
        else if (ev.type === 'success') dotClass = 'success';

        item.innerHTML = `
            <div class="ticker-dot ${dotClass}"></div>
            <div class="ticker-content">
                <div class="ticker-text">${ev.text}</div>
                <span class="ticker-time">${ev.time}</span>
            </div>
        `;
        return item;
    }

    // Populate initial items
    ticker.innerHTML = '';
    initialEvents.forEach(ev => {
        ticker.appendChild(createTickerItem(ev));
    });

    // Simulation generation loop (every 10 seconds)
    const logs = [
        { text: 'Refuel entry logged for Peterbilt 579 (PQR-1234): 180 Liters ($270.00).', type: 'success' },
        { text: 'Driver Marcus Vance initiated Rest Break shift.', type: 'normal' },
        { text: 'Heavy traffic alert: US-I90 Route Chicago. Delay estimated 15 min.', type: 'alert' },
        { text: 'Freightliner Cascadia (DEF-5678) check-in completed at Los Angeles Depot.', type: 'success' },
        { text: 'Toll fee of $24.50 recorded for Ford Transit 350 (ABC-1234).', type: 'normal' },
        { text: 'Driver David Chen cleared Rest Break. Standby status active.', type: 'normal' }
    ];

    setInterval(() => {
        const rand = logs[Math.floor(Math.random() * logs.length)];
        const newItem = createTickerItem({
            text: rand.text,
            type: rand.type,
            time: 'Just now'
        });

        // Insert at top of list
        ticker.insertBefore(newItem, ticker.firstChild);

        // Update relative times of older children
        Array.from(ticker.children).slice(1).forEach((item, idx) => {
            const timeSpan = item.querySelector('.ticker-time');
            if (timeSpan) {
                const age = idx + 1;
                timeSpan.textContent = `${age * 2} min ago`;
            }
        });

        // Cap feed at 6 items to avoid overflow scroll bloating
        if (ticker.children.length > 7) {
            ticker.removeChild(ticker.lastChild);
        }
    }, 10000);
}

// Initializer on load
document.addEventListener('DOMContentLoaded', () => {
    syncDashboardMetrics();
    runMapTracker();
    renderDutyRoster();
    initActivityTicker();
});
