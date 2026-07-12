// COMPLETE MAINTENANCE PAGE ENHANCEMENT
// Add these THREE lines to maintenance.html:
// 1. In <head> (after line 9): <link rel="stylesheet" href="css/maintenance-enhanced.css">
// 2. In <head> (after line 9): <link rel="stylesheet" href="css/maintenance-enhanced.css">
// 3. Before </body> (around line 1271): <script src="js/maintenance-complete.js"></script>

document.addEventListener('DOMContentLoaded', () => {
    
    // ============================================
    // KEYBOARD SHORTCUTS
    // ============================================
    
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + N - Schedule New Maintenance
        if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
            e.preventDefault();
            const scheduleBtn = document.getElementById('scheduleMaintenanceBtn');
            if (scheduleBtn) scheduleBtn.click();
        }
        
        // Ctrl/Cmd + F - Focus Search
        if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
            e.preventDefault();
            const searchInput = document.getElementById('searchInput');
            if (searchInput) {
                searchInput.focus();
                searchInput.select();
            }
        }
        
        // Escape - Close all modals/drawers
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal-overlay.active').forEach(modal => {
                modal.classList.remove('active');
            });
            const picker = document.querySelector('#date-range-picker');
            if (picker) picker.remove();
        }
        
        // Ctrl/Cmd + E - Export
        if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
            e.preventDefault();
            const exportBtn = document.getElementById('exportBtn');
            if (exportBtn) exportBtn.click();
        }
        
        // 1 - Switch to Upcoming tab
        if (e.key === '1' && !e.ctrlKey && !e.metaKey && document.activeElement.tagName !== 'INPUT') {
            const upcomingTab = document.querySelector('.tab-btn[data-tab="upcoming"]');
            if (upcomingTab) upcomingTab.click();
        }
        
        // 2 - Switch to In Progress tab
        if (e.key === '2' && !e.ctrlKey && !e.metaKey && document.activeElement.tagName !== 'INPUT') {
            const inProgressTab = document.querySelector('.tab-btn[data-tab="in-progress"]');
            if (inProgressTab) inProgressTab.click();
        }
        
        // 3 - Switch to Completed tab
        if (e.key === '3' && !e.ctrlKey && !e.metaKey && document.activeElement.tagName !== 'INPUT') {
            const completedTab = document.querySelector('.tab-btn[data-tab="completed"]');
            if (completedTab) completedTab.click();
        }
        
        // ? - Show keyboard shortcuts
        if (e.key === '?' && !e.ctrlKey && !e.metaKey && document.activeElement.tagName !== 'INPUT') {
            e.preventDefault();
            showKeyboardShortcuts();
        }
    });
    
    // ============================================
    // SEARCH FUNCTIONALITY
    // ============================================
    
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const searchTerm = e.target.value.toLowerCase().trim();
            const items = document.querySelectorAll('.maintenance-item');
            let visibleCount = 0;
            
            items.forEach(item => {
                const text = item.textContent.toLowerCase();
                const matches = text.includes(searchTerm);
                item.style.display = matches ? 'flex' : 'none';
                if (matches) visibleCount++;
            });
            
            updateEmptyState(visibleCount, searchTerm, 'search');
        });
        
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                searchInput.value = '';
                searchInput.dispatchEvent(new Event('input'));
                searchInput.blur();
            }
        });
    }
    
    // ============================================
    // FILTER FUNCTIONALITY
    // ============================================
    
    const vehicleFilter = document.getElementById('vehicleFilter');
    const priorityFilter = document.getElementById('priorityFilter');
    
    function applyFilters() {
        const vehicleValue = vehicleFilter ? vehicleFilter.value : '';
        const priorityValue = priorityFilter ? priorityFilter.value : '';
        const searchTerm = searchInput ? searchInput.value.toLowerCase().trim() : '';
        
        const items = document.querySelectorAll('.maintenance-item');
        let visibleCount = 0;
        
        items.forEach(item => {
            const itemText = item.textContent.toLowerCase();
            let showItem = true;
            
            if (vehicleValue && !itemText.includes(vehicleValue.toLowerCase())) {
                showItem = false;
            }
            if (priorityValue && !itemText.includes(priorityValue.toLowerCase())) {
                showItem = false;
            }
            if (searchTerm && !itemText.includes(searchTerm)) {
                showItem = false;
            }
            
            item.style.display = showItem ? 'flex' : 'none';
            if (showItem) visibleCount++;
        });
        
        updateEmptyState(visibleCount, '', 'filter');
    }
    
    if (vehicleFilter) vehicleFilter.addEventListener('change', applyFilters);
    if (priorityFilter) priorityFilter.addEventListener('change', applyFilters);
    
    // ============================================
    // DATE FILTER FUNCTIONALITY
    // ============================================
    
    const dateFilterBtn = document.querySelector('.date-filter');
    if (dateFilterBtn) {
        dateFilterBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            createDatePicker();
        });
    }
    
    function createDatePicker() {
        const existingPicker = document.querySelector('#date-range-picker');
        if (existingPicker) existingPicker.remove();
        
        const today = new Date();
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
        const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        
        const picker = document.createElement('div');
        picker.id = 'date-range-picker';
        picker.className = 'date-range-picker';
        picker.innerHTML = `
            <div class="date-picker-content">
                <div class="date-picker-header">
                    <h3>Select Date Range</h3>
                    <button class="close-picker"><i class="ph ph-x"></i></button>
                </div>
                <div class="date-picker-body">
                    <div class="date-range-options">
                        <button class="date-option active" data-range="this-month">
                            <i class="ph ph-calendar"></i>
                            <span>This Month</span>
                            <small>${firstDay.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${lastDay.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</small>
                        </button>
                        <button class="date-option" data-range="last-month">
                            <i class="ph ph-calendar-arrow-left"></i>
                            <span>Last Month</span>
                            <small>${new Date(today.getFullYear(), today.getMonth() - 1, 1).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${new Date(today.getFullYear(), today.getMonth(), 0).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</small>
                        </button>
                        <button class="date-option" data-range="this-quarter">
                            <i class="ph ph-calendar-check"></i>
                            <span>This Quarter</span>
                            <small>${getQuarterRange(today)}</small>
                        </button>
                        <button class="date-option" data-range="this-year">
                            <i class="ph ph-calendar-star"></i>
                            <span>This Year</span>
                            <small>Jan 1 - Dec 31, ${today.getFullYear()}</small>
                        </button>
                        <button class="date-option" data-range="custom">
                            <i class="ph ph-calendar-plus"></i>
                            <span>Custom Range</span>
                            <small>Select specific dates</small>
                        </button>
                    </div>
                    <div class="custom-date-range" id="customDateRange" style="display: none;">
                        <div class="form-group">
                            <label>From Date</label>
                            <input type="date" id="fromDate" class="form-control">
                        </div>
                        <div class="form-group">
                            <label>To Date</label>
                            <input type="date" id="toDate" class="form-control">
                        </div>
                        <button class="btn-primary" id="applyCustomRange" style="width: 100%; margin-top: 1rem;">Apply Range</button>
                    </div>
                </div>
                <div class="date-picker-footer">
                    <button class="btn-secondary" id="clearDateFilter">Clear Filter</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(picker);
        
        picker.querySelector('.close-picker').addEventListener('click', () => picker.remove());
        
        picker.querySelectorAll('.date-option').forEach(option => {
            option.addEventListener('click', () => {
                picker.querySelectorAll('.date-option').forEach(o => o.classList.remove('active'));
                option.classList.add('active');
                
                const range = option.dataset.range;
                const customRange = document.getElementById('customDateRange');
                
                if (range === 'custom') {
                    customRange.style.display = 'block';
                } else {
                    customRange.style.display = 'none';
                    applyDateFilter(range);
                    picker.remove();
                }
            });
        });
        
        picker.querySelector('#applyCustomRange').addEventListener('click', () => {
            const fromDate = document.getElementById('fromDate').value;
            const toDate = document.getElementById('toDate').value;
            
            if (fromDate && toDate) {
                applyCustomDateFilter(fromDate, toDate);
                picker.remove();
            } else {
                showToast('Please select both from and to dates', 'error');
            }
        });
        
        picker.querySelector('#clearDateFilter').addEventListener('click', () => {
            clearDateFilter();
            picker.remove();
        });
        
        picker.addEventListener('click', (e) => {
            if (e.target === picker) picker.remove();
        });
    }
    
    function getQuarterRange(date) {
        const quarter = Math.floor(date.getMonth() / 3);
        const startMonth = quarter * 3;
        const endMonth = startMonth + 2;
        const startDate = new Date(date.getFullYear(), startMonth, 1);
        const endDate = new Date(date.getFullYear(), endMonth + 1, 0);
        return `${startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
    }
    
    function applyDateFilter(range) {
        const today = new Date();
        let startDate, endDate;
        
        switch (range) {
            case 'this-month':
                startDate = new Date(today.getFullYear(), today.getMonth(), 1);
                endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
                break;
            case 'last-month':
                startDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
                endDate = new Date(today.getFullYear(), today.getMonth(), 0);
                break;
            case 'this-quarter':
                const quarter = Math.floor(today.getMonth() / 3);
                const startMonth = quarter * 3;
                startDate = new Date(today.getFullYear(), startMonth, 1);
                endDate = new Date(today.getFullYear(), startMonth + 3, 0);
                break;
            case 'this-year':
                startDate = new Date(today.getFullYear(), 0, 1);
                endDate = new Date(today.getFullYear(), 11, 31);
                break;
        }
        
        filterMaintenanceByDate(startDate, endDate);
        updateDateFilterButton(range);
    }
    
    function applyCustomDateFilter(fromDate, toDate) {
        const startDate = new Date(fromDate);
        const endDate = new Date(toDate);
        filterMaintenanceByDate(startDate, endDate);
        updateDateFilterButton('custom', fromDate, toDate);
    }
    
    function filterMaintenanceByDate(startDate, endDate) {
        const items = document.querySelectorAll('.maintenance-item');
        let visibleCount = 0;
        
        items.forEach(item => {
            const dateText = item.textContent;
            const dateMatch = dateText.match(/\w+ (\d+), (\d{4})/);
            
            if (dateMatch) {
                const itemDate = new Date(`${dateMatch[1]} ${dateMatch[2]}`);
                if (itemDate >= startDate && itemDate <= endDate) {
                    item.style.display = 'flex';
                    visibleCount++;
                } else {
                    item.style.display = 'none';
                }
            } else {
                item.style.display = 'none';
            }
        });
        
        updateEmptyState(visibleCount, '', 'date');
    }
    
    function clearDateFilter() {
        const items = document.querySelectorAll('.maintenance-item');
        items.forEach(item => {
            item.style.display = 'flex';
        });
        
        const emptyState = document.querySelector('.empty-state');
        if (emptyState) emptyState.remove();
        
        updateDateFilterButton('all');
    }
    
    function updateDateFilterButton(range, customFrom, customTo) {
        const btn = document.querySelector('.date-filter');
        if (!btn) return;
        
        let label = 'All Time';
        let icon = 'ph-calendar-blank';
        
        switch (range) {
            case 'this-month': label = 'This Month'; icon = 'ph-calendar'; break;
            case 'last-month': label = 'Last Month'; icon = 'ph-calendar-arrow-left'; break;
            case 'this-quarter': label = 'This Quarter'; icon = 'ph-calendar-check'; break;
            case 'this-year': label = 'This Year'; icon = 'ph-calendar-star'; break;
            case 'custom':
                const from = new Date(customFrom).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                const to = new Date(customTo).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                label = `${from} - ${to}`;
                icon = 'ph-calendar-plus';
                break;
            case 'all': label = 'All Time'; icon = 'ph-calendar-blank'; break;
        }
        
        btn.innerHTML = `<i class="ph ${icon}"></i> ${label}`;
    }
    
    // ============================================
    // EXPORT FUNCTIONALITY
    // ============================================
    
    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            showToast('Preparing export...', 'info');
            
            setTimeout(() => {
                const data = [
                    ['Vehicle', 'Type', 'Category', 'Priority', 'Date', 'Cost', 'Status'],
                    ...document.querySelectorAll('.maintenance-item').map(item => {
                        const text = item.textContent;
                        return [
                            text.match(/Van|Truck \w+-\d+/)?.[0] || '',
                            text.match(/Preventive|Corrective|Emergency|Inspection/)?.[0] || '',
                            text.match(/Oil Change|Brake Service|Tire Service|Engine Repair/)?.[0] || '',
                            text.match(/Low|Medium|High|Critical/)?.[0] || '',
                            text.match(/\w+ \d+, \d{4}/)?.[0] || '',
                            text.match(/\$\d+\.\d{2}/)?.[0] || '',
                            ''
                        ];
                    })
                ];
                
                const csvContent = data.map(row => row.join(',')).join('\n');
                const blob = new Blob([csvContent], { type: 'text/csv' });
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `maintenance-export-${new Date().toISOString().split('T')[0]}.csv`;
                a.click();
                window.URL.revokeObjectURL(url);
                
                showToast('Export completed successfully!', 'success');
            }, 1000);
        });
    }
    
    // ============================================
    // TOAST NOTIFICATIONS
    // ============================================
    
    function showToast(message, type = 'success') {
        const existingToast = document.querySelector('.toast');
        if (existingToast) existingToast.remove();
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <i class="ph ${type === 'success' ? 'ph-check-circle' : type === 'error' ? 'ph-x-circle' : 'ph-info'}" style="font-size: 1.25rem;"></i>
            <span>${message}</span>
        `;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'toastOut 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
    
    // ============================================
    // EMPTY STATE MANAGEMENT
    // ============================================
    
    function updateEmptyState(visibleCount, searchTerm, filterType) {
        const container = document.getElementById('maintenanceList');
        
        if (visibleCount === 0) {
            if (!document.querySelector('.empty-state')) {
                const emptyState = document.createElement('div');
                emptyState.className = 'empty-state';
                
                let icon = 'ph-funnel';
                let title = 'No matching records';
                let message = 'Try adjusting your filters';
                
                if (filterType === 'search') {
                    icon = 'ph-magnifying-glass';
                    title = 'No results found';
                    message = 'Try adjusting your search terms';
                } else if (filterType === 'date') {
                    icon = 'ph-calendar-x';
                    title = 'No records in this date range';
                    message = 'Try selecting a different date range';
                }
                
                emptyState.innerHTML = `
                    <i class="ph ${icon}"></i>
                    <h3>${title}</h3>
                    <p>${message}</p>
                `;
                container.appendChild(emptyState);
            }
        } else {
            const emptyState = container.querySelector('.empty-state');
            if (emptyState) emptyState.remove();
        }
    }
    
    // ============================================
    // KEYBOARD SHORTCUTS HELP
    // ============================================
    
    function showKeyboardShortcuts() {
        const existingModal = document.querySelector('#keyboard-shortcuts-modal');
        if (existingModal) {
            existingModal.remove();
            return;
        }
        
        const modal = document.createElement('div');
        modal.id = 'keyboard-shortcuts-modal';
        modal.className = 'modal-overlay active';
        modal.innerHTML = `
            <div class="modal" style="max-width: 500px;">
                <div class="modal-header">
                    <h2>Keyboard Shortcuts</h2>
                    <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">&times;</button>
                </div>
                <div class="modal-body">
                    <div style="display: grid; gap: 0.75rem;">
                        <div style="display: flex; justify-content: space-between;">
                            <span>Schedule Maintenance</span>
                            <kbd style="background: var(--border); padding: 0.25rem 0.5rem; border-radius: 4px;">Ctrl + N</kbd>
                        </div>
                        <div style="display: flex; justify-content: space-between;">
                            <span>Focus Search</span>
                            <kbd style="background: var(--border); padding: 0.25rem 0.5rem; border-radius: 4px;">Ctrl + F</kbd>
                        </div>
                        <div style="display: flex; justify-content: space-between;">
                            <span>Export Data</span>
                            <kbd style="background: var(--border); padding: 0.25rem 0.5rem; border-radius: 4px;">Ctrl + E</kbd>
                        </div>
                        <div style="display: flex; justify-content: space-between;">
                            <span>Close Modals</span>
                            <kbd style="background: var(--border); padding: 0.25rem 0.5rem; border-radius: 4px;">Escape</kbd>
                        </div>
                        <div style="display: flex; justify-content: space-between;">
                            <span>Upcoming Tab</span>
                            <kbd style="background: var(--border); padding: 0.25rem 0.5rem; border-radius: 4px;">1</kbd>
                        </div>
                        <div style="display: flex; justify-content: space-between;">
                            <span>In Progress Tab</span>
                            <kbd style="background: var(--border); padding: 0.25rem 0.5rem; border-radius: 4px;">2</kbd>
                        </div>
                        <div style="display: flex; justify-content: space-between;">
                            <span>Completed Tab</span>
                            <kbd style="background: var(--border); padding: 0.25rem 0.5rem; border-radius: 4px;">3</kbd>
                        </div>
                        <div style="display: flex; justify-content: space-between;">
                            <span>Show This Help</span>
                            <kbd style="background: var(--border); padding: 0.25rem 0.5rem; border-radius: 4px;">?</kbd>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.remove();
        });
        
        document.body.appendChild(modal);
    }
    
    // ============================================
    // ADD STYLES
    // ============================================
    
    if (!document.querySelector('#enhancement-styles')) {
        const style = document.createElement('style');
        style.id = 'enhancement-styles';
        style.textContent = `
            .toast {
                position: fixed;
                bottom: 2rem;
                right: 2rem;
                padding: 1rem 1.5rem;
                background: var(--background);
                border: 1px solid var(--border);
                border-radius: var(--radius-md);
                box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
                display: flex;
                align-items: center;
                gap: 0.75rem;
                z-index: 1000;
                animation: toastIn 0.3s ease;
                min-width: 300px;
            }
            .toast.success { border-left: 4px solid #10B981; }
            .toast.error { border-left: 4px solid #EF4444; }
            .toast.warning { border-left: 4px solid #F59E0B; }
            .toast.info { border-left: 4px solid #3B82F6; }
            @keyframes toastIn {
                from { opacity: 0; transform: translateY(20px); }
                to { opacity: 1; transform: translateY(0); }
            }
            @keyframes toastOut {
                from { opacity: 1; transform: translateY(0); }
                to { opacity: 0; transform: translateY(20px); }
            }
            .empty-state {
                text-align: center;
                padding: 3rem 2rem;
                color: var(--text-secondary);
            }
            .empty-state i {
                font-size: 4rem;
                margin-bottom: 1rem;
                opacity: 0.3;
            }
            .empty-state h3 {
                font-size: 1.125rem;
                font-weight: 600;
                margin-bottom: 0.5rem;
                color: var(--text-primary);
            }
            .date-range-picker {
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                z-index: 1000;
                background: rgba(0, 0, 0, 0.5);
                backdrop-filter: blur(4px);
                padding: 2rem;
                border-radius: var(--radius-lg);
            }
            .date-picker-content {
                background: var(--background);
                border: 1px solid var(--border);
                border-radius: var(--radius-md);
                padding: 1.5rem;
                min-width: 400px;
                max-width: 500px;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            }
            .date-picker-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 1.5rem;
                padding-bottom: 1rem;
                border-bottom: 1px solid var(--border);
            }
            .date-picker-header h3 {
                margin: 0;
                font-size: 1.125rem;
                font-weight: 600;
            }
            .close-picker {
                background: none;
                border: none;
                cursor: pointer;
                padding: 0.5rem;
                border-radius: var(--radius-sm);
                display: flex;
                align-items: center;
                justify-content: center;
                transition: background 0.2s;
            }
            .close-picker:hover {
                background: var(--border);
            }
            .date-picker-body {
                margin-bottom: 1.5rem;
            }
            .date-range-options {
                display: flex;
                flex-direction: column;
                gap: 0.5rem;
            }
            .date-option {
                display: flex;
                align-items: center;
                gap: 1rem;
                padding: 1rem;
                border: 1px solid var(--border);
                border-radius: var(--radius-md);
                background: var(--background);
                cursor: pointer;
                transition: all 0.2s;
                text-align: left;
            }
            .date-option:hover {
                border-color: var(--primary);
                background: var(--background);
            }
            .date-option.active {
                border-color: var(--primary);
                background: rgba(59, 130, 246, 0.1);
            }
            .date-option i {
                font-size: 1.5rem;
                color: var(--primary);
            }
            .date-option span {
                font-weight: 600;
                font-size: 0.875rem;
            }
            .date-option small {
                display: block;
                color: var(--text-secondary);
                font-size: 0.75rem;
                margin-top: 0.25rem;
            }
            .custom-date-range {
                margin-top: 1rem;
                padding-top: 1rem;
                border-top: 1px solid var(--border);
            }
            .custom-date-range .form-group {
                margin-bottom: 1rem;
            }
            .custom-date-range label {
                display: block;
                margin-bottom: 0.5rem;
                font-size: 0.875rem;
                font-weight: 500;
            }
            .custom-date-range input {
                width: 100%;
                padding: 0.75rem;
                border: 1px solid var(--border);
                border-radius: var(--radius-sm);
                background: var(--background);
                color: var(--text-primary);
            }
            .date-picker-footer {
                padding-top: 1rem;
                border-top: 1px solid var(--border);
            }
            .date-picker-footer button {
                width: 100%;
            }
            .date-filter {
                cursor: pointer;
                transition: all 0.2s;
            }
            .date-filter:hover {
                background: var(--background);
                border-color: var(--primary);
            }
        `;
        document.head.appendChild(style);
    }
    
    console.log('Maintenance Complete Enhancement Loaded');
    console.log('Press ? for keyboard shortcuts');
});
