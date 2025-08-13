# SecureVault - Local Password Manager

A secure, fully local password manager that stores all your passwords encrypted on your device. No servers, no cloud storage, complete privacy.

## ✨ Features

### 🔐 Security Features
- **🔒 Strong Encryption**: AES-GCM 256-bit encryption with PBKDF2 key derivation
- **💾 Local Storage**: All data stays on your device, never sent to any server
- **🔐 Master Password**: Single master password protects all your data with strength validation
- **✅ Password Requirements**: Real-time validation with visual checkmarks
- **👁️ Show/Hide**: Toggle password visibility with secure icons

### 🎨 User Interface
- **🎨 Beautiful UI**: Modern, responsive design with blue/gray color scheme
- **📱 Progressive Web App**: Install as an app on any device
- **📋 Quick Copy**: One-click copy for usernames and passwords
- **💬 Smart Messages**: Non-intrusive notification system
- **🚫 No Scrollbars**: Clean, centered design without scroll bars
- **⚡ Fast Loading**: Optimized performance with modular code structure

### 🛠️ Advanced Features
- **🎲 Password Generator**: Generate strong, secure passwords
- **📊 Password Strength**: Real-time password strength assessment
- **📤 Export/Import**: Backup and restore your encrypted data
- **🔄 Modular Code**: Clean, separated code structure for easy maintenance

## 🚀 Quick Start

1. **First Time Setup**:
   - Open `index.html` in your web browser
   - Create a strong master password (the app will guide you)
   - Your secure vault is ready!

2. **Adding Passwords**:
   - Click the "Add" tab
   - Fill in the entry name, username, and password
   - Optionally add a description
   - Click "Save Password"

3. **Viewing Passwords**:
   - Click the "View" tab
   - Use "Show" to reveal passwords
   - Use "Copy" buttons for quick access
   - Use "Delete" to remove entries

## 🛡️ Security Features

- **AES-GCM 256-bit Encryption**: Military-grade encryption for your data
- **PBKDF2 Key Derivation**: 100,000 iterations for strong key generation
- **Random Salt & IV**: Each encryption uses unique random values
- **No Network Requests**: Everything happens locally in your browser
- **Master Password Protection**: Only you can access your data

## 💻 Technologies Used

- **HTML5**: Modern semantic markup
- **CSS3**: Beautiful styling with CSS Grid and Flexbox
- **JavaScript ES6+**: Modern JavaScript features
- **Web Crypto API**: Browser-native encryption
- **LocalStorage**: Secure local data persistence
- **Progressive Web App**: Installable web application

## 📋 System Requirements

- Modern web browser (Chrome 60+, Firefox 55+, Safari 11+, Edge 79+)
- JavaScript enabled
- LocalStorage support
- Web Crypto API support

## ⚠️ Important Security Notes

1. **Remember Your Master Password**: There's no way to recover it if forgotten
2. **Regular Backups**: Use the export feature to backup your data
3. **Secure Environment**: Only use on trusted devices
4. **Browser Security**: Keep your browser updated
5. **Physical Security**: Lock your device when not in use

## 🔧 Installation

### Option 1: Direct Use
1. Download all files to a folder
2. Open `index.html` in your web browser
3. Start using immediately

### Option 2: PWA Installation
1. Open the app in a supported browser
2. Look for "Install" or "Add to Home Screen" option
3. Follow browser prompts to install

## 📁 File Structure

```
SecureVault/
├── index.html          # Main application interface
├── css/
│   └── style.css       # Styling and responsive design
├── js/
│   ├── crypto.js       # Encryption/decryption functions
│   ├── app.js          # Main application logic
│   ├── ui.js           # User interface management
│   └── utils.js        # Utility functions and helpers
├── manifest.json       # PWA configuration
└── README.md           # Documentation
```

### File Descriptions

- **index.html**: The main HTML structure with all UI components
- **css/style.css**: Complete styling with modern blue theme and responsive design
- **js/crypto.js**: Secure encryption/decryption using Web Crypto API with enhanced password generation
- **js/app.js**: Core password management logic and data handling
- **js/ui.js**: User interface management, messages, and visual feedback
- **js/utils.js**: Helper functions for common operations
- **assets/**: Directory for static assets and resources
- **manifest.json**: Progressive Web App configuration

## 🎨 Design Features

- **Inter Font**: Clean, modern typography
- **Modern Blue Theme**: Professional blue color scheme with consistent gradients and hover effects
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Smooth Animations**: Subtle transitions and hover effects
- **Accessibility**: Proper focus states and keyboard navigation
- **Dark/Light Adaptation**: Respects system preferences

## 🔄 Backup & Restore

### Creating Backups
1. Click "Export" in the main interface
2. Choose a strong password for the backup file
3. Save the downloaded file securely

### Restoring from Backup
1. Click "Import" in the main interface
2. Select your backup file
3. Enter the backup password
4. Data will be merged with existing entries

## 🐛 Troubleshooting

**Can't unlock vault**: Ensure you're entering the correct master password
**Import fails**: Check that you're using the correct backup password
**App won't load**: Ensure JavaScript is enabled and you're using a modern browser
**Data disappeared**: Check if you're using the same browser and haven't cleared storage

## 🔒 Privacy Policy

This application:
- Does NOT collect any personal data
- Does NOT send data to any servers
- Does NOT track user behavior
- Stores data ONLY on your local device
- Uses encryption to protect your data

## 📄 License

MIT License - Feel free to use, modify, and distribute.

## 🤝 Support

This is a local application with no backend services. For technical issues:
1. Check the browser console for error messages
2. Ensure you're using a supported browser
3. Try clearing browser cache and reloading
4. Make sure JavaScript is enabled

---

**Remember**: Your security is in your hands. Use strong passwords, keep backups, and stay safe! 🔐