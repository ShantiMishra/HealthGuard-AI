/**
 * Profile Module for Health AI Chatbot
 * Handles user profile management, settings, and preferences
 */

document.addEventListener('DOMContentLoaded', function() {
    initializeProfile();
});

/**
 * Initialize profile components
 */
function initializeProfile() {
    // Check authentication
    const currentUser = getCurrentUser();
    if (!currentUser) {
        // Redirect to login if not authenticated
        window.location.href = 'index.html';
        return;
    }
    
    // Initialize components
    setupProfileHeader();
    setupTabNavigation();
    loadUserData();
    setupFormSubmission();
}

/**
 * Setup profile header with user information
 */
function setupProfileHeader() {
    const profileHeader = document.querySelector('.profile-header');
    if (!profileHeader) return;
    
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    // Set user name and email
    const nameElement = profileHeader.querySelector('.profile-name');
    const emailElement = profileHeader.querySelector('.profile-email');
    
    if (nameElement) nameElement.textContent = currentUser.fullName || 'User';
    if (emailElement) emailElement.textContent = currentUser.email || '';
    
    // Set profile image (if available)
    const avatarElement = profileHeader.querySelector('.profile-avatar img');
    if (avatarElement) {
        if (currentUser.profileImage) {
            avatarElement.src = currentUser.profileImage;
        } else {
            // Set initials as avatar if no image available
            const initials = getInitials(currentUser.fullName || 'User');
            const avatarContainer = profileHeader.querySelector('.profile-avatar');
            
            if (avatarContainer) {
                avatarContainer.innerHTML = `<div class="avatar-initials">${initials}</div>`;
            }
        }
    }
}

/**
 * Setup tab navigation
 */
function setupTabNavigation() {
    const tabLinks = document.querySelectorAll('.profile-tabs .tab-link');
    const tabContents = document.querySelectorAll('.tab-content');
    
    if (!tabLinks.length || !tabContents.length) return;
    
    // Add click event to tab links
    tabLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Get target tab
            const targetId = this.getAttribute('data-tab');
            const targetTab = document.getElementById(targetId);
            
            if (!targetTab) return;
            
            // Remove active class from all tabs and contents
            tabLinks.forEach(link => link.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Add active class to selected tab and content
            this.classList.add('active');
            targetTab.classList.add('active');
            
            // Save active tab to localStorage
            localStorage.setItem('activeProfileTab', targetId);
        });
    });
    
    // Restore active tab from localStorage or default to first tab
    const activeTabId = localStorage.getItem('activeProfileTab') || tabLinks[0].getAttribute('data-tab');
    const activeTabLink = document.querySelector(`.tab-link[data-tab="${activeTabId}"]`);
    
    if (activeTabLink) {
        activeTabLink.click();
    } else {
        // Default to first tab if saved tab not found
        tabLinks[0].click();
    }
}

/**
 * Load user data into profile forms
 */
function loadUserData() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    // Personal Information
    setFormValue('fullName', currentUser.fullName);
    setFormValue('email', currentUser.email);
    setFormValue('phone', currentUser.phone);
    setFormValue('dob', currentUser.dob);
    setFormValue('gender', currentUser.gender);
    setFormValue('address', currentUser.address);
    
    // Health Information
    setFormValue('height', currentUser.height);
    setFormValue('weight', currentUser.weight);
    setFormValue('bloodType', currentUser.bloodType);
    setFormValue('allergies', currentUser.allergies);
    setFormValue('conditions', currentUser.conditions);
    setFormValue('medications', currentUser.medications);
    
    // Preferences
    setFormValue('language', currentUser.language || 'en');
    setFormValue('notifications', currentUser.notifications !== false);
    setFormValue('darkMode', currentUser.darkMode === true);
    setFormValue('voiceAssistant', currentUser.voiceAssistant !== false);
    setFormValue('dataSharing', currentUser.dataSharing === true);
    
    // Apply dark mode if enabled
    if (currentUser.darkMode) {
        document.body.classList.add('dark-mode');
    }
}

/**
 * Set form field value based on field type
 * @param {string} fieldId - Form field ID
 * @param {any} value - Value to set
 */
function setFormValue(fieldId, value) {
    const field = document.getElementById(fieldId);
    if (!field) return;
    
    if (field.type === 'checkbox') {
        field.checked = Boolean(value);
    } else {
        field.value = value || '';
    }
}

/**
 * Setup form submission handlers
 */
function setupFormSubmission() {
    // Personal Information Form
    setupFormHandler('personal-info-form', savePersonalInfo);
    
    // Health Information Form
    setupFormHandler('health-info-form', saveHealthInfo);
    
    // Preferences Form
    setupFormHandler('preferences-form', savePreferences);
    
    // Security Form
    setupFormHandler('security-form', saveSecuritySettings);
    
    // Delete Account Button
    const deleteAccountBtn = document.getElementById('delete-account-btn');
    if (deleteAccountBtn) {
        deleteAccountBtn.addEventListener('click', confirmDeleteAccount);
    }
}

/**
 * Setup form submission handler
 * @param {string} formId - Form element ID
 * @param {Function} saveFunction - Function to call on submit
 */
function setupFormHandler(formId, saveFunction) {
    const form = document.getElementById(formId);
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        saveFunction(this);
    });
}

/**
 * Save personal information
 * @param {HTMLFormElement} form - Form element
 */
function savePersonalInfo(form) {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    // Get form data
    const formData = new FormData(form);
    
    // Update user object
    currentUser.fullName = formData.get('fullName');
    currentUser.email = formData.get('email');
    currentUser.phone = formData.get('phone');
    currentUser.dob = formData.get('dob');
    currentUser.gender = formData.get('gender');
    currentUser.address = formData.get('address');
    
    // Save updated user
    saveCurrentUser(currentUser);
    
    // Update UI
    setupProfileHeader();
    showMessage('Personal information updated successfully', 'success');
}

/**
 * Save health information
 * @param {HTMLFormElement} form - Form element
 */
function saveHealthInfo(form) {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    // Get form data
    const formData = new FormData(form);
    
    // Update user object
    currentUser.height = formData.get('height');
    currentUser.weight = formData.get('weight');
    currentUser.bloodType = formData.get('bloodType');
    currentUser.allergies = formData.get('allergies');
    currentUser.conditions = formData.get('conditions');
    currentUser.medications = formData.get('medications');
    
    // Save updated user
    saveCurrentUser(currentUser);
    
    // Show success message
    showMessage('Health information updated successfully', 'success');
}

/**
 * Save user preferences
 * @param {HTMLFormElement} form - Form element
 */
function savePreferences(form) {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    // Get form data
    const language = form.querySelector('#language').value;
    const notifications = form.querySelector('#notifications').checked;
    const darkMode = form.querySelector('#darkMode').checked;
    const voiceAssistant = form.querySelector('#voiceAssistant').checked;
    const dataSharing = form.querySelector('#dataSharing').checked;
    
    // Update user object
    currentUser.language = language;
    currentUser.notifications = notifications;
    currentUser.darkMode = darkMode;
    currentUser.voiceAssistant = voiceAssistant;
    currentUser.dataSharing = dataSharing;
    
    // Save updated user
    saveCurrentUser(currentUser);
    
    // Apply dark mode if changed
    if (darkMode) {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
    
    // Show success message
    showMessage('Preferences updated successfully', 'success');
}

/**
 * Save security settings
 * @param {HTMLFormElement} form - Form element
 */
function saveSecuritySettings(form) {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    // Get form data
    const currentPassword = form.querySelector('#currentPassword').value;
    const newPassword = form.querySelector('#newPassword').value;
    const confirmPassword = form.querySelector('#confirmPassword').value;
    
    // Validate current password (in a real app, this would be done server-side)
    if (currentPassword !== currentUser.password) {
        showMessage('Current password is incorrect', 'error');
        return;
    }
    
    // Validate new password
    if (newPassword.length < 6) {
        showMessage('New password must be at least 6 characters', 'error');
        return;
    }
    
    // Validate password confirmation
    if (newPassword !== confirmPassword) {
        showMessage('New passwords do not match', 'error');
        return;
    }
    
    // Update user object
    currentUser.password = newPassword;
    
    // Save updated user
    saveCurrentUser(currentUser);
    
    // Clear form
    form.reset();
    
    // Show success message
    showMessage('Password updated successfully', 'success');
}

/**
 * Confirm account deletion
 */
function confirmDeleteAccount() {
    // In a real app, this would be a modal confirmation
    const confirmed = confirm('Are you sure you want to delete your account? This action cannot be undone.');
    
    if (confirmed) {
        deleteAccount();
    }
}

/**
 * Delete user account
 */
function deleteAccount() {
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    // Get all users
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Find user index
    const userIndex = users.findIndex(user => user.email === currentUser.email);
    
    if (userIndex !== -1) {
        // Remove user from array
        users.splice(userIndex, 1);
        
        // Save updated users array
        localStorage.setItem('users', JSON.stringify(users));
        
        // Clear current user
        localStorage.removeItem('currentUser');
        
        // Show success message and redirect to login
        alert('Your account has been deleted successfully.');
        window.location.href = 'index.html';
    }
}

/**
 * Get user initials from name
 * @param {string} name - User's full name
 * @returns {string} - User's initials
 */
function getInitials(name) {
    return name
        .split(' ')
        .map(part => part.charAt(0))
        .join('')
        .toUpperCase();
}

/**
 * Save current user to localStorage
 * @param {Object} user - User object to save
 */
function saveCurrentUser(user) {
    // Save to current user
    localStorage.setItem('currentUser', JSON.stringify(user));
    
    // Update in users array
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userIndex = users.findIndex(u => u.email === user.email);
    
    if (userIndex !== -1) {
        users[userIndex] = user;
        localStorage.setItem('users', JSON.stringify(users));
    }
}

/**
 * Get current user from localStorage
 * @returns {Object|null} - User object or null if not logged in
 */
function getCurrentUser() {
    const userJson = localStorage.getItem('currentUser');
    return userJson ? JSON.parse(userJson) : null;
}

/**
 * Show message notification
 * @param {string} message - Message text
 * @param {string} type - Message type (success, error, info)
 */
function showMessage(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    // Add to document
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
 * Toggle password visibility
 * @param {string} inputId - Password input ID
 * @param {string} toggleId - Toggle button ID
 */
function togglePasswordVisibility(inputId, toggleId) {
    const passwordInput = document.getElementById(inputId);
    const toggleButton = document.getElementById(toggleId);
    
    if (!passwordInput || !toggleButton) return;
    
    toggleButton.addEventListener('click', function() {
        // Toggle password visibility
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        
        // Toggle icon
        const icon = this.querySelector('i');
        if (icon) {
            icon.classList.toggle('fa-eye');
            icon.classList.toggle('fa-eye-slash');
        }
    });
}

// Setup password toggles
document.addEventListener('DOMContentLoaded', function() {
    togglePasswordVisibility('currentPassword', 'toggleCurrentPassword');
    togglePasswordVisibility('newPassword', 'toggleNewPassword');
    togglePasswordVisibility('confirmPassword', 'toggleConfirmPassword');
});