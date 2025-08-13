// Main Password Manager Application
class PasswordManager {
    constructor() {
        this.isUnlocked = false;
        this.masterPassword = '';
        this.passwords = [];
        this.storageKey = 'encrypted_passwords';
        this.isFirstTime = false;
        this.ui = uiManager;
        this.init();
    }

    // Initialize application
    init() {
        this.bindEvents();
        this.checkStoredData();
    }

    // Bind events
    bindEvents() {
        // Setup form
        document.getElementById('setup-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.setupMasterPassword();
        });

        // Unlock form
        document.getElementById('unlock-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.unlockApp();
        });

        // Password form
        document.getElementById('password-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addPassword();
        });

        // Action buttons
        document.getElementById('lock-btn').addEventListener('click', () => this.lockApp());
        document.getElementById('export-btn').addEventListener('click', () => this.exportData());
        document.getElementById('import-btn').addEventListener('click', () => this.importData());
        document.getElementById('import-file').addEventListener('change', (e) => this.handleFileImport(e));

        // Monitor password strength
        document.getElementById('password').addEventListener('input', (e) => {
            this.checkPasswordStrength(e.target.value);
        });

        // Setup password validation
        document.getElementById('setup-password').addEventListener('input', (e) => {
            this.validateSetupPassword();
            this.ui.updatePasswordRequirements(e.target.value);
        });
        
        document.getElementById('confirm-password').addEventListener('input', (e) => {
            this.validateSetupPassword();
        });
        
        // Initialize UI event listeners
        this.ui.initializeEventListeners();
    }

    // Check for stored data
    checkStoredData() {
        const storedData = localStorage.getItem(this.storageKey);
        if (storedData) {
            this.ui.showUnlockSection();
        } else {
            this.isFirstTime = true;
            this.ui.showSetupSection();
        }
    }

    // Setup master password
    async setupMasterPassword() {
        const masterPassword = document.getElementById('setup-password').value;
        const confirmPassword = document.getElementById('confirm-password').value;
        
        if (!masterPassword || !confirmPassword) {
            this.ui.showMessage('Please fill in all fields', 'error');
            return;
        }
        
        if (masterPassword !== confirmPassword) {
            this.ui.showMessage('Passwords do not match', 'error');
            return;
        }
        
        const strength = passwordCrypto.assessPasswordStrength(masterPassword);
        if (strength.score < 3) {
            this.ui.showMessage('Please choose a stronger master password', 'error');
            return;
        }
        
        try {
            this.ui.showLoading(true);
            this.masterPassword = masterPassword;
            this.passwords = [];
            this.isUnlocked = true;
            await this.saveData();
            this.ui.showMainSection();
            this.ui.showMessage('Secure vault created successfully!', 'success');
            document.getElementById('setup-form').reset();
        } catch (error) {
            this.ui.showMessage('Error creating vault', 'error');
            console.error('Setup error:', error);
        } finally {
            this.ui.showLoading(false);
        }
    }

    // Unlock application
    async unlockApp() {
        const masterPassword = document.getElementById('master-password').value;
        
        if (!masterPassword) {
            this.ui.showMessage('Please enter your master password', 'error');
            return;
        }

        try {
            this.ui.showLoading(true);
            const storedData = localStorage.getItem(this.storageKey);
            
            if (storedData) {
                this.passwords = await passwordCrypto.decrypt(storedData, masterPassword);
                this.masterPassword = masterPassword;
                this.isUnlocked = true;
                this.ui.showMainSection();
                this.displayPasswords();
                this.ui.showMessage('Vault unlocked successfully!', 'success');
                document.getElementById('master-password').value = '';
            } else {
                this.ui.showMessage('No vault found', 'error');
            }
        } catch (error) {
            this.ui.showMessage('Incorrect master password', 'error');
        } finally {
            this.ui.showLoading(false);
        }
    }

    // Lock application
    lockApp() {
        this.isUnlocked = false;
        this.masterPassword = '';
        this.passwords = [];
        
        // Check if there's stored data to determine if we should show unlock or setup
        const storedData = localStorage.getItem(this.storageKey);
        if (storedData) {
            this.ui.showUnlockSection();
        } else {
            this.ui.showSetupSection();
        }
        
        this.ui.showMessage('Vault locked successfully', 'info');
    }

    // Add new password
    async addPassword() {
        if (!this.isUnlocked) {
            this.ui.showMessage('Please unlock the app first', 'error');
            return;
        }

        const entryName = document.getElementById('entry-name').value.trim();
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const description = document.getElementById('description').value.trim();

        if (!entryName || !username || !password) {
            this.ui.showMessage('Please fill in all required fields', 'error');
            return;
        }

        // Check for duplicate names
        if (this.passwords.some(p => p.name.toLowerCase() === entryName.toLowerCase())) {
            this.ui.showMessage('An entry with this name already exists', 'error');
            return;
        }

        const newPassword = {
            id: Date.now().toString(),
            name: entryName,
            username: username,
            password: password,
            description: description,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        this.passwords.push(newPassword);
        await this.saveData();
        this.displayPasswords();
        uiManager.clearForm('password-form');
        this.ui.showMessage('Password saved successfully!', 'success');
    }

    // Save data
    async saveData() {
        if (!this.isUnlocked || !this.masterPassword) {
            return;
        }

        try {
            const encryptedData = await passwordCrypto.encrypt(this.passwords, this.masterPassword);
            localStorage.setItem(this.storageKey, encryptedData);
        } catch (error) {
            this.ui.showMessage('Error saving data', 'error');
            console.error('Save error:', error);
        }
    }

    // Display passwords
    displayPasswords() {
        const container = document.getElementById('passwords-list');
        
        if (this.passwords.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <h3>No passwords saved yet</h3>
                    <p>Start by adding a new password from the Add tab</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.passwords.map(password => `
            <div class="password-item" data-id="${password.id}">
                <div class="password-header">
                    <div class="password-name">${escapeHtml(password.name)}</div>
                    <div class="password-actions">
                        <button class="action-btn copy-username-btn" onclick="passwordManager.copyToClipboard('${password.id}', 'username')" title="Copy Username">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                                <circle cx="12" cy="7" r="4"></circle>
                            </svg>
                        </button>
                        <button class="action-btn copy-password-btn" onclick="passwordManager.copyToClipboard('${password.id}', 'password')" title="Copy Password">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                            </svg>
                        </button>
                        <button class="action-btn show-btn" onclick="passwordManager.togglePasswordVisibility('${password.id}')" title="Show/Hide Password">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                                <circle cx="12" cy="12" r="3"></circle>
                            </svg>
                        </button>
                        <button class="action-btn delete-btn" onclick="passwordManager.deletePassword('${password.id}')" title="Delete Entry">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="3,6 5,6 21,6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                            </svg>
                        </button>
                    </div>
                </div>
                <div class="password-details">
                    <div class="password-field">
                        <label>Username:</label>
                        <div class="value">${escapeHtml(password.username)}</div>
                    </div>
                    <div class="password-field">
                        <label>Password:</label>
                        <div class="value hidden-password" id="password-${password.id}">••••••••••••</div>
                    </div>
                    ${password.description ? `
                        <div class="password-field" style="grid-column: 1 / -1;">
                            <label>Description:</label>
                            <div class="value">${escapeHtml(password.description)}</div>
                        </div>
                    ` : ''}
                    <div class="password-field">
                        <label>Created:</label>
                        <div class="value">${new Date(password.createdAt).toLocaleDateString('en-US')}</div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // Copy to clipboard
    async copyToClipboard(passwordId, field) {
        const password = this.passwords.find(p => p.id === passwordId);
        if (!password) return;

        const value = password[field];
        
        try {
            await navigator.clipboard.writeText(value);
            this.ui.showMessage(`${field === 'username' ? 'Username' : 'Password'} copied to clipboard`, 'success');
        } catch (error) {
            // fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = value;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.ui.showMessage(`${field === 'username' ? 'Username' : 'Password'} copied to clipboard`, 'success');
        }
    }

    // Toggle password visibility
    togglePasswordVisibility(passwordId) {
        const password = this.passwords.find(p => p.id === passwordId);
        if (!password) return;

        const element = document.getElementById(`password-${passwordId}`);
        const button = element.parentElement.parentElement.querySelector('.show-btn');
        
        if (element.classList.contains('hidden-password')) {
            element.textContent = password.password;
            element.classList.remove('hidden-password');
            button.title = 'Hide Password';
            // Update icon to hide icon
            button.querySelector('svg').innerHTML = `
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                <line x1="1" y1="1" x2="23" y2="23"></line>
            `;
        } else {
            element.textContent = '••••••••••••';
            element.classList.add('hidden-password');
            button.title = 'Show Password';
            // Update icon to show icon
            button.querySelector('svg').innerHTML = `
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
            `;
        }
    }

    // Delete password
    async deletePassword(passwordId) {
        if (!confirm('Are you sure you want to delete this password entry?')) {
            return;
        }

        this.passwords = this.passwords.filter(p => p.id !== passwordId);
        await this.saveData();
        this.displayPasswords();
        this.ui.showMessage('Password entry deleted', 'info');
    }

    // Export data
    async exportData() {
        if (!this.isUnlocked) {
            this.ui.showMessage('Please unlock the app first', 'error');
            return;
        }

        const exportPassword = prompt('Enter a password for the exported file:');
        if (!exportPassword) return;

        try {
            const encryptedData = await passwordCrypto.encryptForExport(this.passwords, exportPassword);
            const blob = new Blob([encryptedData], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = `passwords_backup_${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            this.ui.showMessage('Data exported successfully', 'success');
        } catch (error) {
            this.ui.showMessage('Error exporting data', 'error');
        }
    }

    // Import data
    importData() {
        document.getElementById('import-file').click();
    }

    // Handle file import
    async handleFileImport(event) {
        const file = event.target.files[0];
        if (!file) return;

        const importPassword = prompt('Enter the password for the imported file:');
        if (!importPassword) return;

        try {
            const fileContent = await this.readFile(file);
            const importedPasswords = await passwordCrypto.decryptImported(fileContent, importPassword);
            
            if (!Array.isArray(importedPasswords)) {
                throw new Error('Invalid file format');
            }

            // Merge imported data
            const existingNames = this.passwords.map(p => p.name.toLowerCase());
            const newPasswords = importedPasswords.filter(p => 
                !existingNames.includes(p.name.toLowerCase())
            );
            
            this.passwords.push(...newPasswords);
            await this.saveData();
            this.displayPasswords();
            
            this.ui.showMessage(`Imported ${newPasswords.length} out of ${importedPasswords.length} entries`, 'success');
        } catch (error) {
            this.ui.showMessage('Error importing data - check password and file format', 'error');
        }
        
        // Clear selected file
        event.target.value = '';
    }

    // Read file
    readFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = e => resolve(e.target.result);
            reader.onerror = reject;
            reader.readAsText(file);
        });
    }

    // Check password strength
    checkPasswordStrength(password) {
        if (!password) return;
        
        const strength = passwordCrypto.assessPasswordStrength(password);
        
        // Create or update strength indicator
        let strengthIndicator = document.getElementById('password-strength');
        if (!strengthIndicator) {
            strengthIndicator = document.createElement('div');
            strengthIndicator.id = 'password-strength';
            strengthIndicator.style.marginTop = '5px';
            strengthIndicator.style.fontSize = '12px';
            document.getElementById('password').parentElement.appendChild(strengthIndicator);
        }
        
        strengthIndicator.innerHTML = `
            <div style="color: ${strength.color}; font-weight: bold;">
                ${strength.strength}
            </div>
            ${strength.feedback.length > 0 ? `
                <div style="color: var(--text-secondary); margin-top: 2px;">
                    ${strength.feedback.join(' • ')}
                </div>
            ` : ''}
        `;
    }



    // Validate setup password
    validateSetupPassword() {
        const masterPassword = document.getElementById('setup-password').value;
        const confirmPassword = document.getElementById('confirm-password').value;
        const submitBtn = document.querySelector('#setup-form button[type="submit"]');
        
        if (masterPassword && confirmPassword) {
            if (masterPassword === confirmPassword) {
                const strength = passwordCrypto.assessPasswordStrength(masterPassword);
                if (strength.score >= 3) {
                    submitBtn.disabled = false;
                    this.ui.showMessage('Passwords match and are strong enough', 'success');
                } else {
                    submitBtn.disabled = true;
                    this.ui.showMessage('Password is too weak', 'error');
                }
            } else {
                submitBtn.disabled = true;
                this.ui.showMessage('Passwords do not match', 'error');
            }
        } else {
            submitBtn.disabled = true;
        }
    }


}

// Tab functions
function showTab(tabName) {
    // Hide all tab panels
    document.querySelectorAll('.tab-panel').forEach(panel => {
        panel.classList.remove('active');
    });
    
    // Remove active class from all nav tabs
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Show selected tab panel
    const selectedPanel = document.getElementById(`${tabName}-tab`);
    if (selectedPanel) {
        selectedPanel.classList.add('active');
    }
    
    // Activate selected nav tab
    if (event && event.target) {
        const clickedTab = event.target.closest('.nav-tab');
        if (clickedTab) {
            clickedTab.classList.add('active');
        }
    }
}

// Create app instance
const passwordManager = new PasswordManager();