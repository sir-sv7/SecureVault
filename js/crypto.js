// Encryption module using Web Crypto API
class PasswordCrypto {
    constructor() {
        this.algorithm = 'AES-GCM';
        this.keyLength = 256;
        this.ivLength = 12;
        this.saltLength = 16;
        this.iterations = 100000;
    }

    // Convert password to encryption key
    async deriveKey(password, salt) {
        const encoder = new TextEncoder();
        const keyMaterial = await crypto.subtle.importKey(
            'raw',
            encoder.encode(password),
            { name: 'PBKDF2' },
            false,
            ['deriveBits', 'deriveKey']
        );

        return crypto.subtle.deriveKey(
            {
                name: 'PBKDF2',
                salt: salt,
                iterations: this.iterations,
                hash: 'SHA-256'
            },
            keyMaterial,
            { name: this.algorithm, length: this.keyLength },
            false,
            ['encrypt', 'decrypt']
        );
    }

    // Encrypt data
    async encrypt(data, password) {
        try {
            const encoder = new TextEncoder();
            const dataBuffer = encoder.encode(JSON.stringify(data));
            
            // Generate random salt and IV
            const salt = crypto.getRandomValues(new Uint8Array(this.saltLength));
            const iv = crypto.getRandomValues(new Uint8Array(this.ivLength));
            
            // Derive key
            const key = await this.deriveKey(password, salt);
            
            // Encryption
            const encryptedData = await crypto.subtle.encrypt(
                {
                    name: this.algorithm,
                    iv: iv
                },
                key,
                dataBuffer
            );
            
            // Combine salt and IV with encrypted data
            const result = new Uint8Array(salt.length + iv.length + encryptedData.byteLength);
            result.set(salt, 0);
            result.set(iv, salt.length);
            result.set(new Uint8Array(encryptedData), salt.length + iv.length);
            
            // Convert to base64 for storage
            return btoa(String.fromCharCode.apply(null, result));
        } catch (error) {
            console.error('Encryption error:', error);
        throw new Error('Failed to encrypt data');
        }
    }

    // Decrypt data
    async decrypt(encryptedData, password) {
        try {
            // Convert from base64
            const dataBuffer = new Uint8Array(
                atob(encryptedData).split('').map(char => char.charCodeAt(0))
            );
            
            // Extract salt and IV
            const salt = dataBuffer.slice(0, this.saltLength);
            const iv = dataBuffer.slice(this.saltLength, this.saltLength + this.ivLength);
            const encrypted = dataBuffer.slice(this.saltLength + this.ivLength);
            
            // Derive key
            const key = await this.deriveKey(password, salt);
            
            // Decryption
            const decryptedBuffer = await crypto.subtle.decrypt(
                {
                    name: this.algorithm,
                    iv: iv
                },
                key,
                encrypted
            );
            
            // Convert to text
            const decoder = new TextDecoder();
            const decryptedText = decoder.decode(decryptedBuffer);
            
            return JSON.parse(decryptedText);
        } catch (error) {
            console.error('Decryption error:', error);
        throw new Error('Failed to decrypt - check password correctness');
        }
    }

    // Generate strong password with guaranteed character mix
    generatePassword(length = 20, includeSymbols = true) {
        const lowercase = 'abcdefghijklmnopqrstuvwxyz';
        const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const numbers = '0123456789';
        const symbols = '!@#$';
        
        // Ensure minimum length for strong passwords
        if (length < 12) length = 12;
        
        let password = '';
        const charSets = [lowercase, uppercase, numbers];
        if (includeSymbols) {
            charSets.push(symbols);
        }
        
        // Calculate minimum characters per category
        const minPerCategory = Math.max(2, Math.floor(length / charSets.length));
        const remaining = length - (minPerCategory * charSets.length);
        
        // Generate guaranteed characters from each category
        for (let i = 0; i < charSets.length; i++) {
            const charset = charSets[i];
            for (let j = 0; j < minPerCategory; j++) {
                const randomIndex = crypto.getRandomValues(new Uint8Array(1))[0] % charset.length;
                password += charset[randomIndex];
            }
        }
        
        // Fill remaining positions with random characters from all sets
        const allChars = charSets.join('');
        for (let i = 0; i < remaining; i++) {
            const randomIndex = crypto.getRandomValues(new Uint8Array(1))[0] % allChars.length;
            password += allChars[randomIndex];
        }
        
        // Shuffle the password to avoid predictable patterns
        const passwordArray = password.split('');
        for (let i = passwordArray.length - 1; i > 0; i--) {
            const j = crypto.getRandomValues(new Uint8Array(1))[0] % (i + 1);
            [passwordArray[i], passwordArray[j]] = [passwordArray[j], passwordArray[i]];
        }
        
        return passwordArray.join('');
    }

    // Evaluate password strength with enhanced criteria
    assessPasswordStrength(password) {
        let score = 0;
        let feedback = [];
        
        // Length scoring (more emphasis on longer passwords)
        if (password.length >= 20) score += 3;
        else if (password.length >= 16) score += 2;
        else if (password.length >= 12) score += 1;
        else if (password.length >= 8) score += 0.5;
        else feedback.push('Use at least 12 characters for strong security');
        
        // Character variety checks
        const hasLower = /[a-z]/.test(password);
        const hasUpper = /[A-Z]/.test(password);
        const hasNumbers = /[0-9]/.test(password);
        const hasSymbols = /[!@#$]/.test(password);
        
        // Count character types and give bonus for multiple occurrences
        if (hasLower) {
            score += 1;
            const lowerCount = (password.match(/[a-z]/g) || []).length;
            if (lowerCount >= 3) score += 0.5;
        } else {
            feedback.push('Add lowercase letters');
        }
        
        if (hasUpper) {
            score += 1;
            const upperCount = (password.match(/[A-Z]/g) || []).length;
            if (upperCount >= 3) score += 0.5;
        } else {
            feedback.push('Add uppercase letters');
        }
        
        if (hasNumbers) {
            score += 1;
            const numberCount = (password.match(/[0-9]/g) || []).length;
            if (numberCount >= 3) score += 0.5;
        } else {
            feedback.push('Add numbers');
        }
        
        if (hasSymbols) {
            score += 1;
            const symbolCount = (password.match(/[!@#$]/g) || []).length;
            if (symbolCount >= 2) score += 0.5;
        } else {
            feedback.push('Add special symbols (!@#$)');
        }
        
        // Bonus for having all character types
        if (hasLower && hasUpper && hasNumbers && hasSymbols) {
            score += 1;
        }
        
        // Check for patterns and repetition (penalty)
        if (/(..).*\1/.test(password)) score -= 0.5; // Repeated patterns
        if (/012|123|234|345|456|567|678|789|890|abc|bcd|cde/.test(password.toLowerCase())) {
            score -= 0.5; // Sequential characters
        }
        
        // Evaluate final score
        let strength = 'Very Weak';
        let color = '#ef4444';
        
        if (score >= 7) {
            strength = 'Excellent';
            color = '#06b6d4';
        } else if (score >= 6) {
            strength = 'Very Strong';
            color = '#0891b2';
        } else if (score >= 5) {
            strength = 'Strong';
            color = '#3b82f6';
        } else if (score >= 4) {
            strength = 'Good';
            color = '#60a5fa';
        } else if (score >= 3) {
            strength = 'Medium';
            color = '#f59e0b';
        } else if (score >= 2) {
            strength = 'Weak';
            color = '#ef4444';
        }
        
        return {
            score: Math.max(0, score),
            strength,
            color,
            feedback
        };
    }

    // Encrypt file for export
    async encryptForExport(data, password) {
        const exportData = {
            version: '1.0',
            timestamp: new Date().toISOString(),
            data: data
        };
        
        return await this.encrypt(exportData, password);
    }

    // Decrypt imported file
    async decryptImported(encryptedData, password) {
        const decrypted = await this.decrypt(encryptedData, password);
        
        // Verify file format
        if (!decrypted.version || !decrypted.data) {
            throw new Error('Invalid file format');
        }
        
        return decrypted.data;
    }
}

// Create global instance for use
const passwordCrypto = new PasswordCrypto();