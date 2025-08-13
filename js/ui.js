// UI Management for SecureVault Password Manager

class UIManager {
    constructor() {
        this.currentSection = null;
        this.messageTimeout = null;
    }

    // Show specific section
    showSection(sectionName) {
        // Hide all sections
        const sections = document.querySelectorAll('.content-section');
        sections.forEach(section => {
            section.classList.add('hidden');
        });
        
        // Show target section
        const targetSection = document.getElementById(`${sectionName}-section`);
        if (targetSection) {
            targetSection.classList.remove('hidden');
            this.currentSection = sectionName;
        }
    }

    // Show setup section
    showSetupSection() {
        this.showSection('setup');
        document.getElementById('setup-password').focus();
    }

    // Show unlock section
    showUnlockSection() {
        this.showSection('unlock');
        document.getElementById('master-password').focus();
    }

    // Show main section
    showMainSection() {
        this.showSection('main');
        this.showTab('add');
    }

    // Show tab content
    showTab(tabName) {
        // Hide all tab panels
        const tabPanels = document.querySelectorAll('.tab-panel');
        tabPanels.forEach(panel => {
            panel.classList.remove('active');
        });
        
        // Remove active class from all nav tabs
        const navTabs = document.querySelectorAll('.nav-tab');
        navTabs.forEach(tab => {
            tab.classList.remove('active');
        });
        
        // Show selected tab panel
        const selectedPanel = document.getElementById(`${tabName}-tab`);
        if (selectedPanel) {
            selectedPanel.classList.add('active');
        }
        
        // Add active class to corresponding nav tab
        const targetTab = Array.from(navTabs).find(tab => 
            tab.onclick && tab.onclick.toString().includes(tabName)
        );
        if (targetTab) {
            targetTab.classList.add('active');
        }
    }

    // Show message to user
    showMessage(text, type = 'info') {
        const messageContainer = document.getElementById('message-container') || this.createMessageContainer();
        
        // Clear existing timeout
        if (this.messageTimeout) {
            clearTimeout(this.messageTimeout);
        }
        
        // Create message element
        const messageElement = document.createElement('div');
        messageElement.className = `message message-${type}`;
        messageElement.innerHTML = `
            <span>${window.escapeHtml ? escapeHtml(text) : text}</span>
            <button class="message-close" onclick="this.parentElement.remove()">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
            </button>
        `;
        
        // Clear previous messages
        messageContainer.innerHTML = '';
        messageContainer.appendChild(messageElement);
        
        // Auto-hide after 5 seconds
        this.messageTimeout = setTimeout(() => {
            if (messageElement.parentElement) {
                messageElement.remove();
            }
        }, 5000);
    }

    // Create message container if it doesn't exist
    createMessageContainer() {
        let container = document.getElementById('message-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'message-container';
            container.className = 'message-container';
            document.body.appendChild(container);
        }
        return container;
    }

    // Show loading state
    showLoading(show, buttonId = null) {
        if (buttonId) {
            const button = document.getElementById(buttonId);
            if (button) {
                showLoadingState(button, show);
            }
        } else {
            // Show global loading
            const loadingOverlay = document.getElementById('loading-overlay') || this.createLoadingOverlay();
            if (show) {
                loadingOverlay.classList.remove('hidden');
            } else {
                loadingOverlay.classList.add('hidden');
            }
        }
    }

    // Create loading overlay
    createLoadingOverlay() {
        const overlay = document.createElement('div');
        overlay.id = 'loading-overlay';
        overlay.className = 'loading-overlay hidden';
        overlay.innerHTML = `
            <div class="loading-spinner">
                <svg width="40" height="40" viewBox="0 0 40 40">
                    <circle cx="20" cy="20" r="18" fill="none" stroke="#3b82f6" stroke-width="4" stroke-dasharray="28" stroke-dashoffset="28">
                        <animate attributeName="stroke-dashoffset" dur="1s" values="28;0;28" repeatCount="indefinite"/>
                    </circle>
                </svg>
                <p>Processing...</p>
            </div>
        `;
        document.body.appendChild(overlay);
        return overlay;
    }

    // Clear form inputs
    clearForm(formId) {
        const form = document.getElementById(formId);
        if (form) {
            const inputs = form.querySelectorAll('input, textarea');
            inputs.forEach(input => {
                if (input.type !== 'submit' && input.type !== 'button') {
                    input.value = '';
                }
            });
        }
    }

    // Clear all forms
    clearAllForms() {
        this.clearForm('password-form');
        this.clearForm('setup-form');
        this.clearForm('unlock-form');
    }

    // Update password requirements display
    updatePasswordRequirements(password) {
        const requirements = {
            'req-length': password.length >= 12,
            'req-uppercase': /[A-Z]/.test(password),
            'req-lowercase': /[a-z]/.test(password),
            'req-number': /\d/.test(password),
            'req-special': /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)
        };
        
        Object.keys(requirements).forEach(reqId => {
            const element = document.getElementById(reqId);
            if (element) {
                if (requirements[reqId]) {
                    element.classList.add('valid');
                } else {
                    element.classList.remove('valid');
                }
            }
        });
        
        return requirements;
    }

    // Check if all requirements are met
    areAllRequirementsMet(password) {
        const requirements = this.updatePasswordRequirements(password);
        return Object.values(requirements).every(req => req === true);
    }

    // Animate element
    animateElement(element, animationClass, duration = 1000) {
        element.classList.add(animationClass);
        setTimeout(() => {
            element.classList.remove(animationClass);
        }, duration);
    }

    // Smooth scroll to element
    scrollToElement(elementId) {
        const element = document.getElementById(elementId);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }

    // Get current section
    getCurrentSection() {
        return this.currentSection;
    }

    // Initialize UI event listeners
    initializeEventListeners() {
        // Add click outside to close dropdowns
        document.addEventListener('click', (e) => {
            const dropdowns = document.querySelectorAll('.dropdown.open');
            dropdowns.forEach(dropdown => {
                if (!dropdown.contains(e.target)) {
                    dropdown.classList.remove('open');
                }
            });
        });

        // Add keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + K to focus search
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                const searchInput = document.querySelector('input[type="search"]');
                if (searchInput) {
                    searchInput.focus();
                }
            }
            
            // Escape to close modals/messages
            if (e.key === 'Escape') {
                const messages = document.querySelectorAll('.message');
                messages.forEach(message => message.remove());
            }
        });
    }
}

// Create global UI manager instance
const uiManager = new UIManager();