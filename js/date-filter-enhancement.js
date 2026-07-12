// Date Filter Enhancement for Maintenance Page
// Add this script to maintenance.html before the closing </body> tag: <script src="js/date-filter-enhancement.js"></script>

document.addEventListener('DOMContentLoaded', () => {
    
    const dateFilterBtn = document.querySelector('.date-filter');
    if (!dateFilterBtn) return;
    
    // Create date range picker modal
    function createDatePicker() {
        // Remove existing picker if any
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
                    <button class="close-picker" onclick="this.closest('#date-range-picker').remove()">
                        <i class="ph ph-x"></i>
                    </button>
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
        
        // Add event listeners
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
        
        document.getElementById('applyCustomRange').addEventListener('click', () => {
            const fromDate = document.getElementById('fromDate').value;
            const toDate = document.getElementById('toDate').value;
            
            if (fromDate && toDate) {
                applyCustomDateFilter(fromDate, toDate);
                picker.remove();
            } else {
                alert('Please select both from and to dates');
            }
        });
        
        document.getElementById('clearDateFilter').addEventListener('click', () => {
            clearDateFilter();
            picker.remove();
        });
        
        // Close on outside click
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
        
        // Update empty state
        const container = document.getElementById('maintenanceList');
        if (visibleCount === 0) {
            if (!document.querySelector('.empty-state')) {
                const emptyState = document.createElement('div');
                emptyState.className = 'empty-state';
                emptyState.innerHTML = `
                    <i class="ph ph-calendar-x"></i>
                    <h3>No records in this date range</h3>
                    <p>Try selecting a different date range</p>
                `;
                container.appendChild(emptyState);
            }
        } else {
            const emptyState = container.querySelector('.empty-state');
            if (emptyState) emptyState.remove();
        }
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
            case 'this-month':
                label = 'This Month';
                icon = 'ph-calendar';
                break;
            case 'last-month':
                label = 'Last Month';
                icon = 'ph-calendar-arrow-left';
                break;
            case 'this-quarter':
                label = 'This Quarter';
                icon = 'ph-calendar-check';
                break;
            case 'this-year':
                label = 'This Year';
                icon = 'ph-calendar-star';
                break;
            case 'custom':
                const from = new Date(customFrom).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                const to = new Date(customTo).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                label = `${from} - ${to}`;
                icon = 'ph-calendar-plus';
                break;
            case 'all':
                label = 'All Time';
                icon = 'ph-calendar-blank';
                break;
        }
        
        btn.innerHTML = `<i class="ph ${icon}"></i> ${label}`;
    }
    
    // Add click handler to date filter button
    dateFilterBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        createDatePicker();
    });
    
    // Close picker when clicking outside
    document.addEventListener('click', (e) => {
        const picker = document.querySelector('#date-range-picker');
        if (picker && !picker.contains(e.target) && e.target !== dateFilterBtn) {
            picker.remove();
        }
    });
    
    // Add CSS styles for date picker
    if (!document.querySelector('#date-picker-styles')) {
        const style = document.createElement('style');
        style.id = 'date-picker-styles';
        style.textContent = `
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
});
