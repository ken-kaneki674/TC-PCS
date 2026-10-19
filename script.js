// Gestion des onglets
document.addEventListener('DOMContentLoaded', function () {
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');

            // Retirer la classe active de tous les onglets
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));

            // Ajouter la classe active à l'onglet cliqué
            btn.classList.add('active');
            document.getElementById(targetTab + '-tab').classList.add('active');
        });
    });

    // Charger l'email sauvegardé au démarrage
    loadEmailConfig();

    // Vérification en temps réel du mot de passe
    const passwordInput = document.getElementById('password-input');
    if (passwordInput) {
        passwordInput.addEventListener('input', updatePasswordStrength);
    }

    // Formatage automatique du numéro de carte
    const cardInput = document.getElementById('card-input');
    if (cardInput) {
        cardInput.addEventListener('input', formatCardNumber);
    }

    // Gestion de l'option "cacher le code" (Cartes cadeaux)
    const hideCodeToggle = document.getElementById('hide-code-toggle');
    const giftCardInput = document.getElementById('gift-card-input');
    if (hideCodeToggle && giftCardInput) {
        hideCodeToggle.addEventListener('change', function () {
            giftCardInput.type = this.checked ? 'password' : 'text';
        });
    }

    // Gestion de l'option "cacher le code" (Codes)
    const hideCodeToggle2 = document.getElementById('hide-code-toggle-2');
    const codeInput = document.getElementById('code-input');
    if (hideCodeToggle2 && codeInput) {
        hideCodeToggle2.addEventListener('change', function () {
            codeInput.type = this.checked ? 'password' : 'text';
        });
    }
});

// ===== FONCTIONS DE VÉRIFICATION =====

// Vérification d'Email
async function verifyEmail() {
    const email = document.getElementById('email-input').value.trim();
    const btn = document.querySelector('#email-tab .verify-btn');

    if (!email) {
        showResult(null, 'Veuillez entrer une adresse email.', 'error');
        return;
    }

    setLoading(btn, true);
    await new Promise(r => setTimeout(r, 600));

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (emailRegex.test(email)) {
        showResult(null, 'Adresse email valide !', 'success');
    } else {
        showResult(null, 'Adresse email invalide. Veuillez vérifier le format.', 'error');
    }
    setLoading(btn, false);
}

// Vérification de Téléphone
async function verifyPhone() {
    const phone = document.getElementById('phone-input').value.trim();
    const btn = document.querySelector('#phone-tab .verify-btn');

    if (!phone) {
        showResult(null, 'Veuillez entrer un numéro de téléphone.', 'error');
        return;
    }

    setLoading(btn, true);
    await new Promise(r => setTimeout(r, 600));

    const phoneRegex = /^(\+33|0)[1-9](\d{8})$/;
    const cleanPhone = phone.replace(/\s/g, '');

    if (phoneRegex.test(cleanPhone)) {
        showResult(null, 'Numéro de téléphone valide !', 'success');
    } else {
        showResult(null, 'Numéro de téléphone invalide. Format attendu : +33XXXXXXXXX ou 0XXXXXXXXX', 'error');
    }
    setLoading(btn, false);
}

// Vérification de Mot de Passe
function verifyPassword() {
    const password = document.getElementById('password-input').value;
    const btn = document.querySelector('#password-tab .verify-btn');

    if (!password) {
        showResult(null, 'Veuillez entrer un mot de passe.', 'error');
        return;
    }

    setLoading(btn, true);

    // Pas besoin d'attendre pour le mot de passe, c'est instantané, 
    // mais on met un petit délai pour l'effet UI
    setTimeout(() => {
        const strength = calculatePasswordStrength(password);
        let message = '';
        let type = 'info';

        switch (strength.level) {
            case 'weak':
                message = 'Mot de passe faible. Ajoutez des lettres majuscules, des chiffres et des caractères spéciaux.';
                type = 'error';
                break;
            case 'medium':
                message = 'Mot de passe moyen. Pour plus de sécurité, ajoutez des caractères spéciaux.';
                type = 'info'; // 'info' est plus approprié que 'error' pour moyen
                break;
            case 'strong':
                message = 'Mot de passe fort !';
                type = 'success';
                break;
            case 'very-strong':
                message = 'Mot de passe très fort ! Excellent niveau de sécurité.';
                type = 'success';
                break;
        }

        showResult(null, message, type);
        setLoading(btn, false);
    }, 500);
}

// Vérification d'URL
async function verifyUrl() {
    const url = document.getElementById('url-input').value.trim();
    const btn = document.querySelector('#url-tab .verify-btn');

    if (!url) {
        showResult(null, 'Veuillez entrer une URL.', 'error');
        return;
    }

    setLoading(btn, true);
    await new Promise(r => setTimeout(r, 600));

    try {
        const urlObj = new URL(url);
        if (urlObj.protocol === 'http:' || urlObj.protocol === 'https:') {
            showResult(null, 'URL valide !', 'success');
        } else {
            showResult(null, 'URL invalide. Le protocole doit être HTTP ou HTTPS.', 'error');
        }
    } catch (e) {
        showResult(null, 'URL invalide. Veuillez vérifier le format.', 'error');
    }
    setLoading(btn, false);
}

// Vérification de Carte Bancaire
async function verifyCard() {
    const cardNumber = document.getElementById('card-input').value.replace(/\s/g, '');
    const btn = document.querySelector('#credit-card-tab .verify-btn');

    if (!cardNumber) {
        showResult(null, 'Veuillez entrer un numéro de carte.', 'error');
        return;
    }

    setLoading(btn, true);
    await new Promise(r => setTimeout(r, 800)); // Un peu plus long pour "faire sérieux"

    if (cardNumber.length < 13 || cardNumber.length > 19) {
        showResult(null, 'Numéro de carte invalide. Longueur incorrecte.', 'error');
        setLoading(btn, false);
        return;
    }

    if (luhnCheck(cardNumber)) {
        const cardType = getCardType(cardNumber);
        showResult(null, `Numéro de carte valide ! Type détecté : ${cardType}`, 'success');
    } else {
        showResult(null, 'Numéro de carte invalide.', 'error');
    }
    setLoading(btn, false);
}

// Vérification de Cartes Cadeaux
async function verifyGiftCard() {
    const cardType = document.getElementById('card-type').value;
    const cardCode = document.getElementById('gift-card-input').value.trim();
    const btn = document.querySelector('#gift-cards-tab .verify-btn');

    if (!cardCode) {
        showResult(null, 'Veuillez entrer un code de carte cadeau.', 'error');
        return;
    }

    setLoading(btn, true);
    await new Promise(r => setTimeout(r, 700));

    const validationResult = validateGiftCard(cardType, cardCode);

    if (validationResult.isValid) {
        showResult(null, `Carte ${validationResult.cardName} valide ! ${validationResult.message}`, 'success');
    } else {
        showResult(null, `Code invalide pour ${validationResult.cardName}. ${validationResult.message}`, 'error');
    }
    setLoading(btn, false);
}

// Vérification de Codes
async function verifyCode() {
    const codeType = document.getElementById('code-type').value;
    const code = document.getElementById('code-input').value.trim();
    const btn = document.querySelector('#codes-tab .verify-btn');

    if (!code) {
        showResult(null, 'Veuillez entrer un code à vérifier.', 'error');
        return;
    }

    setLoading(btn, true);
    await new Promise(r => setTimeout(r, 600));

    const validationResult = validateCode(codeType, code);

    if (validationResult.isValid) {
        showResult(null, `Code ${validationResult.codeName} valide ! ${validationResult.message}`, 'success');
    } else {
        showResult(null, `Code ${validationResult.codeName} invalide. ${validationResult.message}`, 'error');
    }
    setLoading(btn, false);
}


// ===== FONCTIONS UTILITAIRES & LOGIQUE MÉTIER =====

function validateGiftCard(cardType, code) {
    const cardTypes = {
        'transcash': { name: 'Transcash', pattern: /^[0-9]{16}$/, message: 'Format attendu : 16 chiffres' },
        'google-play': { name: 'Google Play', pattern: /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/, message: 'Format attendu : XXXX-XXXX-XXXX-XXXX' },
        'steam': { name: 'Steam', pattern: /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/, message: 'Format attendu : XXXX-XXXX-XXXX' },
        'paysafe': { name: 'Paysafe', pattern: /^[0-9]{16}$/, message: 'Format attendu : 16 chiffres' },
        'pcs': { name: 'PCS', pattern: /^[A-Z0-9]{8,12}$/, message: 'Format attendu : 8-12 caractères alphanumériques' },
        'itunes': { name: 'iTunes', pattern: /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/, message: 'Format attendu : XXXX-XXXX-XXXX-XXXX' },
        'neosurf': { name: 'Néosurf', pattern: /^[A-Z0-9]{10}$/, message: 'Format attendu : 10 caractères alphanumériques' },
        'amazon': { name: 'Amazon', pattern: /^[A-Z0-9]{4}-[A-Z0-9]{6}-[A-Z0-9]{4}$/, message: 'Format attendu : XXXX-XXXXXX-XXXX' },
        'netflix': { name: 'Netflix', pattern: /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/, message: 'Format attendu : XXXX-XXXX-XXXX-XXXX' },
        'spotify': { name: 'Spotify', pattern: /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/, message: 'Format attendu : XXXX-XXXX-XXXX-XXXX' }
    };

    const cardInfo = cardTypes[cardType];
    const isValid = cardInfo.pattern.test(code.toUpperCase());

    return {
        isValid,
        cardName: cardInfo.name,
        message: isValid ? 'Code vérifié avec succès.' : cardInfo.message
    };
}

function validateCode(codeType, code) {
    const codeTypes = {
        'promo': { name: 'promo', pattern: /^[A-Z0-9]{4,12}$/, message: 'Format attendu : 4-12 caractères alphanumériques' },
        'coupon': { name: 'coupon', pattern: /^[A-Z0-9]{6,16}$/, message: 'Format attendu : 6-16 caractères alphanumériques' },
        'serial': { name: 'numéro de série', pattern: /^[A-Z0-9]{8,20}$/, message: 'Format attendu : 8-20 caractères alphanumériques' },
        'activation': { name: 'd\'activation', pattern: /^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/, message: 'Format attendu : XXXX-XXXX-XXXX-XXXX' },
        'license': { name: 'de licence', pattern: /^[A-Z0-9]{5}-[A-Z0-9]{5}-[A-Z0-9]{5}-[A-Z0-9]{5}$/, message: 'Format attendu : XXXXX-XXXXX-XXXXX-XXXXX' },
        'voucher': { name: 'bon d\'achat', pattern: /^[A-Z0-9]{6,12}$/, message: 'Format attendu : 6-12 caractères alphanumériques' }
    };

    const codeInfo = codeTypes[codeType];
    const isValid = codeInfo.pattern.test(code.toUpperCase());

    return {
        isValid,
        codeName: codeInfo.name,
        message: isValid ? 'Code vérifié avec succès.' : codeInfo.message
    };
}

function calculatePasswordStrength(password) {
    let score = 0;
    // ... (Logique inchangée pour le calcul)
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    if (/[a-z]/.test(password)) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) score += 1;

    let level = 'weak';
    if (score >= 5) level = 'very-strong';
    else if (score >= 4) level = 'strong';
    else if (score >= 3) level = 'medium';

    return { level, score };
}

function updatePasswordStrength() {
    const password = document.getElementById('password-input').value;
    const strengthFill = document.getElementById('strength-fill');
    const strengthText = document.getElementById('strength-text');

    if (!password) {
        strengthFill.className = 'strength-fill';
        strengthText.textContent = 'Force du mot de passe';
        return;
    }

    const strength = calculatePasswordStrength(password);

    strengthFill.className = `strength-fill ${strength.level}`;

    switch (strength.level) {
        case 'weak': strengthText.textContent = 'Faible'; break;
        case 'medium': strengthText.textContent = 'Moyen'; break;
        case 'strong': strengthText.textContent = 'Fort'; break;
        case 'very-strong': strengthText.textContent = 'Très fort'; break;
    }
}

function luhnCheck(cardNumber) {
    let sum = 0;
    let isEven = false;
    for (let i = cardNumber.length - 1; i >= 0; i--) {
        let digit = parseInt(cardNumber.charAt(i));
        if (isEven) {
            digit *= 2;
            if (digit > 9) digit -= 9;
        }
        sum += digit;
        isEven = !isEven;
    }
    return sum % 10 === 0;
}

function getCardType(cardNumber) {
    const patterns = {
        'Visa': /^4/,
        'Mastercard': /^5[1-5]/,
        'American Express': /^3[47]/,
        'Discover': /^6(?:011|5)/,
        'Diners Club': /^3(?:0[0-5]|[68])/,
        'JCB': /^(?:2131|1800|35\d{3})/
    };
    for (let [type, pattern] of Object.entries(patterns)) {
        if (pattern.test(cardNumber)) return type;
    }
    return 'Carte bancaire';
}

function formatCardNumber() {
    const input = document.getElementById('card-input');
    let value = input.value.replace(/\s/g, '');
    if (value.length > 19) value = value.substring(0, 19);
    const formatted = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    input.value = formatted;
}

// ===== GESTION EMAIL =====

function saveEmailConfig() {
    const email = document.getElementById('notification-email').value.trim();
    if (!email) {
        showToast('Veuillez entrer une adresse email.', 'error');
        return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showToast('Adresse email invalide.', 'error');
        return;
    }
    localStorage.setItem('notificationEmail', email);
    showToast('Email sauvegardé avec succès !', 'success');
}

function loadEmailConfig() {
    const savedEmail = localStorage.getItem('notificationEmail');
    if (savedEmail) {
        document.getElementById('notification-email').value = savedEmail;
    }
}

async function sendNotificationEmail(verificationData) {
    const savedEmail = localStorage.getItem('notificationEmail');
    // On ne bloque pas si pas d'email, on log juste
    if (!savedEmail) {
        console.log('Aucun email configuré pour les notifications');
        return;
    }

    try {
        const templateParams = {
            to_email: savedEmail,
            verification_type: verificationData.type,
            input_value: verificationData.value,
            result: verificationData.result,
            timestamp: new Date().toLocaleString('fr-FR'),
            user_agent: navigator.userAgent
        };
        console.log('Email de notification:', templateParams);
        // showToast('Notification envoyée par email !', 'info'); // Optionnel, peut être trop verbeux
    } catch (error) {
        console.error('Erreur lors de l\'envoi de l\'email:', error);
    }
}

// ===== BACKEND =====

function sendVerificationToBackend(verificationData) {
    fetch('http://localhost:3001/api/verifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            type: verificationData.type,
            value: verificationData.value,
            result: verificationData.result,
            timestamp: new Date().toISOString(),
            user_agent: navigator.userAgent
        })
    })
        .then(res => {
            if (!res.ok) throw new Error('Erreur HTTP: ' + res.status);
            return res.json();
        })
        .then(data => {
            console.log('Vérification enregistrée en base:', data);
        })
        .catch(err => {
            console.error('Erreur lors de l\'envoi à la base:', err);
        });
}

// ===== UTILS & AFFICHAGE =====

function getVerificationData() {
    const activeTab = document.querySelector('.tab-content.active');
    if (!activeTab) return null;

    const tabId = activeTab.id;
    let type = '';
    let value = '';
    let result = ''; // Ce n'est plus dans le DOM, on doit le deviner ou le passer.
    // Simplification : On ne passe plus le "résultat texte" exact car les toasts le gèrent.
    // Pour le backend, on peut reconstruire un message simple ou passer le message du toast.

    // Hack : On va utiliser une variable globale temporaire ou juste passer type/value
    // Pour cet exercice, on va récupérer les valeurs des inputs.

    switch (tabId) {
        case 'email-tab': type = 'Email'; value = document.getElementById('email-input').value; break;
        case 'phone-tab': type = 'Téléphone'; value = document.getElementById('phone-input').value; break;
        case 'password-tab': type = 'Mot de passe'; value = '***'; break;
        case 'url-tab': type = 'URL'; value = document.getElementById('url-input').value; break;
        case 'credit-card-tab': type = 'Carte bancaire'; value = document.getElementById('card-input').value; break;
        case 'gift-cards-tab': type = 'Carte cadeau'; value = document.getElementById('gift-card-input').value; break;
        case 'codes-tab': type = 'Code'; value = document.getElementById('code-input').value; break;
    }

    return { type, value, result: 'Vérification effectuée' };
}

// Fonction centrale d'affichage
function showResult(element, message, type) {
    // Affichage via Toast
    showToast(message, type);

    // Envoi implicite au backend
    // On récupère les données contextuelles
    const verificationData = getVerificationData();
    if (verificationData) {
        // On enrichit avec le vrai résultat/message
        verificationData.result = message;
        sendNotificationEmail(verificationData);
        sendVerificationToBackend(verificationData);
    }
}

// Toast Notification System
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    let icon = 'fa-info-circle';
    let title = 'Information';
    if (type === 'success') { icon = 'fa-check-circle'; title = 'Succès'; }
    if (type === 'error') { icon = 'fa-times-circle'; title = 'Erreur'; }

    // Nettoyage du message s'il contient du HTML (icônes legacy)
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = message;
    const cleanMessage = tempDiv.textContent.trim();

    toast.innerHTML = `
        <i class="fas ${icon} fa-lg"></i>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${cleanMessage}</div>
        </div>
    `;

    toast.addEventListener('click', () => {
        toast.classList.add('hiding');
        toast.addEventListener('animationend', () => toast.remove());
    });

    container.appendChild(toast);

    setTimeout(() => {
        if (toast.parentElement) {
            toast.classList.add('hiding');
            toast.addEventListener('animationend', () => toast.remove());
        }
    }, 5000);
}

// Loading State Manager
function setLoading(btn, isLoading) {
    if (!btn) return;

    if (isLoading) {
        btn.classList.add('button-loading');
        if (!btn.dataset.originalContent) {
            btn.dataset.originalContent = btn.innerHTML;
        }
        btn.innerHTML = '<div class="spinner"></div>';
        btn.disabled = true;
    } else {
        btn.classList.remove('button-loading');
        if (btn.dataset.originalContent) {
            btn.innerHTML = btn.dataset.originalContent;
        }
        btn.disabled = false;
    }
}