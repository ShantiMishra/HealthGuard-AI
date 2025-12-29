/**
 * Consultation Module for HealthGuard AI
 * Handles doctor consultation functionality, specialist search, and appointment scheduling
 */

document.addEventListener('DOMContentLoaded', function() {
    initializeConsultation();
});

/**
 * Initialize consultation components
 */
function initializeConsultation() {
    // Load user data
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    // Initialize components
    loadAIRecommendation();
    setupSpecialistSearch();
    loadSpecialists();
    loadConsultations();
}

/**
 * Load AI recommendation for consultation
 */
function loadAIRecommendation() {
    const recommendationContainer = document.querySelector('.recommendation-content');
    if (!recommendationContainer) return;
    
    // In a real app, this would be from an AI service
    // For demo, we'll use a mock recommendation
    const recommendation = {
        text: 'Based on your recent health data and symptoms, I recommend consulting with a cardiologist for a comprehensive evaluation. Your heart rate patterns show some irregularities that should be examined by a specialist.',
        action: 'Find a Cardiologist',
        urgency: 'Medium',
        confidence: '85%'
    };
    
    // Update UI with recommendation
    recommendationContainer.innerHTML = `
        <div class="ai-recommendation-header">
            <i class="fas fa-robot"></i>
            <h4>AI Health Recommendation</h4>
            <span class="confidence-badge">${recommendation.confidence} confidence</span>
        </div>
        <p>${recommendation.text}</p>
        <div class="recommendation-meta">
            <span class="urgency-indicator ${recommendation.urgency.toLowerCase()}">
                <i class="fas fa-exclamation-circle"></i> ${recommendation.urgency} Urgency
            </span>
        </div>
        <button class="btn btn-primary" id="recommendation-action">
            <i class="fas fa-user-md"></i> ${recommendation.action}
        </button>
    `;
    
    // Add event listener to action button
    document.getElementById('recommendation-action').addEventListener('click', function() {
        // Set specialty filter to Cardiology
        const specialtySelect = document.getElementById('specialty');
        if (specialtySelect) {
            specialtySelect.value = 'Cardiology';
            // Trigger search
            document.getElementById('search-btn').click();
            // Scroll to specialists section
            document.querySelector('.specialist-section').scrollIntoView({ behavior: 'smooth' });
        }
    });
}

/**
 * Setup specialist search functionality
 */
function setupSpecialistSearch() {
    const searchButton = document.getElementById('search-btn');
    if (!searchButton) return;
    
    searchButton.addEventListener('click', function() {
        const specialty = document.getElementById('specialty').value;
        const location = document.getElementById('location').value;
        const availability = document.getElementById('availability').value;
        
        // Filter specialists based on criteria
        filterSpecialists(specialty, location, availability);
    });
}

/**
 * Filter specialists based on search criteria
 * @param {string} specialty - Selected specialty
 * @param {string} location - Selected location
 * @param {string} availability - Selected availability
 */
function filterSpecialists(specialty, location, availability) {
    // Get all specialist cards
    const specialistCards = document.querySelectorAll('.specialist-card');
    
    // Show loading state
    const specialistsList = document.querySelector('.specialists-list');
    specialistsList.innerHTML = '<div class="loading"><i class="fas fa-spinner fa-spin"></i> Searching for specialists...</div>';
    
    // In a real app, this would be an API call to search specialists
    // For demo purposes, we'll simulate search with a timeout
    setTimeout(() => {
        // Clear loading state
        specialistsList.innerHTML = '';
        
        // Load filtered specialists
        loadSpecialists(specialty, location, availability);
    }, 1000);
}

/**
 * Load specialists based on filters
 * @param {string} specialty - Filter by specialty
 * @param {string} location - Filter by location
 * @param {string} availability - Filter by availability
 */
function loadSpecialists(specialty = '', location = '', availability = '') {
    const specialistsList = document.querySelector('.specialists-list');
    if (!specialistsList) return;
    
    // In a real app, this would be from an API
    // For demo, we'll use mock data
    const specialists = getMockSpecialists();
    
    // Filter specialists based on criteria
    let filteredSpecialists = specialists;
    
    if (specialty) {
        filteredSpecialists = filteredSpecialists.filter(s => s.specialty === specialty);
    }
    
    if (location) {
        filteredSpecialists = filteredSpecialists.filter(s => s.location === location);
    }
    
    if (availability === 'available') {
        filteredSpecialists = filteredSpecialists.filter(s => s.isAvailable);
    }
    
    // Clear container
    specialistsList.innerHTML = '';
    
    // Show message if no specialists found
    if (filteredSpecialists.length === 0) {
        specialistsList.innerHTML = '<p class="no-results">No specialists found matching your criteria. Please try different filters.</p>';
        return;
    }
    
    // Add specialist cards
    filteredSpecialists.forEach(specialist => {
        const specialistCard = document.createElement('div');
        specialistCard.className = 'specialist-card';
        specialistCard.innerHTML = `
            <div class="specialist-image">
                <img src="${specialist.image || 'https://via.placeholder.com/300x150?text=Doctor'}" alt="${specialist.name}">
                <div class="specialist-availability ${specialist.isAvailable ? 'available' : ''}">
                    ${specialist.isAvailable ? 'Available Today' : 'Next Available: ' + specialist.nextAvailable}
                </div>
            </div>
            <div class="specialist-info">
                <h4>${specialist.name}</h4>
                <p class="specialist-title">${specialist.specialty}</p>
                <div class="specialist-rating">
                    ${'★'.repeat(specialist.rating)}${'☆'.repeat(5 - specialist.rating)}
                    <span>(${specialist.reviewCount} reviews)</span>
                </div>
                <div class="specialist-experience">
                    <i class="fas fa-briefcase"></i> ${specialist.experience} years experience
                </div>
                <div class="specialist-actions">
                    <button class="btn btn-primary book-btn" data-id="${specialist.id}">
                        <i class="fas fa-calendar-check"></i> Book Consultation
                    </button>
                    <button class="btn btn-outline-primary view-profile-btn" data-id="${specialist.id}">
                        <i class="fas fa-user-md"></i> View Profile
                    </button>
                </div>
            </div>
        `;
        
        specialistsList.appendChild(specialistCard);
    });
    
    // Add event listeners to buttons
    document.querySelectorAll('.book-btn').forEach(button => {
        button.addEventListener('click', function() {
            const specialistId = this.getAttribute('data-id');
            bookConsultation(specialistId);
        });
    });
    
    document.querySelectorAll('.view-profile-btn').forEach(button => {
        button.addEventListener('click', function() {
            const specialistId = this.getAttribute('data-id');
            viewSpecialistProfile(specialistId);
        });
    });
}

/**
 * Book consultation with specialist
 * @param {string} specialistId - ID of selected specialist
 */
function bookConsultation(specialistId) {
    // Find specialist in mock data
    const specialists = getMockSpecialists();
    const specialist = specialists.find(s => s.id === specialistId);
    
    if (!specialist) return;
    
    // In a real app, this would open a booking modal or redirect to booking page
    // For demo, we'll show a confirmation message
    showMessage(`Consultation request sent to Dr. ${specialist.name}. You will receive a confirmation shortly.`, 'success');
    
    // Add to upcoming consultations
    addConsultation(specialist);
    
    // Refresh consultations list
    loadConsultations();
    
    // Scroll to upcoming consultations
    document.querySelector('.upcoming-consultations').scrollIntoView({ behavior: 'smooth' });
}

/**
 * View specialist profile
 * @param {string} specialistId - ID of selected specialist
 */
function viewSpecialistProfile(specialistId) {
    // Find specialist in mock data
    const specialists = getMockSpecialists();
    const specialist = specialists.find(s => s.id === specialistId);
    
    if (!specialist) return;
    
    // In a real app, this would open a modal or redirect to profile page
    // For demo, we'll show a modal with the doctor's profile
    const profileModal = document.createElement('div');
    profileModal.className = 'modal doctor-profile-modal';
    profileModal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h3>Dr. ${specialist.name}</h3>
                <button class="close-modal">&times;</button>
            </div>
            <div class="modal-body">
                <div class="doctor-profile-header">
                    <img src="${specialist.image}" alt="Dr. ${specialist.name}" class="doctor-profile-image">
                    <div class="doctor-profile-info">
                        <h4>${specialist.specialty}</h4>
                        <div class="doctor-rating">
                            ${'★'.repeat(specialist.rating)}${'☆'.repeat(5 - specialist.rating)}
                            <span>(${specialist.reviewCount} reviews)</span>
                        </div>
                        <p><i class="fas fa-hospital"></i> ${specialist.hospital}</p>
                        <p><i class="fas fa-graduation-cap"></i> ${specialist.education}</p>
                        <p><i class="fas fa-language"></i> ${specialist.languages.join(', ')}</p>
                    </div>
                </div>
                <div class="doctor-specialties">
                    <h5>Specialties</h5>
                    <ul>
                        ${specialist.specialties.map(s => `<li>${s}</li>`).join('')}
                    </ul>
                </div>
                <div class="doctor-availability">
                    <h5>Availability</h5>
                    <p>${specialist.isAvailable ? 'Available Today' : 'Next Available: ' + specialist.nextAvailable}</p>
                </div>
                <div class="doctor-actions">
                    <button class="btn btn-primary book-appointment-btn">
                        <i class="fas fa-calendar-check"></i> Book Appointment
                    </button>
                    <button class="btn btn-outline-primary send-message-btn">
                        <i class="fas fa-comment-medical"></i> Send Message
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(profileModal);
    
    // Add event listeners
    profileModal.querySelector('.close-modal').addEventListener('click', function() {
        profileModal.remove();
    });
    
    profileModal.querySelector('.book-appointment-btn').addEventListener('click', function() {
        profileModal.remove();
        bookConsultation(specialist.id);
    });
    
    profileModal.querySelector('.send-message-btn').addEventListener('click', function() {
        profileModal.remove();
        showMessage('Messaging feature will be available soon!', 'info');
    });
}

/**
 * Add new consultation to localStorage
 * @param {Object} specialist - Specialist object
 */
function addConsultation(specialist) {
    // Get existing consultations or initialize empty array
    const consultations = JSON.parse(localStorage.getItem('consultations') || '[]');
    
    // Create new consultation
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(9 + Math.floor(Math.random() * 8), 0, 0, 0); // Random time between 9 AM and 5 PM
    
    const newConsultation = {
        id: Date.now().toString(),
        specialistId: specialist.id,
        specialistName: specialist.name,
        specialty: specialist.specialty,
        date: tomorrow.toISOString(),
        type: Math.random() > 0.5 ? 'Video Call' : 'In-person',
        status: 'Scheduled'
    };
    
    // Add to consultations array
    consultations.push(newConsultation);
    
    // Save to localStorage
    localStorage.setItem('consultations', JSON.stringify(consultations));
}

/**
 * Load consultations from localStorage
 */
function loadConsultations() {
    const upcomingContainer = document.querySelector('.upcoming-consultations .consultation-list');
    const historyContainer = document.querySelector('.consultation-history .consultation-list');
    
    if (!upcomingContainer || !historyContainer) return;
    
    // Clear containers
    upcomingContainer.innerHTML = '';
    historyContainer.innerHTML = '';
    
    // Get consultations from localStorage
    const consultations = JSON.parse(localStorage.getItem('consultations') || '[]');
    
    // Sort by date
    consultations.sort((a, b) => new Date(a.date) - new Date(b.date));
    
    // Current date for comparison
    const now = new Date();
    
    // Filter upcoming and past consultations
    const upcoming = consultations.filter(c => new Date(c.date) > now);
    const past = consultations.filter(c => new Date(c.date) <= now);
    
    // Show message if no upcoming consultations
    if (upcoming.length === 0) {
        upcomingContainer.innerHTML = '<p class="no-consultations">No upcoming consultations scheduled.</p>';
    } else {
        // Add upcoming consultations
        upcoming.forEach(consultation => {
            const consultationItem = createConsultationItem(consultation, false);
            upcomingContainer.appendChild(consultationItem);
        });
    }
    
    // Show message if no past consultations
    if (past.length === 0) {
        historyContainer.innerHTML = '<p class="no-consultations">No past consultations.</p>';
    } else {
        // Add past consultations (most recent first)
        past.reverse().forEach(consultation => {
            const consultationItem = createConsultationItem(consultation, true);
            historyContainer.appendChild(consultationItem);
        });
    }
}

/**
 * Create consultation item element
 * @param {Object} consultation - Consultation object
 * @param {boolean} isPast - Whether this is a past consultation
 * @returns {HTMLElement} - Consultation item element
 */
function createConsultationItem(consultation, isPast) {
    const consultationDate = new Date(consultation.date);
    
    const item = document.createElement('div');
    item.className = `consultation-item ${isPast ? 'past' : ''}`;
    
    // Format date
    const dateOptions = { weekday: 'short', month: 'short', day: 'numeric' };
    const timeOptions = { hour: 'numeric', minute: '2-digit', hour12: true };
    const formattedDate = consultationDate.toLocaleDateString('en-US', dateOptions);
    const formattedTime = consultationDate.toLocaleTimeString('en-US', timeOptions);
    
    item.innerHTML = `
        <div class="consultation-time">
            <div class="date">${formattedDate}</div>
            <div class="time">${formattedTime}</div>
        </div>
        <div class="consultation-details">
            <h4>Dr. ${consultation.specialistName}</h4>
            <p>${consultation.specialty}</p>
            <div class="consultation-type">
                <i class="fas ${consultation.type === 'Video Call' ? 'fa-video' : 'fa-hospital'}"></i>
                ${consultation.type}
            </div>
        </div>
        <div class="consultation-actions">
            ${isPast ? `
                <button class="btn btn-sm btn-outline-primary">
                    <i class="fas fa-file-medical-alt"></i> View Summary
                </button>
            ` : `
                <button class="btn btn-sm btn-primary join-btn" ${consultationDate.getTime() - now.getTime() > 5 * 60 * 1000 ? 'disabled' : ''}>
                    <i class="fas ${consultation.type === 'Video Call' ? 'fa-video' : 'fa-hospital'}"></i> 
                    ${consultation.type === 'Video Call' ? 'Join Call' : 'Check In'}
                </button>
                <button class="btn btn-sm btn-outline-danger cancel-btn" data-id="${consultation.id}">
                    <i class="fas fa-times"></i> Cancel
                </button>
            `}
        </div>
    `;
    
    // Add event listeners for buttons
    if (!isPast) {
        const cancelBtn = item.querySelector('.cancel-btn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', function() {
                const consultationId = this.getAttribute('data-id');
                cancelConsultation(consultationId);
            });
        }
    }
    
    return item;
}

/**
 * Cancel consultation
 * @param {string} consultationId - ID of consultation to cancel
 */
function cancelConsultation(consultationId) {
    // Get consultations from localStorage
    const consultations = JSON.parse(localStorage.getItem('consultations') || '[]');
    
    // Find consultation index
    const index = consultations.findIndex(c => c.id === consultationId);
    
    if (index === -1) return;
    
    // Remove consultation
    consultations.splice(index, 1);
    
    // Save to localStorage
    localStorage.setItem('consultations', JSON.stringify(consultations));
    
    // Refresh consultations list
    loadConsultations();
    
    // Show message
    showMessage('Consultation cancelled successfully.', 'info');
}

/**
 * Get mock specialists data
 * @returns {Array} - Array of specialist objects
 */
function getMockSpecialists() {
    return [
        {
            id: 'spec1',
            name: 'Dr. Sarah Johnson',
            specialty: 'Cardiology',
            image: 'https://via.placeholder.com/300x150?text=Dr.+Johnson',
            rating: 5,
            reviewCount: 127,
            experience: 15,
            isAvailable: true,
            nextAvailable: 'Today',
            location: 'New York',
            hospital: 'NY Heart Center',
            education: 'Harvard Medical School',
            languages: ['English', 'Spanish'],
            specialties: ['Interventional Cardiology', 'Heart Failure']
        },
        {
            id: 'spec2',
            name: 'Dr. Michael Chen',
            specialty: 'Neurology',
            image: 'https://via.placeholder.com/300x150?text=Dr.+Chen',
            rating: 4,
            reviewCount: 98,
            experience: 12,
            isAvailable: false,
            nextAvailable: 'Tomorrow',
            location: 'San Francisco',
            hospital: 'SF Medical Center',
            education: 'Stanford University',
            languages: ['English', 'Mandarin'],
            specialties: ['Stroke', 'Epilepsy']
        },
        {
            id: 'spec3',
            name: 'Dr. Emily Rodriguez',
            specialty: 'Dermatology',
            image: 'https://via.placeholder.com/300x150?text=Dr.+Rodriguez',
            rating: 5,
            reviewCount: 156,
            experience: 10,
            isAvailable: true,
            nextAvailable: 'Today',
            location: 'Los Angeles',
            hospital: 'LA Skin Institute',
            education: 'UCLA Medical School',
            languages: ['English', 'Spanish'],
            specialties: ['Cosmetic Dermatology', 'Skin Cancer']
        },
        {
            id: 'spec4',
            name: 'Dr. James Wilson',
            specialty: 'Cardiology',
            image: 'https://via.placeholder.com/300x150?text=Dr.+Wilson',
            rating: 4,
            reviewCount: 87,
            experience: 8,
            isAvailable: false,
            nextAvailable: 'In 3 days',
            location: 'Chicago',
            hospital: 'Chicago Heart Institute',
            education: 'Johns Hopkins University',
            languages: ['English'],
            specialties: ['Preventive Cardiology', 'Echocardiography']
        },
        {
            id: 'spec5',
            name: 'Dr. Lisa Patel',
            specialty: 'Endocrinology',
            image: 'https://via.placeholder.com/300x150?text=Dr.+Patel',
            rating: 5,
            reviewCount: 112,
            experience: 14,
            isAvailable: true,
            nextAvailable: 'Today',
            location: 'Boston',
            hospital: 'Boston Medical Center',
            education: 'Yale School of Medicine',
            languages: ['English', 'Hindi', 'Gujarati'],
            specialties: ['Diabetes', 'Thyroid Disorders']
        },
        {
            id: 'spec6',
            name: 'Dr. Robert Kim',
            specialty: 'Orthopedics',
            image: 'https://via.placeholder.com/300x150?text=Dr.+Kim',
            rating: 4,
            reviewCount: 78,
            experience: 11,
            isAvailable: true,
            nextAvailable: 'Today',
            location: 'Seattle',
            hospital: 'Seattle Orthopedic Center',
            education: 'University of Washington',
            languages: ['English', 'Korean'],
            specialties: ['Sports Medicine', 'Joint Replacement']
        }
    ];
}

/**
 * Show message notification
 * @param {string} message - Message text
 * @param {string} type - Message type (info, error, success)
 */
function showMessage(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.classList.add('fade-out');
        setTimeout(() => {
            notification.remove();
        }, 500);
    }, 3000);
}

/**
 * Get current user from localStorage (defined in auth.js)
 * @returns {Object|null} User object or null if not logged in
 */
function getCurrentUser() {
    const userJson = localStorage.getItem('currentUser');
    return userJson ? JSON.parse(userJson) : null;
}

// Initialize date variable for consultation item creation
const now = new Date();