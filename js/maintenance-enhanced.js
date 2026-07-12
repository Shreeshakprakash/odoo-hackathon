// Enhanced Maintenance Page Functionality
// Add this script to maintenance.html before the closing </body> tag: <script src="js/maintenance-enhanced.js"></script>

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
        }
        
        // Ctrl/Cmd + E - Export
        if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
            e.preventDefault();
            const exportBtn = document.getElementById('exportBtn');
            if (exportBtn) exportBtn.click();
        }
        
        // 1 - Switch to Upcoming tab
        if (e.key === '1' && !e.ctrlKey && !e.metaKey) {
            const upcomingTab = document.querySelector('.tab-btn[data-tab="upcoming"]');
            if (upcomingTab) upcomingTab.click();
        }
        
        // 2 - Switch to In Progress tab
        if (e.key === '2' && !e.ctrlKey && !e.metaKey) {
            const inProgressTab = document.querySelector('.tab-btn[data-tab="in-progress"]');
            if (inProgressTab) inProgressTab.click();
        }
        
        // 3 - Switch to Completed tab
        if (e.key === '3' && !e.ctrlKey && !e.metaKey) {
            const completedTab = document.querySelector('.tab-btn[data-tab="completed"]');
            if (completedTab) completedTab.click();
        }
        
        // Enter - Submit forms when focused
        if (e.key === 'Enter') {
            const activeElement = document.activeElement;
            if (activeElement.tagName === 'INPUT' || activeElement.tagName === 'SELECT') {
                const form = activeElement.closest('form');
                if (form) {
                    e.preventDefault();
                    const submitBtn = form.querySelector('button[type="submit"]');
                    if (submitBtn) submitBtn.click();
                }
            }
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
            
            // Show empty state if no results
            const container = document.getElementById('maintenanceList');
            if (visibleCount === 0 && searchTerm) {
                if (!document.querySelector('.empty-state')) {
                    const emptyState = document.createElement('div');
                    emptyState.className = 'empty-state';
                    emptyState.innerHTML = `
                        <i class="ph ph-magnifying-glass"></i>
                        <h3>No results found</h3>
                        <p>Try adjusting your search terms</p>
                    `;
                    container.appendChild(emptyState);
                }
            } else {
                const emptyState = container.querySelector('.empty-state');
                if (emptyState) emptyState.remove();
            }
        });
        
        // Clear search on Escape when focused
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
        
        // Update empty state
        const container = document.getElementById('maintenanceList');
        if (visibleCount === 0) {
            if (!document.querySelector('.empty-state')) {
                const emptyState = document.createElement('div');
                emptyState.className = 'empty-state';
                emptyState.innerHTML = `
                    <i class="ph ph-funnel"></i>
                    <h3>No matching records</h3>
                    <p>Try adjusting your filters</p>
                `;
                container.appendChild(emptyState);
            }
        } else {
            const emptyState = container.querySelector('.empty-state');
            if (emptyState) emptyState.remove();
        }
    }
    
    if (vehicleFilter) vehicleFilter.addEventListener('change', applyFilters);
    if (priorityFilter) priorityFilter.addEventListener('change', applyFilters);
    
    // ============================================
    // EXPORT FUNCTIONALITY
    // ============================================
    
    const exportBtn = document.getElementById('exportBtn');
    if (exportBtn) {
        exportBtn.addEventListener('click', () => {
            showToast('Preparing export...', 'info');
            
            setTimeout(() => {
                // Simulate export process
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
                
                // Create CSV content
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
        // Remove existing toast
        const existingToast = document.querySelector('.toast');
        if (existingToast) existingToast.remove();
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <i class="ph ${type === 'success' ? 'ph-check-circle' : type === 'error' ? 'ph-x-circle' : 'ph-info'}" style="font-size: 1.25rem;"></i>
            <span>${message}</span>
        `;
        document.body.appendChild(toast);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            toast.style.animation = 'toastOut 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
    
    // Add toast animation styles if not present
    if (!document.querySelector('#toast-styles')) {
        const style = document.createElement('style');
        style.id = 'toast-styles';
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
        `;
        document.head.appendChild(style);
    }
    
    // ============================================
    // REAL-TIME METRIC UPDATES
    // ============================================
    
    function updateMetrics() {
        const metrics = document.querySelectorAll('.metric-value');
        metrics.forEach(metric => {
            const currentValue = parseInt(metric.textContent.replace(/[^0-9]/g, ''));
            if (!isNaN(currentValue)) {
                const variation = Math.floor(Math.random() * 3) - 1;
                const newValue = Math.max(0, currentValue + variation);
                
                if (currentValue !== newValue) {
                    metric.textContent = metric.textContent.replace(/\d+/, newValue);
                    metric.style.animation = 'pulse 0.5s ease';
                    setTimeout(() => metric.style.animation = '', 500);
                }
            }
        });
    }
    
    // Update metrics every 30 seconds
    setInterval(updateMetrics, 30000);
    
    // ============================================
    // ENHANCED FORM VALIDATION
    // ============================================
    
    const maintenanceForm = document.getElementById('maintenanceForm');
    if (maintenanceForm) {
        maintenanceForm.addEventListener('submit', (e) => {
            const requiredFields = maintenanceForm.querySelectorAll('[required]');
            let isValid = true;
            
            requiredFields.forEach(field => {
                if (!field.value.trim()) {
                    isValid = false;
                    field.style.borderColor = '#EF4444';
                    
                    // Add shake animation
                    field.style.animation = 'shake 0.5s ease';
                    setTimeout(() => field.style.animation = '', 500);
                } else {
                    field.style.borderColor = '';
                }
            });
            
            if (!isValid) {
                e.preventDefault();
                showToast('Please fill in all required fields', 'error');
            }
        });
        
        // Clear validation on input
        maintenanceForm.querySelectorAll('input, select, textarea').forEach(field => {
            field.addEventListener('input', () => {
                field.style.borderColor = '';
            });
        });
    }
    
    // Add shake animation
    if (!document.querySelector('#shake-styles')) {
        const style = document.createElement('style');
        style.id = 'shake-styles';
        style.textContent = `
            @keyframes shake {
                0%, 100% { transform: translateX(0); }
                25% { transform: translateX(-5px); }
                75% { transform: translateX(5px); }
            }
        `;
        document.head.appendChild(style);
    }
    
    // ============================================
    // QUICK ACTIONS ON MAINTENANCE ITEMS
    // ============================================
    
    document.querySelectorAll('.maintenance-item').forEach(item => {
        item.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            // Could add context menu here
            showToast('Right-click menu coming soon', 'info');
        });
    });
    
    // ============================================
    // KEYBOARD NAVIGATION HELP
    // ============================================
    
    // Show keyboard shortcuts on '?' key
    document.addEventListener('keydown', (e) => {
        if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
            e.preventDefault();
            showKeyboardShortcuts();
        }
    });
    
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
    // AUTO-SAVE DRAFT FUNCTIONALITY
    // ============================================
    
    const formInputs = document.querySelectorAll('#maintenanceForm input, #maintenanceForm select, #maintenanceForm textarea');
    formInputs.forEach(input => {
        // Load saved value
        const savedValue = localStorage.getItem(`maintenance_draft_${input.id}`);
        if (savedValue && !input.value) {
            input.value = savedValue;
        }
        
        // Save on change
        input.addEventListener('input', () => {
            localStorage.setItem(`maintenance_draft_${input.id}`, input.value);
        });
    });
    
    // Clear draft on successful submit
    if (maintenanceForm) {
        maintenanceForm.addEventListener('submit', () => {
            formInputs.forEach(input => {
                localStorage.removeItem(`maintenance_draft_${input.id}`);
            });
        });
    }
    
    // ============================================
    // INITIALIZATION COMPLETE
    // ============================================
    
    console.log('Maintenance Enhanced Features Loaded');
    console.log('Press ? for keyboard shortcuts');
});
