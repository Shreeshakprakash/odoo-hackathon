(function(){
    const STORAGE_KEY = 'transitops_drivers_v1';

    function ensureSampleData(){
        try{
            const raw = localStorage.getItem(STORAGE_KEY);
            if(raw) return;
            const sample = [
                { id: 1001, vehicleReg: 'ABC-1234', fullName: 'John Doe', licenseNumber: 'DL-9827415', licenseCategory: 'Class A', licenseExpiry: '2028-11-14', contactNumber: '+1 (555) 019-2834', safetyScore: 94, driverStatus: 'Available' },
                { id: 1002, vehicleReg: 'GHI-9012', fullName: 'Alex Morgan', licenseNumber: 'DL-2233445', licenseCategory: 'Class B', licenseExpiry: '2026-09-30', contactNumber: '+1 (555) 334-2211', safetyScore: 88, driverStatus: 'On Trip' },
                { id: 1003, vehicleReg: 'XYZ-9012', fullName: 'Priya Patel', licenseNumber: 'DL-5566778', licenseCategory: 'Class C', licenseExpiry: '2025-04-12', contactNumber: '+1 (555) 778-9900', safetyScore: 76, driverStatus: 'Off Duty' },
                { id: 1004, vehicleReg: '', fullName: 'Carlos Rodriguez', licenseNumber: 'DL-6677889', licenseCategory: 'Special Heavy', licenseExpiry: '2029-01-20', contactNumber: '+1 (555) 441-2233', safetyScore: 82, driverStatus: 'Available' },
                { id: 1005, vehicleReg: 'PQR-1234', fullName: 'Maya Chen', licenseNumber: 'DL-9988776', licenseCategory: 'Class A', licenseExpiry: '2027-07-08', contactNumber: '+1 (555) 992-3344', safetyScore: 91, driverStatus: 'Available' }
            ];
            localStorage.setItem(STORAGE_KEY, JSON.stringify(sample));
        }catch(e){ console.error('Unable to set sample drivers', e); }
    }

    const modal = document.getElementById('driverModal');
    const openBtn = document.getElementById('addDriverBtn');
    const closeBtn = document.getElementById('closeModalBtn');
    const cancelBtn = document.getElementById('cancelModalBtn');
    const driverForm = document.getElementById('driverForm');
    const tableBody = document.getElementById('driverTableBody');
    const searchBox = document.querySelector('.search-box input');
    const sidebar = document.querySelector('.sidebar');

    function loadDrivers(){ try{ return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }catch(e){ console.error(e); return []; } }
    function saveDrivers(list){ localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); }

    function escapeHtml(text){ return String(text||'')
            .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
            .replace(/"/g,'&quot;').replace(/'/g,'&#039;'); }

    function formatRow(d){
        return `\n            <tr>\n                <td><strong>${escapeHtml(d.fullName)}</strong></td>\n                <td>${escapeHtml(d.vehicleReg||'')}</td>\n                <td>${escapeHtml(d.licenseNumber)}</td>\n                <td>${escapeHtml(d.licenseCategory)}</td>\n                <td>${escapeHtml(d.licenseExpiry)}</td>\n                <td>${escapeHtml(d.contactNumber)}</td>\n                <td><span style="font-weight:600; color:#10B981">${escapeHtml(String(d.safetyScore))} / 100</span></td>\n                <td><span class="status-badge">${escapeHtml(d.driverStatus)}</span></td>\n                <td>\n                    <button class="btn-secondary" data-id="${d.id}" data-action="edit" aria-label="Edit ${escapeHtml(d.fullName)}"><i class="ph ph-pencil-simple"></i></button>\n                    <button class="btn-secondary" data-id="${d.id}" data-action="delete" aria-label="Delete ${escapeHtml(d.fullName)}"><i class="ph ph-trash"></i></button>\n                </td>\n            </tr>\n        `;
    }

    function renderDrivers(filter){
        const drivers = loadDrivers();
        const list = (filter && filter.trim()) ? drivers.filter(d=> JSON.stringify(d).toLowerCase().includes(filter.toLowerCase())) : drivers;
        tableBody.innerHTML = '';
        if(list.length===0){ const r=document.createElement('tr'); r.innerHTML = '<td colspan="8" style="text-align:center; opacity:0.7">No drivers found. Click "Add Driver" to create one.</td>'; tableBody.appendChild(r); return; }
        list.forEach(d=> tableBody.insertAdjacentHTML('beforeend', formatRow(d)));
    }

    function openModal(){ modal.classList.add('active'); modal.style.display = 'flex'; document.getElementById('driverName').focus(); }
    function closeModal(){ modal.classList.remove('active'); modal.style.display = 'none'; driverForm.reset(); }

    openBtn.addEventListener('click', openModal);
    [closeBtn, cancelBtn].forEach(b=> b.addEventListener('click', (e)=>{ e.preventDefault(); closeModal(); }));

    document.addEventListener('keydown', (e)=>{ if(e.key==='Escape' && modal.classList.contains('active')) closeModal(); });

    driverForm.addEventListener('submit', function(e){
        e.preventDefault();
        const drivers = loadDrivers();
        const id = Date.now();
        const newDriver = {
            id,
            fullName: document.getElementById('driverName').value.trim(),
            licenseNumber: document.getElementById('licenseNumber').value.trim(),
            licenseCategory: document.getElementById('licenseCategory').value,
            licenseExpiry: document.getElementById('licenseExpiry').value,
            contactNumber: document.getElementById('contactNumber').value.trim(),
            safetyScore: Number(document.getElementById('safetyScore').value) || 0,
            driverStatus: document.getElementById('driverStatus').value
        };
        drivers.push(newDriver); saveDrivers(drivers); renderDrivers(searchBox.value||''); closeModal();
    });

    tableBody.addEventListener('click', function(e){
        const btn = e.target.closest('button'); if(!btn) return;
        const action = btn.dataset.action; const id = Number(btn.dataset.id);
        if(action==='delete'){
            if(!confirm('Delete this driver?')) return;
            let drivers = loadDrivers(); drivers = drivers.filter(d=> d.id !== id); saveDrivers(drivers); renderDrivers(searchBox.value||'');
        } else if(action==='edit'){
            const drivers = loadDrivers(); const drv = drivers.find(d=> d.id===id); if(!drv) return;
            document.getElementById('driverName').value = drv.fullName;
            document.getElementById('licenseNumber').value = drv.licenseNumber;
            document.getElementById('licenseCategory').value = drv.licenseCategory;
            document.getElementById('licenseExpiry').value = drv.licenseExpiry;
            document.getElementById('contactNumber').value = drv.contactNumber;
            document.getElementById('safetyScore').value = drv.safetyScore;
            document.getElementById('driverStatus').value = drv.driverStatus;
            const remaining = drivers.filter(d=> d.id !== id); saveDrivers(remaining); openModal();
        }
    });

    // responsive sidebar toggle
    if(window.matchMedia('(max-width:900px)').matches){
        const toggle = document.createElement('button'); toggle.className='btn-secondary'; toggle.style.marginRight='8px'; toggle.innerText='☰'; toggle.addEventListener('click', ()=> sidebar.classList.toggle('open'));
        const topbar = document.querySelector('.topbar'); if(topbar) topbar.insertBefore(toggle, topbar.firstChild);
    }

    ensureSampleData(); renderDrivers('');
})();
