/**
 * Authentication Module for Health AI Chatbot
 * Handles user login, signup, session management, and authentication state
 */

// Check if user is logged in on page load
document.addEventListener('DOMContentLoaded', function() {
    checkAuthState();
});

/**
 * Check authentication state and redirect if necessary
 */
function checkAuthState() {
    const currentUser = getCurrentUser();
    const isLoginPage = window.location.pathname.includes('index.html') || window.location.pathname.endsWith('/');
    const isSignupPage = window.location.pathname.includes('signup.html');
    
    // If on login/signup page but already logged in, redirect to dashboard
    if ((isLoginPage || isSignupPage) && currentUser) {
        window.location.href = 'dashboard.html';
        return;
    }
    
    // If on protected page but not logged in, redirect to login
    if (!isLoginPage && !isSignupPage && !currentUser) {
        window.location.href = 'index.html';
        return;
    }
    
    // Update UI with user info if logged in
    if (currentUser) {
        updateUserUI(currentUser);
    }
}

/**
 * Get current user from localStorage
 * @returns {Object|null} User object or null if not logged in
 */
function getCurrentUser() {
    const userJson = localStorage.getItem('currentUser');
    return userJson ? JSON.parse(userJson) : null;
}

/**
 * Update UI elements with user information
 * @param {Object} user - The current user object
 */
function updateUserUI(user) {
    // Update user name in sidebar
    const userNameElements = document.querySelectorAll('.user-name');
    userNameElements.forEach(element => {
        element.textContent = user.fullName || user.email;
    });
    
    // Update user initial in avatar
    const userInitialElements = document.querySelectorAll('.user-initial');
    userInitialElements.forEach(element => {
        const initial = user.fullName ? user.fullName.charAt(0).toUpperCase() : user.email.charAt(0).toUpperCase();
        element.textContent = initial;
    });
    
    // Update profile specific elements if on profile page
    if (window.location.pathname.includes('profile.html')) {
        const profileNameElement = document.getElementById('profile-full-name');
        const profileEmailElement = document.getElementById('profile-email');
        
        if (profileNameElement) profileNameElement.textContent = user.fullName || 'User';
        if (profileEmailElement) profileEmailElement.textContent = user.email || '';
        
        // Fill form fields
        const fullNameInput = document.getElementById('full-name');
        const emailInput = document.getElementById('email');
        const ageInput = document.getElementById('age');
        const genderSelect = document.getElementById('gender');
        
        if (fullNameInput) fullNameInput.value = user.fullName || '';
        if (emailInput) emailInput.value = user.email || '';
        if (ageInput) ageInput.value = user.age || '';
        if (genderSelect && user.gender) genderSelect.value = user.gender;
    }
}

/**
 * Handle login form submission
 * @param {Event} event - Form submit event
 */
function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('remember-me').checked;
    
    // Simple validation
    if (!email || !password) {
        showMessage('Please enter both email and password', 'error');
        return;
    }
    
    // In a real app, this would be an API call to authenticate
    // For demo purposes, we'll simulate login with localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        // Create a sanitized user object (without password) for session
        const sessionUser = { ...user };
        delete sessionUser.password;
        
        // Store in localStorage
        localStorage.setItem('currentUser', JSON.stringify(sessionUser));
        
        // Redirect to dashboard
        window.location.href = 'dashboard.html';
    } else {
        showMessage('Invalid email or password', 'error');
    }
}

/**
 * Handle signup form submission
 * @param {Event} event - Form submit event
 */
function handleSignup(event) {
    event.preventDefault();
    
    const fullName = document.getElementById('full-name').value;
    const email = document.getElementById('email').value;
    const age = document.getElementById('age').value;
    const gender = document.getElementById('gender').value;
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm-password').value;
    
    // Simple validation
    if (!fullName || !email || !age || !gender || !password) {
        showMessage('Please fill in all required fields', 'error');
        return;
    }
    
    if (password !== confirmPassword) {
        showMessage('Passwords do not match', 'error');
        return;
    }
    
    // In a real app, this would be an API call to register
    // For demo purposes, we'll use localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Check if email already exists
    if (users.some(user => user.email === email)) {
        showMessage('Email already registered', 'error');
        return;
    }
    
    // Create new user
    const newUser = {
        id: Date.now().toString(),
        fullName,
        email,
        age,
        gender,
        password,
        createdAt: new Date().toISOString()
    };
    
    // Add to users array
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Create a sanitized user object (without password) for session
    const sessionUser = { ...newUser };
    delete sessionUser.password;
    
    // Store in localStorage and redirect
    localStorage.setItem('currentUser', JSON.stringify(sessionUser));
    window.location.href = 'dashboard.html';
}

/**
 * Handle user logout
 */
function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

/**
 * Show message to user
 * @param {string} message - Message text
 * @param {string} type - Message type (success, error, info)
 */
function showMessage(message, type = 'info') {
    const messageContainer = document.getElementById('message-container');
    
    if (!messageContainer) {
        // Create message container if it doesn't exist
        const container = document.createElement('div');
        container.id = 'message-container';
        container.style.position = 'fixed';
        container.style.top = '20px';
        container.style.right = '20px';
        container.style.zIndex = '1000';
        document.body.appendChild(container);
    }
    
    const messageElement = document.createElement('div');
    messageElement.className = `message message-${type}`;
    messageElement.innerHTML = `
        <div class="message-content">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
            <span>${message}</span>
        </div>
        <button class="message-close"><i class="fas fa-times"></i></button>
    `;
    
    // Style the message
    messageElement.style.backgroundColor = type === 'success' ? '#d4edda' : type === 'error' ? '#f8d7da' : '#d1ecf1';
    messageElement.style.color = type === 'success' ? '#155724' : type === 'error' ? '#721c24' : '#0c5460';
    messageElement.style.padding = '12px 20px';
    messageElement.style.borderRadius = '4px';
    messageElement.style.marginBottom = '10px';
    messageElement.style.boxShadow = '0 2px 5px rgba(0,0,0,0.1)';
    messageElement.style.display = 'flex';
    messageElement.style.justifyContent = 'space-between';
    messageElement.style.alignItems = 'center';
    messageElement.style.transition = 'all 0.3s ease';
    
    // Add to container
    document.getElementById('message-container').appendChild(messageElement);
    
    // Add close button functionality
    const closeButton = messageElement.querySelector('.message-close');
    closeButton.addEventListener('click', () => {
        messageElement.style.opacity = '0';
        setTimeout(() => {
            messageElement.remove();
        }, 300);
    });
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (messageElement.parentNode) {
            messageElement.style.opacity = '0';
            setTimeout(() => {
                if (messageElement.parentNode) {
                    messageElement.remove();
                }
            }, 300);
        }
    }, 5000);
}

// Add event listeners to forms if they exist
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        signupForm.addEventListener('submit', handleSignup);
    }
    
    const logoutButtons = document.querySelectorAll('.logout-btn');
    logoutButtons.forEach(button => {
        button.addEventListener('click', logout);
    });
});