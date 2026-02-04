// Application de gestion OLIYMPIUS FITNESS
// Variables globales
let currentMode = null;
let members = [];
let presenceRecords = [];
let paymentRecords = [];
let currentMemberId = 1;

// Prix par défaut
const defaultPrices = {
    'vip-coach': 120000,
    'vip-no-coach': 100000,
    'public-coach': 70000,
    'public-no-coach': 50000,
    'session-coach': 7000,
    'session-no-coach': 5000,
    'cardio': 5000
};

// Éléments DOM
const homePage = document.getElementById('home-page');
const publicInterface = document.getElementById('public-interface');
const managerInterface = document.getElementById('manager-interface');
const publicBtn = document.getElementById('public-btn');
const managerBtn = document.getElementById('manager-btn');
const managerLoginModal = document.getElementById('manager-login-modal');
const modalOverlay = document.querySelector('.modal-overlay');
const backFromPublicBtn = document.getElementById('back-from-public');
const backFromManagerBtn = document.getElementById('back-from-manager');
const modalCloseBtns = document.querySelectorAll('.modal-close');
const togglePasswordBtn = document.getElementById('toggle-password-btn');
const managerPasswordInput = document.getElementById('manager-password');
const managerLoginForm = document.getElementById('manager-login-form');

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    // Créer le footer fixe
    createFixedFooter();
    
    // Charger les données depuis le localStorage
    loadData();
    
    // Initialiser les événements
    initEvents();
    
    // Initialiser les formulaires
    initForms();
    
    // Mettre à jour le tableau de bord
    updateDashboard();
    
    // Initialiser les dates des filtres
    initDateFilters();
});

// Créer le footer fixe
function createFixedFooter() {
    const footer = document.createElement('footer');
    footer.innerHTML = `
        <div class="footer-content">
            <div class="footer-creator">Concepteur et Développeur: RAKOTONIRINA Rado</div>
            <div class="footer-contacts">
                <div class="footer-contact-item"><i class="fas fa-phone"></i><span>Téléphone: 034 60 761 00</span></div>
                <div class="footer-contact-item"><i class="fab fa-facebook"></i><span>Facebook: RAKOTONIRINA Rado</span></div>
            </div>
        </div>
    `;
    document.body.appendChild(footer);
}

// Initialiser les dates des filtres
function initDateFilters() {
    const today = new Date();
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    
    // Format YYYY-MM-DD
    const formatDateForInput = (date) => {
        return date.toISOString().split('T')[0];
    };
    
    // Présence journalière
    const startDateInput = document.getElementById('start-date');
    const endDateInput = document.getElementById('end-date');
    if (startDateInput && endDateInput) {
        startDateInput.value = formatDateForInput(sevenDaysAgo);
        endDateInput.value = formatDateForInput(today);
    }
    
    // Suivi des paiements
    const paymentStartDateInput = document.getElementById('payment-start-date');
    const paymentEndDateInput = document.getElementById('payment-end-date');
    if (paymentStartDateInput && paymentEndDateInput) {
        paymentStartDateInput.value = formatDateForInput(firstDayOfMonth);
        paymentEndDateInput.value = formatDateForInput(today);
    }
}

// Charger les données depuis le localStorage
function loadData() {
    // Charger les membres
    const savedMembers = localStorage.getItem('olympius-members');
    if (savedMembers) {
        members = JSON.parse(savedMembers);
        if (members.length > 0) {
            // Trouver le plus grand ID et ajouter 1
            const maxId = Math.max(...members.map(m => parseInt(m.id.replace(/\D/g, '')) || 0));
            currentMemberId = maxId + 1;
        } else {
            currentMemberId = 1;
        }
    } else {
        // Données d'exemple pour le premier démarrage
        members = [
            {
                id: '001',
                name: 'John Doe',
                phone: '+261 34 12 34 56',
                facebook: 'john.doe',
                subscriptionType: 'VIP avec Coach',
                price: 120000,
                paymentMethod: 'Espèce',
                startDate: new Date().toISOString(),
                endDate: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString(),
                status: 'active',
                photo: ''
            }
        ];
        currentMemberId = 2;
    }
    
    // Charger les présences
    const savedPresences = localStorage.getItem('olympius-presences');
    if (savedPresences) {
        presenceRecords = JSON.parse(savedPresences);
    } else {
        presenceRecords = [];
    }
    
    // Charger les paiements
    const savedPayments = localStorage.getItem('olympius-payments');
    if (savedPayments) {
        paymentRecords = JSON.parse(savedPayments);
    } else {
        paymentRecords = [];
    }
    
    // Charger les prix
    const savedPrices = localStorage.getItem('olympius-prices');
    if (savedPrices) {
        const prices = JSON.parse(savedPrices);
        Object.keys(prices).forEach(key => {
            if (defaultPrices.hasOwnProperty(key)) {
                defaultPrices[key] = prices[key];
            }
        });
    }
}

// Sauvegarder les données dans le localStorage
function saveData() {
    localStorage.setItem('olympius-members', JSON.stringify(members));
    localStorage.setItem('olympius-presences', JSON.stringify(presenceRecords));
    localStorage.setItem('olympius-payments', JSON.stringify(paymentRecords));
    localStorage.setItem('olympius-prices', JSON.stringify(defaultPrices));
}

// Initialiser les événements
function initEvents() {
    // Boutons de sélection de mode
    publicBtn.addEventListener('click', () => switchToPublicMode());
    managerBtn.addEventListener('click', () => showManagerLogin());
    
    // Boutons de retour
    backFromPublicBtn.addEventListener('click', () => switchToHomePage());
    backFromManagerBtn.addEventListener('click', () => switchToHomePage());
    
    // Gestion du modal
    modalCloseBtns.forEach(btn => {
        btn.addEventListener('click', closeModal);
    });
    modalOverlay.addEventListener('click', closeModal);
    
    // Toggle password visibility
    if (togglePasswordBtn) {
        togglePasswordBtn.addEventListener('click', togglePasswordVisibility);
    }
    
    // Formulaire de connexion manager
    if (managerLoginForm) {
        managerLoginForm.addEventListener('submit', handleManagerLogin);
    }
    
    // Événements pour les cartes de fonctionnalités publiques
    const publicCards = document.querySelectorAll('.public-card');
    publicCards.forEach(card => {
        card.addEventListener('click', handlePublicCardClick);
    });
    
    // Événements pour les cartes de fonctionnalités manager
    const managerCards = document.querySelectorAll('.manager-card');
    managerCards.forEach(card => {
        card.addEventListener('click', handleManagerCardClick);
    });
    
    // Bouton d'annulation pour chaque formulaire
    const cancelButtons = document.querySelectorAll('[id^="cancel-"]');
    cancelButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            hideAllForms();
            showPublicGrid();
        });
    });
    
    // Bouton d'ajout de membre dans le mode manager
    const addMemberBtn = document.getElementById('add-member-btn');
    if (addMemberBtn) {
        addMemberBtn.addEventListener('click', () => {
            hideAllManagerContent();
            showNewSubscriberForm();
        });
    }
    
    // Gestion des tarifs
    const savePricingBtn = document.getElementById('save-pricing-btn');
    if (savePricingBtn) {
        savePricingBtn.addEventListener('click', savePricing);
    }
    
    const cancelPricingBtn = document.getElementById('cancel-pricing-btn');
    if (cancelPricingBtn) {
        cancelPricingBtn.addEventListener('click', () => {
            hideAllManagerContent();
            showManagerGrid();
        });
    }
    
    // Filtres
    const filterPresenceBtn = document.getElementById('filter-presence-btn');
    if (filterPresenceBtn) {
        filterPresenceBtn.addEventListener('click', filterPresenceRecords);
    }
    
    const filterPaymentsBtn = document.getElementById('filter-payments-btn');
    if (filterPaymentsBtn) {
        filterPaymentsBtn.addEventListener('click', filterPaymentRecords);
    }
    
    // Export Excel
    const exportMembersBtn = document.getElementById('export-members-btn');
    if (exportMembersBtn) {
        exportMembersBtn.addEventListener('click', exportMembersToExcel);
    }
    
    const exportPresenceBtn = document.getElementById('export-presence-btn');
    if (exportPresenceBtn) {
        exportPresenceBtn.addEventListener('click', exportPresenceToExcel);
    }
    
    const exportPaymentsBtn = document.getElementById('export-payments-btn');
    if (exportPaymentsBtn) {
        exportPaymentsBtn.addEventListener('click', exportPaymentsToExcel);
    }
    
    // Bouton ignorer réabonnement
    const skipRenewalBtn = document.getElementById('skip-renewal-btn');
    if (skipRenewalBtn) {
        skipRenewalBtn.addEventListener('click', skipRenewal);
    }
}

// Initialiser les formulaires
function initForms() {
    // Formulaire nouvel abonné
    const subscriptionOptions = document.querySelectorAll('.subscription-option input[type="radio"]');
    subscriptionOptions.forEach(option => {
        option.addEventListener('change', updateSelectedPrice);
    });
    
    // Gestion de la photo
    const photoUploadArea = document.getElementById('photo-upload-area');
    const photoInput = document.getElementById('photo-input');
    const removePhotoBtn = document.getElementById('remove-photo-btn');
    
    if (photoUploadArea && photoInput) {
        photoUploadArea.addEventListener('click', () => photoInput.click());
        photoInput.addEventListener('change', handlePhotoUpload);
    }
    
    if (removePhotoBtn) {
        removePhotoBtn.addEventListener('click', removePhoto);
    }
    
    // Formulaire d'abonnement
    const subscriberForm = document.getElementById('subscriberForm');
    if (subscriberForm) {
        subscriberForm.addEventListener('submit', handleNewSubscriber);
    }
    
    // Bouton d'impression de ticket
    const printTicketBtn = document.getElementById('print-ticket-btn');
    if (printTicketBtn) {
        printTicketBtn.addEventListener('click', () => printTicket80x80('ticket-preview', 'Ticket Abonnement'));
    }
    
    // Formulaire de présence
    const presenceForm = document.getElementById('presenceForm');
    if (presenceForm) {
        presenceForm.addEventListener('submit', handlePresence);
    }
    
    const presenceMemberIdInput = document.getElementById('presence-member-id');
    if (presenceMemberIdInput) {
        presenceMemberIdInput.addEventListener('input', checkMemberStatus);
    }
    
    // Écouteurs pour les radios d'entrée
    const entryTypeRadios = document.querySelectorAll('input[name="entryType"]');
    entryTypeRadios.forEach(radio => {
        radio.addEventListener('change', updatePresenceButton);
    });
    
    // Réabonnement dans présence
    const showRenewalFormBtn = document.getElementById('show-renewal-form-btn');
    if (showRenewalFormBtn) {
        showRenewalFormBtn.addEventListener('click', showRenewalForm);
    }
    
    const hideRenewalFormBtn = document.getElementById('hide-renewal-form-btn');
    if (hideRenewalFormBtn) {
        hideRenewalFormBtn.addEventListener('click', hideRenewalForm);
    }
    
    const renewalForm = document.getElementById('renewalForm');
    if (renewalForm) {
        renewalForm.addEventListener('submit', handleRenewal);
    }
    
    const renewalSubscriptionOptions = document.querySelectorAll('input[name="renewal-subscription"]');
    renewalSubscriptionOptions.forEach(option => {
        option.addEventListener('change', updateRenewalPrice);
    });
    
    const printRenewalTicketBtn = document.getElementById('print-renewal-ticket-btn');
    if (printRenewalTicketBtn) {
        printRenewalTicketBtn.addEventListener('click', () => printTicket80x80('renewal-ticket-preview', 'Ticket Réabonnement'));
    }
    
    const cancelRenewalBtn = document.getElementById('cancel-renewal-btn');
    if (cancelRenewalBtn) {
        cancelRenewalBtn.addEventListener('click', hideRenewalForm);
    }
    
    // Options de paiement pour le réabonnement
    const renewalPaymentOptions = document.querySelectorAll('input[name="renewal-payment"]');
    renewalPaymentOptions.forEach(option => {
        option.addEventListener('change', updateRenewalTicketPreview);
    });
    
    // Formulaire de séance
    const sessionForm = document.getElementById('sessionForm');
    if (sessionForm) {
        sessionForm.addEventListener('submit', handleSession);
    }
    
    const printSessionTicketBtn = document.getElementById('print-session-ticket-btn');
    if (printSessionTicketBtn) {
        printSessionTicketBtn.addEventListener('click', () => printTicket80x80('session-ticket-preview', 'Ticket Séance'));
    }
    
    // Formulaire cardio
    const cardioForm = document.getElementById('cardioForm');
    if (cardioForm) {
        cardioForm.addEventListener('submit', handleCardio);
    }
    
    const printCardioTicketBtn = document.getElementById('print-cardio-ticket-btn');
    if (printCardioTicketBtn) {
        printCardioTicketBtn.addEventListener('click', () => printTicket80x80('cardio-ticket-preview', 'Ticket Cardio'));
    }
    
    // Recherche de membres
    const searchMemberInput = document.getElementById('search-member');
    if (searchMemberInput) {
        searchMemberInput.addEventListener('input', searchMembers);
    }
    
    // FORMULAIRE DE RÉABONNEMENT DIRECT
    const renewalDirectMemberIdInput = document.getElementById('renewal-direct-member-id');
    if (renewalDirectMemberIdInput) {
        renewalDirectMemberIdInput.addEventListener('input', checkMemberForRenewal);
    }
    
    const renewalDirectSubscriptionOptions = document.querySelectorAll('input[name="renewal-direct-subscription"]');
    renewalDirectSubscriptionOptions.forEach(option => {
        option.addEventListener('change', updateRenewalDirectPrice);
    });
    
    const renewalDirectPaymentOptions = document.querySelectorAll('input[name="renewal-direct-payment"]');
    renewalDirectPaymentOptions.forEach(option => {
        option.addEventListener('change', updateRenewalDirectTicketPreview);
    });
    
    const renewalDirectForm = document.getElementById('renewalDirectForm');
    if (renewalDirectForm) {
        renewalDirectForm.addEventListener('submit', handleRenewalDirect);
    }
    
    const printRenewalDirectTicketBtn = document.getElementById('print-renewal-direct-ticket-btn');
    if (printRenewalDirectTicketBtn) {
        printRenewalDirectTicketBtn.addEventListener('click', () => printTicket80x80('renewal-direct-ticket-preview', 'Ticket Réabonnement'));
    }
    
    const cancelRenewalDirectBtn = document.getElementById('cancel-renewal-direct');
    if (cancelRenewalDirectBtn) {
        cancelRenewalDirectBtn.addEventListener('click', () => {
            hideAllForms();
            showPublicGrid();
        });
    }
}

// Basculer vers le mode public
function switchToPublicMode() {
    currentMode = 'public';
    hideAllPages();
    publicInterface.classList.add('active');
    showPublicGrid();
}

// Afficher le modal de connexion manager
function showManagerLogin() {
    managerLoginModal.style.display = 'flex';
    modalOverlay.style.display = 'block';
    managerPasswordInput.value = '';
}

// Fermer le modal
function closeModal() {
    managerLoginModal.style.display = 'none';
    modalOverlay.style.display = 'none';
}

// Basculer vers le mode manager
function switchToManagerMode() {
    currentMode = 'manager';
    hideAllPages();
    managerInterface.classList.add('active');
    showManagerGrid();
    updateDashboard();
}

// Basculer vers la page d'accueil
function switchToHomePage() {
    hideAllPages();
    homePage.classList.add('active');
    hideAllForms();
    showPublicGrid();
    hideAllManagerContent();
    showManagerGrid();
}

// Masquer toutes les pages
function hideAllPages() {
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
}

// Afficher la grille publique
function showPublicGrid() {
    const publicGrid = document.querySelector('.public-grid');
    if (publicGrid) {
        publicGrid.style.display = 'grid';
    }
    hideAllForms();
}

// Masquer tous les formulaires
function hideAllForms() {
    const forms = document.querySelectorAll('.form-container');
    forms.forEach(form => {
        form.style.display = 'none';
    });
    
    // Cacher aussi la photo du membre
    const memberPhotoContainer = document.getElementById('member-photo-container');
    if (memberPhotoContainer) {
        memberPhotoContainer.style.display = 'none';
    }
    
    // Cacher le formulaire de réabonnement dans présence
    const renewalFormContainer = document.getElementById('renewal-form-container');
    if (renewalFormContainer) {
        renewalFormContainer.style.display = 'none';
    }
}

// Afficher la grille manager
function showManagerGrid() {
    const managerGrid = document.querySelector('.manager-grid');
    if (managerGrid) {
        managerGrid.style.display = 'grid';
    }
    hideAllManagerContent();
}

// Masquer tout le contenu manager
function hideAllManagerContent() {
    const managerContents = document.querySelectorAll('#dashboard-content, #members-list-content, #pricing-content, #daily-presence-content, #payment-tracking-content');
    managerContents.forEach(content => {
        content.style.display = 'none';
    });
}

// Toggle password visibility
function togglePasswordVisibility() {
    const type = managerPasswordInput.getAttribute('type') === 'password' ? 'text' : 'password';
    managerPasswordInput.setAttribute('type', type);
    togglePasswordBtn.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
}

// Gérer la connexion manager
function handleManagerLogin(e) {
    e.preventDefault();
    const password = managerPasswordInput.value;
    
    // Mot de passe par défaut: admin123
    if (password === 'admin123') {
        closeModal();
        switchToManagerMode();
    } else {
        alert('Mot de passe incorrect!');
        managerPasswordInput.classList.add('shake');
        setTimeout(() => {
            managerPasswordInput.classList.remove('shake');
        }, 500);
    }
}

// Gérer le clic sur une carte publique
function handlePublicCardClick(e) {
    const card = e.currentTarget;
    const cardId = card.id;
    
    hideAllForms();
    showPublicGrid();
    
    switch(cardId) {
        case 'new-subscriber-card':
            showNewSubscriberForm();
            break;
        case 'presence-card':
            showPresenceForm();
            break;
        case 'session-card':
            showSessionForm();
            break;
        case 'cardio-card':
            showCardioForm();
            break;
        case 'renewal-card':
            showRenewalDirectForm();
            break;
    }
}

// Gérer le clic sur une carte manager
function handleManagerCardClick(e) {
    const card = e.currentTarget;
    const cardId = card.id;
    
    hideAllManagerContent();
    showManagerGrid();
    
    switch(cardId) {
        case 'dashboard-card':
            showDashboard();
            break;
        case 'members-list-card':
            showMembersList();
            break;
        case 'pricing-card':
            showPricingSettings();
            break;
        case 'daily-presence-card':
            showDailyPresence();
            break;
        case 'payment-tracking-card':
            showPaymentTracking();
            break;
    }
}

// Afficher le formulaire nouvel abonné
function showNewSubscriberForm() {
    hideAllForms();
    const publicGrid = document.querySelector('.public-grid');
    if (publicGrid) publicGrid.style.display = 'none';
    
    const form = document.getElementById('new-subscriber-form');
    if (form) {
        form.style.display = 'block';
        
        // Générer un nouvel ID
        const memberIdDisplay = document.getElementById('member-id-display');
        const memberIdInput = document.getElementById('member-id');
        const memberId = String(currentMemberId).padStart(3, '0');
        memberIdDisplay.textContent = memberId;
        memberIdInput.value = memberId;
        
        // Mettre à jour l'aperçu du ticket
        updateTicketPreview();
    }
}

// Afficher le formulaire de présence
function showPresenceForm() {
    hideAllForms();
    const publicGrid = document.querySelector('.public-grid');
    if (publicGrid) publicGrid.style.display = 'none';
    
    const form = document.getElementById('presence-form');
    if (form) {
        form.style.display = 'block';
        
        // Réinitialiser les champs
        document.getElementById('presence-member-id').value = '';
        document.getElementById('presence-member-name').value = '';
        document.getElementById('presence-subscription-type').value = '';
        document.getElementById('presence-expiration-date').value = '';
        
        // Cacher toutes les sections
        document.getElementById('member-info-section').style.display = 'none';
        document.getElementById('alert-7days').style.display = 'none';
        document.getElementById('alert-expired').style.display = 'none';
        document.getElementById('alert-valid').style.display = 'none';
        document.getElementById('renewal-section').style.display = 'none';
        document.getElementById('renewal-form-container').style.display = 'none';
        
        // Désactiver le bouton d'enregistrement
        document.getElementById('submit-presence-btn').disabled = true;
        document.getElementById('submit-presence-btn').innerHTML = '<i class="fas fa-check-circle"></i> Entrez un ID de membre';
    }
}

// Afficher le formulaire de séance
function showSessionForm() {
    hideAllForms();
    const publicGrid = document.querySelector('.public-grid');
    if (publicGrid) publicGrid.style.display = 'none';
    
    const form = document.getElementById('session-form');
    if (form) {
        form.style.display = 'block';
        updateSessionTicketPreview();
    }
}

// Afficher le formulaire cardio
function showCardioForm() {
    hideAllForms();
    const publicGrid = document.querySelector('.public-grid');
    if (publicGrid) publicGrid.style.display = 'none';
    
    const form = document.getElementById('cardio-form');
    if (form) {
        form.style.display = 'block';
        updateCardioTicketPreview();
    }
}

// Afficher le formulaire de réabonnement direct
function showRenewalDirectForm() {
    hideAllForms();
    const publicGrid = document.querySelector('.public-grid');
    if (publicGrid) publicGrid.style.display = 'none';
    
    const form = document.getElementById('renewal-direct-form');
    if (form) {
        form.style.display = 'block';
        
        // Réinitialiser les champs
        document.getElementById('renewal-direct-member-id').value = '';
        document.getElementById('renewal-direct-member-name').value = '';
        document.getElementById('renewal-direct-price-amount').textContent = '0 Ar';
        
        // Réinitialiser les sélections
        const subscriptionOptions = document.querySelectorAll('input[name="renewal-direct-subscription"]');
        subscriptionOptions.forEach(option => {
            option.checked = false;
        });
        
        const paymentOptions = document.querySelectorAll('input[name="renewal-direct-payment"]');
        paymentOptions.forEach(option => {
            option.checked = false;
        });
        
        // Mettre à jour l'aperçu du ticket
        updateRenewalDirectTicketPreview();
    }
}

// Afficher le tableau de bord
function showDashboard() {
    hideAllManagerContent();
    const managerGrid = document.querySelector('.manager-grid');
    if (managerGrid) managerGrid.style.display = 'none';
    
    const dashboard = document.getElementById('dashboard-content');
    if (dashboard) {
        dashboard.style.display = 'block';
        updateDashboard();
    }
}

// Afficher la liste des membres
function showMembersList() {
    hideAllManagerContent();
    const managerGrid = document.querySelector('.manager-grid');
    if (managerGrid) managerGrid.style.display = 'none';
    
    const membersList = document.getElementById('members-list-content');
    if (membersList) {
        membersList.style.display = 'block';
        loadMembersTable();
    }
}

// Afficher les paramètres des tarifs
function showPricingSettings() {
    hideAllManagerContent();
    const managerGrid = document.querySelector('.manager-grid');
    if (managerGrid) managerGrid.style.display = 'none';
    
    const pricing = document.getElementById('pricing-content');
    if (pricing) {
        pricing.style.display = 'block';
        
        // Remplir les champs avec les prix actuels
        document.getElementById('vip-coach-price').value = defaultPrices['vip-coach'];
        document.getElementById('vip-no-coach-price').value = defaultPrices['vip-no-coach'];
        document.getElementById('public-coach-price').value = defaultPrices['public-coach'];
        document.getElementById('public-no-coach-price').value = defaultPrices['public-no-coach'];
        document.getElementById('session-coach-price').value = defaultPrices['session-coach'];
        document.getElementById('session-no-coach-price').value = defaultPrices['session-no-coach'];
        document.getElementById('cardio-session-price').value = defaultPrices['cardio'];
    }
}

// Afficher la présence journalière
function showDailyPresence() {
    hideAllManagerContent();
    const managerGrid = document.querySelector('.manager-grid');
    if (managerGrid) managerGrid.style.display = 'none';
    
    const dailyPresence = document.getElementById('daily-presence-content');
    if (dailyPresence) {
        dailyPresence.style.display = 'block';
        loadPresenceTable();
    }
}

// Afficher le suivi des paiements
function showPaymentTracking() {
    hideAllManagerContent();
    const managerGrid = document.querySelector('.manager-grid');
    if (managerGrid) managerGrid.style.display = 'none';
    
    const paymentTracking = document.getElementById('payment-tracking-content');
    if (paymentTracking) {
        paymentTracking.style.display = 'block';
        loadPaymentTable();
        updatePaymentStats();
    }
}

// Mettre à jour le prix sélectionné
function updateSelectedPrice() {
    const selectedOption = document.querySelector('input[name="subscription"]:checked');
    if (selectedOption) {
        const optionElement = selectedOption.closest('.subscription-option');
        const price = optionElement.dataset.price;
        const type = optionElement.dataset.type;
        
        document.getElementById('selected-price-amount').textContent = formatPrice(parseInt(price)) + ' Ar';
        
        // Mettre à jour l'aperçu du ticket
        updateTicketPreview();
    }
}

// Mettre à jour l'aperçu du ticket
function updateTicketPreview() {
    const name = document.getElementById('full-name').value || '-';
    const memberId = document.getElementById('member-id').value;
    const selectedOption = document.querySelector('input[name="subscription"]:checked');
    let subscriptionType = '-';
    let price = '0 Ar';
    
    if (selectedOption) {
        const optionElement = selectedOption.closest('.subscription-option');
        subscriptionType = optionElement.dataset.type;
        price = formatPrice(parseInt(optionElement.dataset.price)) + ' Ar';
    }
    
    const selectedPayment = document.querySelector('input[name="payment"]:checked');
    let paymentMethod = '-';
    if (selectedPayment) {
        paymentMethod = selectedPayment.closest('.payment-option').dataset.payment;
    }
    
    const now = new Date();
    const startDate = formatDate(now);
    const endDate = new Date(now);
    endDate.setMonth(endDate.getMonth() + 1);
    
    document.getElementById('ticket-id').textContent = memberId;
    document.getElementById('ticket-name').textContent = name;
    document.getElementById('ticket-subscription').textContent = subscriptionType;
    document.getElementById('ticket-price').textContent = price;
    document.getElementById('ticket-payment').textContent = paymentMethod;
    document.getElementById('ticket-start-date').textContent = startDate;
    document.getElementById('ticket-end-date').textContent = formatDate(endDate);
    document.getElementById('ticket-date').textContent = startDate;
}

// Mettre à jour l'aperçu du ticket de séance
function updateSessionTicketPreview() {
    const name = document.getElementById('session-name').value || '-';
    const selectedOption = document.querySelector('input[name="sessionOption"]:checked');
    let sessionType = '-';
    let price = '0 Ar';
    
    if (selectedOption) {
        const optionElement = selectedOption.closest('.session-option');
        sessionType = optionElement.dataset.type;
        price = formatPrice(parseInt(optionElement.dataset.price)) + ' Ar';
    }
    
    const selectedPayment = document.querySelector('input[name="session-payment"]:checked');
    let paymentMethod = '-';
    if (selectedPayment) {
        paymentMethod = selectedPayment.closest('.payment-option').dataset.payment;
    }
    
    const now = new Date();
    const startDate = formatDate(now);
    const endDate = new Date(now);
    endDate.setHours(endDate.getHours() + 20);
    
    document.getElementById('session-ticket-name').textContent = name;
    document.getElementById('session-ticket-type').textContent = sessionType;
    document.getElementById('session-ticket-price').textContent = price;
    document.getElementById('session-ticket-payment').textContent = paymentMethod;
    document.getElementById('session-ticket-start').textContent = startDate;
    document.getElementById('session-ticket-end').textContent = formatDate(endDate);
    document.getElementById('session-ticket-date').textContent = startDate;
}

// Mettre à jour l'aperçu du ticket cardio
function updateCardioTicketPreview() {
    const name = document.getElementById('cardio-name').value || '-';
    const selectedPayment = document.querySelector('input[name="cardio-payment"]:checked');
    let paymentMethod = '-';
    if (selectedPayment) {
        paymentMethod = selectedPayment.closest('.payment-option').dataset.payment;
    }
    
    const now = new Date();
    const startDate = formatDate(now);
    const endDate = new Date(now);
    endDate.setHours(endDate.getHours() + 20);
    
    document.getElementById('cardio-ticket-name').textContent = name;
    document.getElementById('cardio-ticket-price').textContent = '5 000 Ar';
    document.getElementById('cardio-ticket-payment').textContent = paymentMethod;
    document.getElementById('cardio-ticket-start').textContent = startDate;
    document.getElementById('cardio-ticket-end').textContent = formatDate(endDate);
    document.getElementById('cardio-ticket-date').textContent = startDate;
}

// Gérer l'upload de photo
function handlePhotoUpload(e) {
    const file = e.target.files[0];
    if (file) {
        if (file.size > 2 * 1024 * 1024) {
            alert('La taille de l\'image ne doit pas dépasser 2MB');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = function(e) {
            const photoPreview = document.getElementById('photo-preview');
            const photoPreviewContainer = document.getElementById('photo-preview-container');
            
            photoPreview.src = e.target.result;
            photoPreviewContainer.style.display = 'inline-block';
        };
        reader.readAsDataURL(file);
    }
}

// Supprimer la photo
function removePhoto() {
    const photoPreview = document.getElementById('photo-preview');
    const photoPreviewContainer = document.getElementById('photo-preview-container');
    const photoInput = document.getElementById('photo-input');
    
    photoPreview.src = '';
    photoPreviewContainer.style.display = 'none';
    photoInput.value = '';
}

// Gérer le nouvel abonné
function handleNewSubscriber(e) {
    e.preventDefault();
    
    const memberId = document.getElementById('member-id').value;
    const fullName = document.getElementById('full-name').value;
    const phone = document.getElementById('phone').value;
    const facebook = document.getElementById('facebook').value;
    const selectedOption = document.querySelector('input[name="subscription"]:checked');
    const selectedPayment = document.querySelector('input[name="payment"]:checked');
    
    if (!selectedOption) {
        alert('Veuillez sélectionner un type d\'abonnement');
        return;
    }
    
    if (!selectedPayment) {
        alert('Veuillez sélectionner un mode de paiement');
        return;
    }
    
    const optionElement = selectedOption.closest('.subscription-option');
    const subscriptionType = optionElement.dataset.type;
    const price = parseInt(optionElement.dataset.price);
    const paymentMethod = selectedPayment.closest('.payment-option').dataset.payment;
    
    const now = new Date();
    const startDate = now.toISOString();
    const endDate = new Date(now);
    endDate.setMonth(endDate.getMonth() + 1);
    
    // Créer le nouveau membre
    const newMember = {
        id: memberId,
        name: fullName,
        phone: phone,
        facebook: facebook || '',
        subscriptionType: subscriptionType,
        price: price,
        paymentMethod: paymentMethod,
        startDate: startDate,
        endDate: endDate.toISOString(),
        status: 'active',
        photo: document.getElementById('photo-preview').src || ''
    };
    
    members.push(newMember);
    currentMemberId++;
    
    // Enregistrer le paiement
    const paymentRecord = {
        id: generateId(),
        memberId: memberId,
        memberName: fullName,
        type: 'Abonnement: ' + subscriptionType,
        amount: price,
        paymentMethod: paymentMethod,
        date: now.toISOString(),
        status: 'completed'
    };
    
    paymentRecords.push(paymentRecord);
    
    saveData();
    updateDashboard();
    
    const confirmationMessage = `Abonné enregistré avec succès!\n\nID: ${memberId}\nNom: ${fullName}\nType: ${subscriptionType}\nPrix: ${formatPrice(price)} Ar\nPaiement: ${paymentMethod}`;
    
    // Demander si l'utilisateur veut imprimer le ticket
    if (confirm(confirmationMessage + "\n\nVoulez-vous imprimer le ticket maintenant?")) {
        printTicket80x80('ticket-preview', 'Ticket Abonnement');
    }
    
    // Réinitialiser le formulaire
    e.target.reset();
    removePhoto();
    
    // Mettre à jour l'ID pour le prochain membre
    const memberIdDisplay = document.getElementById('member-id-display');
    const memberIdInput = document.getElementById('member-id');
    const newMemberId = String(currentMemberId).padStart(3, '0');
    memberIdDisplay.textContent = newMemberId;
    memberIdInput.value = newMemberId;
    
    updateTicketPreview();
}

// Vérifier le statut d'un membre
function checkMemberStatus() {
    const memberId = document.getElementById('presence-member-id').value.trim();
    const member = members.find(m => m.id === memberId);
    
    const memberNameInput = document.getElementById('presence-member-name');
    const subscriptionTypeInput = document.getElementById('presence-subscription-type');
    const expirationDateInput = document.getElementById('presence-expiration-date');
    const submitBtn = document.getElementById('submit-presence-btn');
    
    // Cacher toutes les alertes par défaut
    document.getElementById('alert-7days').style.display = 'none';
    document.getElementById('alert-expired').style.display = 'none';
    document.getElementById('alert-valid').style.display = 'none';
    document.getElementById('renewal-section').style.display = 'none';
    document.getElementById('member-info-section').style.display = 'none';
    
    if (member) {
        // Afficher la section d'information du membre
        document.getElementById('member-info-section').style.display = 'block';
        
        // Remplir tous les champs
        memberNameInput.value = member.name;
        subscriptionTypeInput.value = member.subscriptionType;
        const expirationDate = new Date(member.endDate);
        expirationDateInput.value = formatDate(expirationDate);
        
        // Mettre à jour les divs d'affichage
        document.getElementById('display-member-id').textContent = member.id;
        document.getElementById('display-member-name').textContent = member.name;
        document.getElementById('display-subscription-type').textContent = member.subscriptionType;
        document.getElementById('display-expiration-date').textContent = formatDate(expirationDate);
        
        // Afficher la photo du membre
        const memberPhoto = document.getElementById('member-photo');
        if (member.photo) {
            memberPhoto.src = member.photo;
            memberPhoto.style.display = 'block';
        } else {
            // Afficher une image par défaut si pas de photo
            memberPhoto.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect width="200" height="200" fill="%23f0f0f0"/><circle cx="100" cy="80" r="50" fill="%23ccc"/><path d="M50,180 L150,180 L150,140 C150,110 120,100 100,100 C80,100 50,110 50,140 Z" fill="%23ccc"/></svg>';
            memberPhoto.style.display = 'block';
        }
        
        // Calculer les jours restants
        const now = new Date();
        const expiration = new Date(member.endDate);
        const daysUntilExpiration = Math.ceil((expiration - now) / (1000 * 60 * 60 * 24));
        
        // Activer le bouton d'enregistrement
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-check-circle"></i> Enregistrer la présence';
        
        if (expiration < now) {
            // Abonnement expiré
            document.getElementById('alert-expired').style.display = 'block';
            document.getElementById('renewal-section').style.display = 'block';
            
            // Préremplir le formulaire de réabonnement
            document.getElementById('renewal-member-id').value = member.id;
            document.getElementById('renewal-member-name').value = member.name;
            document.getElementById('renewal-member-id-display').textContent = `${member.id} - ${member.name}`;
            
            // Désactiver le bouton d'enregistrement de présence
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fas fa-times-circle"></i> Abonnement expiré - Réabonnement requis';
            
        } else if (daysUntilExpiration <= 7) {
            // Abonnement expire dans 7 jours ou moins
            document.getElementById('alert-7days').style.display = 'block';
            document.getElementById('days-remaining').textContent = daysUntilExpiration;
            
            if (daysUntilExpiration <= 3) {
                // Moins de 3 jours - alerte orange
                document.getElementById('alert-7days').style.backgroundColor = '#fff3cd';
                document.getElementById('alert-7days').style.borderColor = '#ffc107';
                document.getElementById('alert-7days-message').innerHTML = `
                    <strong style="color: #856404;">ATTENTION :</strong> L'abonnement expire dans <span style="font-weight: bold; color: #856404;">${daysUntilExpiration}</span> jour(s). 
                    <br>Pensez à proposer le réabonnement au membre !`;
            } else {
                // Entre 4 et 7 jours - alerte jaune
                document.getElementById('alert-7days').style.backgroundColor = '#fffde7';
                document.getElementById('alert-7days').style.borderColor = '#ffeb3b';
                document.getElementById('alert-7days-message').innerHTML = `
                    L'abonnement expire dans <span style="font-weight: bold;">${daysUntilExpiration}</span> jour(s).
                    <br>Pensez à informer le membre pour le réabonnement.`;
            }
            
        } else {
            // Abonnement valide (plus de 7 jours restants)
            document.getElementById('alert-valid').style.display = 'block';
            
            // Afficher le nombre de jours restants dans l'alerte valide
            const validMessage = document.querySelector('#alert-valid div:last-child');
            validMessage.innerHTML = `L'abonnement du membre est actif. 
                <br><strong>Jours restants : ${daysUntilExpiration}</strong> (jusqu'au ${formatDate(expiration)})`;
        }
        
        // Mettre à jour le bouton de présence selon le type d'entrée
        updatePresenceButton();
        
    } else {
        // Membre non trouvé
        memberNameInput.value = '';
        subscriptionTypeInput.value = '';
        expirationDateInput.value = '';
        
        document.getElementById('member-info-section').style.display = 'none';
        document.getElementById('renewal-section').style.display = 'none';
        
        // Désactiver le bouton d'enregistrement
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-check-circle"></i> Entrez un ID de membre';
    }
}

// Mettre à jour le bouton de présence
function updatePresenceButton() {
    const entryType = document.querySelector('input[name="entryType"]:checked').value;
    const submitBtn = document.getElementById('submit-presence-btn');
    
    if (entryType === 'entree') {
        submitBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Enregistrer l\'entrée';
        submitBtn.style.backgroundColor = '#2ecc71';
        submitBtn.style.borderColor = '#27ae60';
    } else {
        submitBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i> Enregistrer la sortie';
        submitBtn.style.backgroundColor = '#e74c3c';
        submitBtn.style.borderColor = '#c0392b';
    }
}

// Gérer l'enregistrement de présence
function handlePresence(e) {
    e.preventDefault();
    
    const memberId = document.getElementById('presence-member-id').value.trim();
    const member = members.find(m => m.id === memberId);
    
    if (!member) {
        alert('Membre non trouvé!');
        return;
    }
    
    const now = new Date();
    const expiration = new Date(member.endDate);
    
    if (expiration < now) {
        alert('Impossible d\'enregistrer la présence: abonnement expiré!\n\nVeuillez procéder au réabonnement d\'abord.');
        document.getElementById('renewal-section').style.display = 'block';
        return;
    }
    
    const entryType = document.querySelector('input[name="entryType"]:checked').value;
    
    const presenceRecord = {
        id: generateId(),
        memberId: memberId,
        memberName: member.name,
        entryType: entryType,
        timestamp: now.toISOString(),
        date: now.toLocaleDateString('fr-FR')
    };
    
    presenceRecords.push(presenceRecord);
    saveData();
    updateDashboard();
    
    const entryText = entryType === 'entree' ? 'd\'entrée' : 'de sortie';
    const entryIcon = entryType === 'entree' ? '🚪' : '🚶‍♂️';
    
    // Message de confirmation amélioré
    alert(`${entryIcon} ${entryText.toUpperCase()} ENREGISTRÉE\n\n` +
          `Membre: ${member.name}\n` +
          `ID: ${member.id}\n` +
          `Heure: ${now.toLocaleTimeString('fr-FR')}\n` +
          `Date: ${now.toLocaleDateString('fr-FR')}\n\n` +
          `Type d'abonnement: ${member.subscriptionType}\n` +
          `Expire le: ${formatDate(expiration)}`);
    
    // Réinitialiser le formulaire
    e.target.reset();
    document.getElementById('presence-member-name').value = '';
    document.getElementById('presence-subscription-type').value = '';
    document.getElementById('presence-expiration-date').value = '';
    
    // Cacher toutes les sections
    document.getElementById('member-info-section').style.display = 'none';
    document.getElementById('alert-7days').style.display = 'none';
    document.getElementById('alert-expired').style.display = 'none';
    document.getElementById('alert-valid').style.display = 'none';
    document.getElementById('renewal-section').style.display = 'none';
    
    // Désactiver le bouton d'enregistrement
    document.getElementById('submit-presence-btn').disabled = true;
    document.getElementById('submit-presence-btn').innerHTML = '<i class="fas fa-check-circle"></i> Entrez un ID de membre';
}

// Ignorer le réabonnement
function skipRenewal() {
    document.getElementById('renewal-section').style.display = 'none';
    
    // Réactiver le bouton d'enregistrement de présence
    const submitBtn = document.getElementById('submit-presence-btn');
    submitBtn.disabled = false;
    updatePresenceButton();
}

// Afficher le formulaire de réabonnement
function showRenewalForm() {
    const memberId = document.getElementById('presence-member-id').value.trim();
    const member = members.find(m => m.id === memberId);
    
    if (!member) {
        alert('Membre non trouvé!');
        return;
    }
    
    // Remplir les informations du membre
    document.getElementById('renewal-member-id').value = member.id;
    document.getElementById('renewal-member-name').value = member.name;
    document.getElementById('renewal-member-id-display').textContent = member.id;
    document.getElementById('renewal-member-name-display').textContent = member.name;
    
    // Mettre à jour l'aperçu du ticket
    updateRenewalTicketPreview();
    
    // Afficher le formulaire de réabonnement
    document.getElementById('renewal-form-container').style.display = 'block';
    
    // Faire défiler jusqu'au formulaire
    document.getElementById('renewal-form-container').scrollIntoView({ behavior: 'smooth' });
}

// Masquer le formulaire de réabonnement
function hideRenewalForm() {
    document.getElementById('renewal-form-container').style.display = 'none';
}

// Mettre à jour l'aperçu du ticket de réabonnement
function updateRenewalTicketPreview() {
    const memberId = document.getElementById('renewal-member-id').value;
    const memberName = document.getElementById('renewal-member-name').value;
    const selectedOption = document.querySelector('input[name="renewal-subscription"]:checked');
    
    let subscriptionType = '-';
    let price = '0 Ar';
    
    if (selectedOption) {
        const optionElement = selectedOption.closest('.subscription-option');
        subscriptionType = optionElement.dataset.type;
        price = formatPrice(parseInt(optionElement.dataset.price)) + ' Ar';
    }
    
    const selectedPayment = document.querySelector('input[name="renewal-payment"]:checked');
    let paymentMethod = '-';
    if (selectedPayment) {
        paymentMethod = selectedPayment.closest('.payment-option').dataset.payment;
    }
    
    const now = new Date();
    const startDate = formatDate(now);
    const endDate = new Date(now);
    endDate.setMonth(endDate.getMonth() + 1);
    
    document.getElementById('renewal-ticket-id').textContent = memberId;
    document.getElementById('renewal-ticket-name').textContent = memberName;
    document.getElementById('renewal-ticket-type').textContent = subscriptionType;
    document.getElementById('renewal-ticket-price').textContent = price;
    document.getElementById('renewal-ticket-payment').textContent = paymentMethod;
    document.getElementById('renewal-ticket-start-date').textContent = startDate;
    document.getElementById('renewal-ticket-end-date').textContent = formatDate(endDate);
    document.getElementById('renewal-ticket-date').textContent = startDate;
}

// Mettre à jour le prix de réabonnement
function updateRenewalPrice() {
    const selectedOption = document.querySelector('input[name="renewal-subscription"]:checked');
    if (selectedOption) {
        const optionElement = selectedOption.closest('.subscription-option');
        const price = optionElement.dataset.price;
        
        document.getElementById('renewal-price-amount').textContent = formatPrice(parseInt(price)) + ' Ar';
        
        // Mettre à jour l'aperçu du ticket
        updateRenewalTicketPreview();
    }
}

// Gérer le réabonnement
function handleRenewal(e) {
    e.preventDefault();
    
    const memberId = document.getElementById('renewal-member-id').value;
    const memberName = document.getElementById('renewal-member-name').value;
    const selectedOption = document.querySelector('input[name="renewal-subscription"]:checked');
    const selectedPayment = document.querySelector('input[name="renewal-payment"]:checked');
    
    if (!selectedOption) {
        alert('Veuillez sélectionner un type d\'abonnement');
        return;
    }
    
    if (!selectedPayment) {
        alert('Veuillez sélectionner un mode de paiement');
        return;
    }
    
    const optionElement = selectedOption.closest('.subscription-option');
    const subscriptionType = optionElement.dataset.type;
    const price = parseInt(optionElement.dataset.price);
    const paymentMethod = selectedPayment.closest('.payment-option').dataset.payment;
    
    const now = new Date();
    const endDate = new Date(now);
    endDate.setMonth(endDate.getMonth() + 1);
    
    // Mettre à jour le membre
    const memberIndex = members.findIndex(m => m.id === memberId);
    if (memberIndex !== -1) {
        members[memberIndex].subscriptionType = subscriptionType;
        members[memberIndex].price = price;
        members[memberIndex].paymentMethod = paymentMethod;
        members[memberIndex].startDate = now.toISOString();
        members[memberIndex].endDate = endDate.toISOString();
        members[memberIndex].status = 'active';
    }
    
    // Enregistrer le paiement
    const paymentRecord = {
        id: generateId(),
        memberId: memberId,
        memberName: memberName,
        type: 'Réabonnement: ' + subscriptionType,
        amount: price,
        paymentMethod: paymentMethod,
        date: now.toISOString(),
        status: 'completed'
    };
    
    paymentRecords.push(paymentRecord);
    
    saveData();
    updateDashboard();
    
    const confirmationMessage = `✅ RÉABONNEMENT RÉUSSI !\n\n` +
        `ID: ${memberId}\n` +
        `Nom: ${memberName}\n` +
        `Nouvel abonnement: ${subscriptionType}\n` +
        `Prix: ${formatPrice(price)} Ar\n` +
        `Paiement: ${paymentMethod}\n` +
        `Nouvelle date d'expiration: ${formatDate(endDate)}`;
    
    if (confirm(confirmationMessage + "\n\nVoulez-vous imprimer le ticket maintenant?")) {
        printTicket80x80('renewal-ticket-preview', 'Ticket Réabonnement');
    }
    
    // Mettre à jour les informations dans le formulaire de présence
    document.getElementById('presence-subscription-type').value = subscriptionType;
    document.getElementById('presence-expiration-date').value = formatDate(endDate);
    
    // Mettre à jour les divs d'affichage
    document.getElementById('display-subscription-type').textContent = subscriptionType;
    document.getElementById('display-expiration-date').textContent = formatDate(endDate);
    
    // Cacher les alertes et réactiver
    document.getElementById('alert-expired').style.display = 'none';
    document.getElementById('alert-valid').style.display = 'block';
    document.getElementById('renewal-section').style.display = 'none';
    
    // Mettre à jour l'alerte valide
    const validMessage = document.querySelector('#alert-valid div:last-child');
    validMessage.innerHTML = `Abonnement renouvelé avec succès !<br><strong>Nouvelle expiration : ${formatDate(endDate)}</strong>`;
    
    // Masquer le formulaire de réabonnement
    hideRenewalForm();
    
    // Réactiver le bouton d'enregistrement
    const submitBtn = document.getElementById('submit-presence-btn');
    submitBtn.disabled = false;
    updatePresenceButton();
}

// Vérifier le membre pour réabonnement direct
function checkMemberForRenewal() {
    const memberId = document.getElementById('renewal-direct-member-id').value.trim();
    const member = members.find(m => m.id === memberId);
    
    const memberNameInput = document.getElementById('renewal-direct-member-name');
    
    if (member) {
        memberNameInput.value = member.name;
        
        // Pré-sélectionner le même type d'abonnement si disponible
        const subscriptionOption = document.querySelector(`input[value="${getSubscriptionValue(member.subscriptionType)}"]`);
        if (subscriptionOption) {
            subscriptionOption.checked = true;
            updateRenewalDirectPrice();
        }
    } else {
        memberNameInput.value = '';
    }
}

// Fonction utilitaire pour obtenir la valeur de l'abonnement
function getSubscriptionValue(subscriptionType) {
    switch(subscriptionType) {
        case 'VIP avec Coach': return 'vip-coach';
        case 'VIP sans Coach': return 'vip-no-coach';
        case 'Public avec Coach': return 'public-coach';
        case 'Public sans Coach': return 'public-no-coach';
        default: return '';
    }
}

// Mettre à jour le prix de réabonnement direct
function updateRenewalDirectPrice() {
    const selectedOption = document.querySelector('input[name="renewal-direct-subscription"]:checked');
    if (selectedOption) {
        const optionElement = selectedOption.closest('.subscription-option');
        const price = optionElement.dataset.price;
        
        document.getElementById('renewal-direct-price-amount').textContent = formatPrice(parseInt(price)) + ' Ar';
        
        // Mettre à jour l'aperçu du ticket
        updateRenewalDirectTicketPreview();
    }
}

// Mettre à jour l'aperçu du ticket de réabonnement direct
function updateRenewalDirectTicketPreview() {
    const memberId = document.getElementById('renewal-direct-member-id').value;
    const memberName = document.getElementById('renewal-direct-member-name').value;
    const selectedOption = document.querySelector('input[name="renewal-direct-subscription"]:checked');
    
    let subscriptionType = '-';
    let price = '0 Ar';
    
    if (selectedOption) {
        const optionElement = selectedOption.closest('.subscription-option');
        subscriptionType = optionElement.dataset.type;
        price = formatPrice(parseInt(optionElement.dataset.price)) + ' Ar';
    }
    
    const selectedPayment = document.querySelector('input[name="renewal-direct-payment"]:checked');
    let paymentMethod = '-';
    if (selectedPayment) {
        paymentMethod = selectedPayment.closest('.payment-option').dataset.payment;
    }
    
    const now = new Date();
    const startDate = formatDate(now);
    const endDate = new Date(now);
    endDate.setMonth(endDate.getMonth() + 1);
    
    document.getElementById('renewal-direct-ticket-id').textContent = memberId || '-';
    document.getElementById('renewal-direct-ticket-name').textContent = memberName || '-';
    document.getElementById('renewal-direct-ticket-type').textContent = subscriptionType;
    document.getElementById('renewal-direct-ticket-price').textContent = price;
    document.getElementById('renewal-direct-ticket-payment').textContent = paymentMethod;
    document.getElementById('renewal-direct-ticket-start-date').textContent = startDate;
    document.getElementById('renewal-direct-ticket-end-date').textContent = formatDate(endDate);
    document.getElementById('renewal-direct-ticket-date').textContent = startDate;
}

// Gérer le réabonnement direct
function handleRenewalDirect(e) {
    e.preventDefault();
    
    const memberId = document.getElementById('renewal-direct-member-id').value.trim();
    const memberName = document.getElementById('renewal-direct-member-name').value;
    const selectedOption = document.querySelector('input[name="renewal-direct-subscription"]:checked');
    const selectedPayment = document.querySelector('input[name="renewal-direct-payment"]:checked');
    
    if (!memberId) {
        alert('Veuillez entrer l\'ID du membre');
        return;
    }
    
    const member = members.find(m => m.id === memberId);
    if (!member) {
        alert('Membre non trouvé!');
        return;
    }
    
    if (!selectedOption) {
        alert('Veuillez sélectionner un type d\'abonnement');
        return;
    }
    
    if (!selectedPayment) {
        alert('Veuillez sélectionner un mode de paiement');
        return;
    }
    
    const optionElement = selectedOption.closest('.subscription-option');
    const subscriptionType = optionElement.dataset.type;
    const price = parseInt(optionElement.dataset.price);
    const paymentMethod = selectedPayment.closest('.payment-option').dataset.payment;
    
    const now = new Date();
    const endDate = new Date(now);
    endDate.setMonth(endDate.getMonth() + 1);
    
    // Mettre à jour le membre
    const memberIndex = members.findIndex(m => m.id === memberId);
    if (memberIndex !== -1) {
        members[memberIndex].subscriptionType = subscriptionType;
        members[memberIndex].price = price;
        members[memberIndex].paymentMethod = paymentMethod;
        members[memberIndex].startDate = now.toISOString();
        members[memberIndex].endDate = endDate.toISOString();
        members[memberIndex].status = 'active';
    }
    
    // Enregistrer le paiement
    const paymentRecord = {
        id: generateId(),
        memberId: memberId,
        memberName: memberName,
        type: 'Réabonnement direct: ' + subscriptionType,
        amount: price,
        paymentMethod: paymentMethod,
        date: now.toISOString(),
        status: 'completed'
    };
    
    paymentRecords.push(paymentRecord);
    
    saveData();
    updateDashboard();
    
    const confirmationMessage = `Réabonnement effectué avec succès!\n\nID: ${memberId}\nNom: ${memberName}\nNouveau type: ${subscriptionType}\nPrix: ${formatPrice(price)} Ar\nPaiement: ${paymentMethod}\nNouvelle date d'expiration: ${formatDate(endDate)}`;
    
    if (confirm(confirmationMessage + "\n\nVoulez-vous imprimer le ticket maintenant?")) {
        printTicket80x80('renewal-direct-ticket-preview', 'Ticket Réabonnement');
    }
    
    // Réinitialiser le formulaire
    e.target.reset();
    document.getElementById('renewal-direct-member-name').value = '';
    document.getElementById('renewal-direct-price-amount').textContent = '0 Ar';
    
    // Mettre à jour l'aperçu du ticket
    updateRenewalDirectTicketPreview();
}

// Gérer la séance
function handleSession(e) {
    e.preventDefault();
    
    const name = document.getElementById('session-name').value;
    const selectedOption = document.querySelector('input[name="sessionOption"]:checked');
    const selectedPayment = document.querySelector('input[name="session-payment"]:checked');
    
    if (!selectedOption) {
        alert('Veuillez sélectionner une option de séance');
        return;
    }
    
    if (!selectedPayment) {
        alert('Veuillez sélectionner un mode de paiement');
        return;
    }
    
    const optionElement = selectedOption.closest('.session-option');
    const sessionType = optionElement.dataset.type;
    const price = parseInt(optionElement.dataset.price);
    const paymentMethod = selectedPayment.closest('.payment-option').dataset.payment;
    
    const now = new Date();
    
    // Enregistrer le paiement
    const paymentRecord = {
        id: generateId(),
        memberId: 'session-' + generateId().substring(0, 5),
        memberName: name,
        type: 'Séance: ' + sessionType,
        amount: price,
        paymentMethod: paymentMethod,
        date: now.toISOString(),
        status: 'completed'
    };
    
    paymentRecords.push(paymentRecord);
    
    saveData();
    updateDashboard();
    
    const confirmationMessage = `Séance enregistrée avec succès!\n\nNom: ${name}\nType: ${sessionType}\nPrix: ${formatPrice(price)} Ar\nPaiement: ${paymentMethod}`;
    
    if (confirm(confirmationMessage + "\n\nVoulez-vous imprimer le ticket maintenant?")) {
        printTicket80x80('session-ticket-preview', 'Ticket Séance');
    }
    
    // Réinitialiser le formulaire
    e.target.reset();
    updateSessionTicketPreview();
}

// Gérer le cardio
function handleCardio(e) {
    e.preventDefault();
    
    const name = document.getElementById('cardio-name').value;
    const selectedPayment = document.querySelector('input[name="cardio-payment"]:checked');
    
    if (!selectedPayment) {
        alert('Veuillez sélectionner un mode de paiement');
        return;
    }
    
    const price = defaultPrices['cardio'];
    const paymentMethod = selectedPayment.closest('.payment-option').dataset.payment;
    
    const now = new Date();
    
    // Enregistrer le paiement
    const paymentRecord = {
        id: generateId(),
        memberId: 'cardio-' + generateId().substring(0, 5),
        memberName: name,
        type: 'Séance Cardio',
        amount: price,
        paymentMethod: paymentMethod,
        date: now.toISOString(),
        status: 'completed'
    };
    
    paymentRecords.push(paymentRecord);
    
    saveData();
    updateDashboard();
    
    const confirmationMessage = `Séance cardio enregistrée avec succès!\n\nNom: ${name}\nPrix: ${formatPrice(price)} Ar\nPaiement: ${paymentMethod}`;
    
    if (confirm(confirmationMessage + "\n\nVoulez-vous imprimer le ticket maintenant?")) {
        printTicket80x80('cardio-ticket-preview', 'Ticket Cardio');
    }
    
    // Réinitialiser le formulaire
    e.target.reset();
    updateCardioTicketPreview();
}

// Fonction d'impression pour tickets 80x80
function printTicket80x80(ticketId, title) {
    const ticketElement = document.getElementById(ticketId);
    const printWindow = window.open('', '_blank');
    
    // Extraire les données du ticket
    const logo = 'https://i.imgur.com/wbmfX3C.png';
    const header = ticketElement.querySelector('.ticket-header').textContent;
    const rows = Array.from(ticketElement.querySelectorAll('.ticket-info-row')).map(row => ({
        label: row.querySelector('span:first-child').textContent,
        value: row.querySelector('span:last-child').textContent
    }));
    const footer = ticketElement.querySelector('.ticket-footer').textContent;
    
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>${title}</title>
            <style>
                @page {
                    size: 80mm 80mm;
                    margin: 0;
                }
                
                body {
                    margin: 0;
                    padding: 2mm;
                    width: 80mm;
                    height: 80mm;
                    font-family: 'Arial', sans-serif;
                    background: white;
                }
                
                .ticket {
                    width: 76mm;
                    height: 76mm;
                    border: 0.5mm solid black;
                    padding: 2mm;
                    box-sizing: border-box;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: space-between;
                }
                
                .header-section {
                    text-align: center;
                    width: 100%;
                }
                
                .logo-container {
                    width: 15mm;
                    height: 15mm;
                    border-radius: 50%;
                    overflow: hidden;
                    margin: 0 auto 1mm;
                    border: 0.3mm solid #2c3e50;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: white;
                }
                
                .logo {
                    width: 100%;
                    height: 100%;
                    object-fit: contain;
                    padding: 1mm;
                }
                
                .title {
                    font-size: 3.5mm;
                    font-weight: bold;
                    text-transform: uppercase;
                    margin: 0;
                }
                
                .content-section {
                    width: 100%;
                    flex-grow: 1;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                }
                
                .row {
                    display: flex;
                    justify-content: space-between;
                    padding: 0.5mm 0;
                    border-bottom: 0.2mm dotted #ccc;
                    font-size: 2.8mm;
                }
                
                .row:last-child {
                    border-bottom: none;
                }
                
                .label {
                    font-weight: bold;
                    min-width: 25mm;
                }
                
                .value {
                    text-align: right;
                    flex: 1;
                }
                
                .footer-section {
                    text-align: center;
                    font-size: 2.5mm;
                    line-height: 1.2;
                    padding-top: 1mm;
                    border-top: 0.2mm solid #ccc;
                    width: 100%;
                }
                
                .controls {
                    display: none;
                }
                
                @media screen {
                    .controls {
                        display: block;
                        text-align: center;
                        margin-top: 10mm;
                    }
                    
                    button {
                        padding: 10px 20px;
                        margin: 5px;
                        font-size: 16px;
                    }
                }
            </style>
        </head>
        <body>
            <div class="ticket">
                <div class="header-section">
                    <div class="logo-container">
                        <img src="${logo}" alt="Logo OLIYMPIUS FITNESS" class="logo">
                    </div>
                    <h1 class="title">${header}</h1>
                </div>
                
                <div class="content-section">
                    ${rows.map(row => `
                        <div class="row">
                            <span class="label">${row.label}</span>
                            <span class="value">${row.value}</span>
                        </div>
                    `).join('')}
                </div>
                
                <div class="footer-section">
                    ${footer.replace(/\n/g, '<br>')}
                </div>
            </div>
            
            <div class="controls">
                <button onclick="window.print()">Imprimer</button>
                <button onclick="window.close()">Fermer</button>
            </div>
            
            <script>
                // Auto-impression après 300ms
                setTimeout(() => {
                    window.print();
                }, 300);
            <\/script>
        </body>
        </html>
    `);
    printWindow.document.close();
}

// Sauvegarder les tarifs
function savePricing() {
    defaultPrices['vip-coach'] = parseInt(document.getElementById('vip-coach-price').value);
    defaultPrices['vip-no-coach'] = parseInt(document.getElementById('vip-no-coach-price').value);
    defaultPrices['public-coach'] = parseInt(document.getElementById('public-coach-price').value);
    defaultPrices['public-no-coach'] = parseInt(document.getElementById('public-no-coach-price').value);
    defaultPrices['session-coach'] = parseInt(document.getElementById('session-coach-price').value);
    defaultPrices['session-no-coach'] = parseInt(document.getElementById('session-no-coach-price').value);
    defaultPrices['cardio'] = parseInt(document.getElementById('cardio-session-price').value);
    
    saveData();
    
    alert('Tarifs enregistrés avec succès!');
    
    // Mettre à jour les options d'abonnement dans le formulaire nouvel abonné
    updateSubscriptionOptions();
}

// Mettre à jour les options d'abonnement
function updateSubscriptionOptions() {
    const options = [
        { id: 'vip-coach', price: defaultPrices['vip-coach'], type: 'VIP avec Coach' },
        { id: 'vip-no-coach', price: defaultPrices['vip-no-coach'], type: 'VIP sans Coach' },
        { id: 'public-coach', price: defaultPrices['public-coach'], type: 'Public avec Coach' },
        { id: 'public-no-coach', price: defaultPrices['public-no-coach'], type: 'Public sans Coach' }
    ];
    
    options.forEach(option => {
        const optionElement = document.getElementById(option.id).closest('.subscription-option');
        optionElement.dataset.price = option.price;
        optionElement.dataset.type = option.type;
        
        const priceDisplay = optionElement.querySelector('.option-price-display');
        if (priceDisplay) {
            priceDisplay.textContent = formatPrice(option.price) + ' Ar';
        }
    });
}

// Charger le tableau des membres
function loadMembersTable() {
    const tableBody = document.getElementById('members-table-body');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    members.forEach(member => {
        const now = new Date();
        const expiration = new Date(member.endDate);
        const status = expiration < now ? 'expired' : 'active';
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${member.id}</td>
            <td>
                ${member.photo ? 
                    `<img src="${member.photo}" alt="${member.name}" class="member-photo-table" title="${member.name}">` : 
                    '<div style="width: 50px; height: 50px; background: #f0f0f0; border-radius: 50%; display: flex; align-items: center; justify-content: center;"><i class="fas fa-user" style="color: #999;"></i></div>'
                }
            </td>
            <td>${member.name}</td>
            <td>${member.phone}</td>
            <td>${member.subscriptionType}</td>
            <td>${formatDate(new Date(member.startDate))}</td>
            <td>${formatDate(expiration)}</td>
            <td><span class="status-badge status-${status}">${status === 'active' ? 'Actif' : 'Expiré'}</span></td>
            <td>
                <button class="btn-action btn-view" onclick="viewMember('${member.id}')" title="Voir détails"><i class="fas fa-eye"></i></button>
                <button class="btn-action btn-edit" onclick="editMember('${member.id}')" title="Modifier"><i class="fas fa-edit"></i></button>
                <button class="btn-action btn-delete" onclick="deleteMember('${member.id}')" title="Supprimer"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tableBody.appendChild(row);
    });
}

// Charger le tableau des présences
function loadPresenceTable() {
    const tableBody = document.getElementById('presence-table-body');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    // Filtrer par date (par défaut: dernières 7 jours)
    const startDate = new Date(document.getElementById('start-date').value);
    const endDate = new Date(document.getElementById('end-date').value);
    
    const filteredRecords = presenceRecords.filter(record => {
        const recordDate = new Date(record.timestamp);
        return recordDate >= startDate && recordDate <= endDate;
    });
    
    filteredRecords.forEach(record => {
        const recordDate = new Date(record.timestamp);
        const duration = record.entryType === 'sortie' ? '2h 30min' : '-';
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${formatDate(recordDate)}</td>
            <td>${record.memberId}</td>
            <td>${record.memberName}</td>
            <td>${record.entryType === 'entree' ? 'Entrée' : 'Sortie'}</td>
            <td>${recordDate.toLocaleTimeString('fr-FR')}</td>
            <td>${record.entryType === 'sortie' ? recordDate.toLocaleTimeString('fr-FR') : '-'}</td>
            <td>${duration}</td>
        `;
        tableBody.appendChild(row);
    });
}

// Charger le tableau des paiements
function loadPaymentTable() {
    const tableBody = document.getElementById('payments-table-body');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    // Filtrer par date
    const startDate = new Date(document.getElementById('payment-start-date').value);
    const endDate = new Date(document.getElementById('payment-end-date').value);
    
    const filteredRecords = paymentRecords.filter(record => {
        const recordDate = new Date(record.date);
        return recordDate >= startDate && recordDate <= endDate;
    });
    
    filteredRecords.forEach(record => {
        const recordDate = new Date(record.date);
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${formatDate(recordDate)}</td>
            <td>${record.memberId}</td>
            <td>${record.memberName}</td>
            <td>${record.type}</td>
            <td>${formatPrice(record.amount)} Ar</td>
            <td>${record.paymentMethod}</td>
            <td><span class="status-badge status-active">Complété</span></td>
        `;
        tableBody.appendChild(row);
    });
}

// Filtrer les enregistrements de présence
function filterPresenceRecords() {
    loadPresenceTable();
}

// Filtrer les enregistrements de paiement
function filterPaymentRecords() {
    loadPaymentTable();
    updatePaymentStats();
}

// Mettre à jour les statistiques de paiement
function updatePaymentStats() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    // Paiements aujourd'hui
    const todayPayments = paymentRecords.filter(record => {
        const recordDate = new Date(record.date);
        return recordDate >= today;
    });
    
    const todayTotal = todayPayments.reduce((sum, record) => sum + record.amount, 0);
    document.getElementById('stat-today-payments').textContent = formatPrice(todayTotal) + ' Ar';
    
    // Paiements ce mois
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthPayments = paymentRecords.filter(record => {
        const recordDate = new Date(record.date);
        return recordDate >= firstDayOfMonth;
    });
    
    const monthTotal = monthPayments.reduce((sum, record) => sum + record.amount, 0);
    document.getElementById('stat-month-payments').textContent = formatPrice(monthTotal) + ' Ar';
    
    // Paiements par type
    const cashPayments = paymentRecords.filter(record => record.paymentMethod === 'Espèce');
    const cashTotal = cashPayments.reduce((sum, record) => sum + record.amount, 0);
    document.getElementById('stat-cash-payments').textContent = formatPrice(cashTotal) + ' Ar';
    
    const mvolaPayments = paymentRecords.filter(record => record.paymentMethod === 'M\'Vola');
    const mvolaTotal = mvolaPayments.reduce((sum, record) => sum + record.amount, 0);
    document.getElementById('stat-mvola-payments').textContent = formatPrice(mvolaTotal) + ' Ar';
}

// Mettre à jour le tableau de bord
function updateDashboard() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    // Membres actifs
    const activeMembers = members.filter(member => {
        const expiration = new Date(member.endDate);
        return expiration >= now;
    });
    
    document.getElementById('stat-members').textContent = activeMembers.length;
    
    // Présences aujourd'hui
    const todayPresences = presenceRecords.filter(record => {
        const recordDate = new Date(record.timestamp);
        return recordDate >= today;
    });
    
    document.getElementById('stat-presences').textContent = todayPresences.filter(r => r.entryType === 'entree').length;
    
    // Revenu du mois
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthPayments = paymentRecords.filter(record => {
        const recordDate = new Date(record.date);
        return recordDate >= firstDayOfMonth;
    });
    
    const monthRevenue = monthPayments.reduce((sum, record) => sum + record.amount, 0);
    document.getElementById('stat-revenue').textContent = formatPrice(monthRevenue) + ' Ar';
    
    // Membres expirant cette semaine
    const weekFromNow = new Date(now);
    weekFromNow.setDate(weekFromNow.getDate() + 7);
    
    const expiringMembers = members.filter(member => {
        const expiration = new Date(member.endDate);
        return expiration >= now && expiration <= weekFromNow;
    });
    
    document.getElementById('stat-expiring').textContent = expiringMembers.length;
}

// Rechercher des membres
function searchMembers() {
    const searchTerm = document.getElementById('search-member').value.toLowerCase();
    const tableBody = document.getElementById('members-table-body');
    
    if (!tableBody) return;
    
    const rows = tableBody.getElementsByTagName('tr');
    
    for (let row of rows) {
        const cells = row.getElementsByTagName('td');
        let found = false;
        
        for (let cell of cells) {
            if (cell.textContent.toLowerCase().includes(searchTerm)) {
                found = true;
                break;
            }
        }
        
        row.style.display = found ? '' : 'none';
    }
}

// Exporter les membres en Excel
function exportMembersToExcel() {
    const data = members.map(member => ({
        'ID': member.id,
        'Nom': member.name,
        'Téléphone': member.phone,
        'Facebook': member.facebook || '',
        'Type d\'abonnement': member.subscriptionType,
        'Prix': formatPrice(member.price),
        'Mode de paiement': member.paymentMethod,
        'Date début': formatDate(new Date(member.startDate)),
        'Date fin': formatDate(new Date(member.endDate)),
        'Statut': new Date(member.endDate) < new Date() ? 'Expiré' : 'Actif'
    }));
    
    exportToExcel(data, 'membres-olympius');
}

// Exporter les présences en Excel
function exportPresenceToExcel() {
    const startDate = new Date(document.getElementById('start-date').value);
    const endDate = new Date(document.getElementById('end-date').value);
    
    const filteredRecords = presenceRecords.filter(record => {
        const recordDate = new Date(record.timestamp);
        return recordDate >= startDate && recordDate <= endDate;
    });
    
    const data = filteredRecords.map(record => {
        const recordDate = new Date(record.timestamp);
        return {
            'Date': formatDate(recordDate),
            'ID Membre': record.memberId,
            'Nom': record.memberName,
            'Type d\'entrée': record.entryType === 'entree' ? 'Entrée' : 'Sortie',
            'Heure': recordDate.toLocaleTimeString('fr-FR'),
            'Date complète': recordDate.toLocaleString('fr-FR')
        };
    });
    
    exportToExcel(data, 'presences-olympius');
}

// Exporter les paiements en Excel
function exportPaymentsToExcel() {
    const startDate = new Date(document.getElementById('payment-start-date').value);
    const endDate = new Date(document.getElementById('payment-end-date').value);
    
    const filteredRecords = paymentRecords.filter(record => {
        const recordDate = new Date(record.date);
        return recordDate >= startDate && recordDate <= endDate;
    });
    
    const data = filteredRecords.map(record => {
        const recordDate = new Date(record.date);
        return {
            'Date': formatDate(recordDate),
            'ID Membre': record.memberId,
            'Nom': record.memberName,
            'Type': record.type,
            'Montant': formatPrice(record.amount),
            'Mode de paiement': record.paymentMethod,
            'Statut': record.status,
            'Date complète': recordDate.toLocaleString('fr-FR')
        };
    });
    
    exportToExcel(data, 'paiements-olympius');
}

// Exporter vers Excel (simulation)
function exportToExcel(data, filename) {
    // Dans un environnement réel, vous utiliseriez une bibliothèque comme SheetJS
    // Ceci est une simulation simple
    let csvContent = "data:text/csv;charset=utf-8,";
    
    // En-têtes
    const headers = Object.keys(data[0] || {});
    csvContent += headers.join(";") + "\n";
    
    // Données
    data.forEach(row => {
        const values = headers.map(header => row[header]);
        csvContent += values.join(";") + "\n";
    });
    
    // Téléchargement
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename + ".csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

// Fonctions utilitaires
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function formatPrice(price) {
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function formatDate(date) {
    return date.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

// Fonctions globales pour les boutons d'action
window.viewMember = function(memberId) {
    const member = members.find(m => m.id === memberId);
    if (member) {
        const startDate = formatDate(new Date(member.startDate));
        const endDate = formatDate(new Date(member.endDate));
        
        let details = `Détails du membre:\n\n`;
        details += `ID: ${member.id}\n`;
        details += `Nom: ${member.name}\n`;
        details += `Téléphone: ${member.phone}\n`;
        details += `Facebook: ${member.facebook || 'Non renseigné'}\n`;
        details += `Type d'abonnement: ${member.subscriptionType}\n`;
        details += `Prix: ${formatPrice(member.price)} Ar\n`;
        details += `Mode de paiement: ${member.paymentMethod}\n`;
        details += `Date début: ${startDate}\n`;
        details += `Date fin: ${endDate}\n`;
        details += `Statut: ${new Date(member.endDate) < new Date() ? 'Expiré' : 'Actif'}`;
        
        alert(details);
    }
};

window.editMember = function(memberId) {
    const member = members.find(m => m.id === memberId);
    if (member) {
        // Pour simplifier, nous allons juste permettre la modification du statut
        const newStatus = prompt('Modifier le statut du membre (actif/inactif):', member.status === 'active' ? 'actif' : 'inactif');
        if (newStatus === 'actif') {
            member.status = 'active';
        } else if (newStatus === 'inactif') {
            member.status = 'inactive';
        }
        saveData();
        loadMembersTable();
        updateDashboard();
        alert('Statut mis à jour!');
    }
};

window.deleteMember = function(memberId) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce membre? Cette action est irréversible.')) {
        const memberIndex = members.findIndex(m => m.id === memberId);
        if (memberIndex !== -1) {
            members.splice(memberIndex, 1);
            saveData();
            loadMembersTable();
            updateDashboard();
            alert('Membre supprimé!');
        }
    }
};