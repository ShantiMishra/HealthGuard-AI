/**
 * Dashboard Module for HealthGuard AI
 * Handles dashboard functionality, health data visualization, and AI recommendations
 */

document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
});

/**
 * Initialize dashboard components
 */
function initializeDashboard() {
    // Load user data
    const currentUser = getCurrentUser();
    if (!currentUser) {
        console.error('No user found in localStorage');
        return;
    }
    
    console.log('Current user:', currentUser);
    
    // Update user info in the header
    updateUserInfo(currentUser);
    
    // Initialize components
    loadHealthSummary(currentUser);
    loadAIRecommendations(currentUser);
    initializeHealthTrends();
    setupQuickActions();
}

/**
 * Load health summary data
 * @param {Object} user - Current user object
 */
function loadHealthSummary(user) {
    // In a real app, this would fetch data from an API
    // For demo, we'll use mock data
    const healthData = getMockHealthData(user);
    
    // Update health cards with data
    const healthCards = document.querySelectorAll('.health-card');
    
    healthCards.forEach(card => {
        const type = card.getAttribute('data-type');
        if (!type) return;
        
        const valueElement = card.querySelector('.card-value');
        const statusElement = card.querySelector('.card-status');
        
        if (valueElement && statusElement) {
            switch(type) {
                case 'heart':
                    valueElement.textContent = `${healthData.heartRate} BPM`;
                    updateStatusElement(statusElement, healthData.heartRate, 60, 100);
                    break;
                case 'bmi':
                    valueElement.textContent = healthData.bmi;
                    updateStatusElement(statusElement, healthData.bmi, 18.5, 24.9);
                    break;
                case 'activity':
                    valueElement.textContent = `${healthData.steps.toLocaleString()} steps`;
                    updateStatusElement(statusElement, healthData.steps, 7500, 10000);
                    break;
                case 'sleep':
                    valueElement.textContent = `${healthData.sleepHours} hours`;
                    updateStatusElement(statusElement, healthData.sleepHours, 7, 9);
                    break;
            }
        }
    });
}

/**
 * Update status element based on value and thresholds
 * @param {HTMLElement} element - Status element
 * @param {number} value - Current value
 * @param {number} min - Minimum normal threshold
 * @param {number} max - Maximum normal threshold
 */
function updateStatusElement(element, value, min, max) {
    // Remove existing status classes
    element.classList.remove('normal', 'warning', 'danger');
    
    // Determine status based on thresholds
    if (value < min) {
        element.classList.add('warning');
        element.textContent = 'Below Target';
    } else if (value > max) {
        element.classList.add('warning');
        element.textContent = 'Above Target';
    } else {
        element.classList.add('normal');
        element.textContent = 'Normal';
    }
}

/**
 * Update progress bar value
 * @param {string} id - Progress bar element ID
 * @param {number} percentage - Percentage value (0-100)
 */
function updateProgressBar(id, percentage) {
    const progressBar = document.getElementById(id);
    if (!progressBar) return;
    
    // Clamp percentage between 0-100
    const clampedPercentage = Math.min(Math.max(percentage, 0), 100);
    progressBar.style.width = `${clampedPercentage}%`;
    
    // Change color based on percentage
    if (clampedPercentage < 30) {
        progressBar.style.backgroundColor = '#dc3545'; // Danger
    } else if (clampedPercentage < 70) {
        progressBar.style.backgroundColor = '#ffc107'; // Warning
    } else {
        progressBar.style.backgroundColor = '#28a745'; // Success
    }
}

/**
 * Load AI recommendations
 * @param {Object} user - Current user object
 */
function loadAIRecommendations(user) {
    // In a real app, this would be from an AI service
    // For demo, we'll use mock recommendations
    const recommendations = getMockRecommendations(user);
    
    const recommendationsContainer = document.querySelector('.ai-recommendations');
    if (!recommendationsContainer) return;
    
    // Clear existing recommendations except the heading
    const heading = recommendationsContainer.querySelector('h3');
    recommendationsContainer.innerHTML = '';
    if (heading) {
        recommendationsContainer.appendChild(heading);
    } else {
        const newHeading = document.createElement('h3');
        newHeading.innerHTML = '<i class="fas fa-brain"></i> AI Health Recommendations';
        recommendationsContainer.appendChild(newHeading);
    }
    
    // Add recommendations to the container
    recommendations.forEach(recommendation => {
        // Map priority to CSS class
        const priorityClass = recommendation.priority === 'high' ? 'danger' : 
                             recommendation.priority === 'medium' ? 'warning' : 
                             recommendation.priority === 'low' ? 'positive' : 
                             recommendation.priority; // Keep original if not mapped
                             
        const recommendationCard = document.createElement('div');
        recommendationCard.className = `recommendation-card ${priorityClass}`;
        recommendationCard.innerHTML = `
            <div class="recommendation-icon">
                <i class="${recommendation.icon}"></i>
            </div>
            <div class="recommendation-content">
                <h4>${recommendation.title}</h4>
                <p>${recommendation.description}</p>
                <button class="recommendation-action" data-type="${recommendation.type}">
                    ${recommendation.action}
                </button>
            </div>
        `;
        recommendationsContainer.appendChild(recommendationCard);
        
        // Add event listener to the action button
        const actionButton = recommendationCard.querySelector('.recommendation-action');
        if (actionButton) {
            actionButton.addEventListener('click', function() {
                handleRecommendationAction(recommendation);
            });
        }
    });
}

/**
 * Handle recommendation action button click
 * @param {Object} recommendation - Recommendation object
 */
function handleRecommendationAction(recommendation) {
    // In a real app, this would perform different actions based on the recommendation type
    // For demo, we'll show a notification and perform basic actions
    showNotification(`Action taken for: ${recommendation.title}`);
    
    // Example actions based on recommendation type
    switch (recommendation.type) {
        case 'sleep':
            console.log('Navigate to sleep tracking');
            break;
        case 'heart':
            window.location.href = 'consultation.html';
            break;
        case 'activity':
            console.log('Navigate to activity tracking');
            break;
        case 'nutrition':
            console.log('Navigate to nutrition tracking');
            break;
        default:
            console.log('Default recommendation action');
    }
}

/**
 * Initialize health trends chart
 */
function initializeHealthTrends() {
    const ctx = document.getElementById('healthTrendChart');
    if (!ctx) return;
    
    // Sample data for the chart
    const data = {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        datasets: [
            {
                label: 'Steps',
                data: [7500, 5900, 8100, 8600, 7400, 9200, 8500],
                borderColor: '#4A6BFF',
                backgroundColor: 'rgba(74, 107, 255, 0.1)',
                borderWidth: 2,
                tension: 0.4,
                fill: true
            },
            {
                label: 'Sleep (hours)',
                data: [6.5, 7.2, 6.8, 7.5, 6.2, 8.1, 7.8],
                borderColor: '#6C757D',
                backgroundColor: 'rgba(108, 117, 125, 0.1)',
                borderWidth: 2,
                tension: 0.4,
                fill: true,
                yAxisID: 'y1'
            },
            {
                label: 'Heart Rate',
                data: [72, 75, 68, 70, 74, 71, 73],
                borderColor: '#DC3545',
                backgroundColor: 'rgba(220, 53, 69, 0.1)',
                borderWidth: 2,
                tension: 0.4,
                fill: false,
                yAxisID: 'y2'
            }
        ]
    };
    
    // Chart configuration
    const config = {
        type: 'line',
        data: data,
        options: {
            responsive: true,
            interaction: {
                mode: 'index',
                intersect: false,
            },
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        usePointStyle: true,
                        boxWidth: 6
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    titleColor: '#333',
                    bodyColor: '#666',
                    borderColor: '#ddd',
                    borderWidth: 1,
                    cornerRadius: 4,
                    displayColors: true,
                    boxPadding: 4
                }
            },
            scales: {
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: {
                        display: true,
                        text: 'Steps'
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: {
                        display: true,
                        text: 'Sleep (hours)'
                    },
                    grid: {
                        drawOnChartArea: false
                    },
                    min: 0,
                    max: 12
                },
                y2: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: {
                        display: true,
                        text: 'Heart Rate (BPM)'
                    },
                    grid: {
                        drawOnChartArea: false
                    },
                    min: 50,
                    max: 100
                },
                x: {
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                }
            }
        }
    };
    
    // Create the chart
    new Chart(ctx, config);
}

/**
 * Setup quick action buttons
 */
function setupQuickActions() {
    const actionButtons = document.querySelectorAll('.action-button');
    
    // Add hover effects and click tracking
    actionButtons.forEach(button => {
        button.addEventListener('mouseenter', function() {
            this.classList.add('action-hover');
        });
        
        button.addEventListener('mouseleave', function() {
            this.classList.remove('action-hover');
        });
        
        button.addEventListener('click', function() {
            // Track user engagement in a real app
            console.log('Quick action clicked:', this.querySelector('span').textContent);
        });
    });
    
    // Add logout functionality
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            // Clear user session
            localStorage.removeItem('currentUser');
            // Redirect to login page
            window.location.href = 'index.html';
        });
    }
}

/**
 * Get mock health data for demo purposes
 * @param {Object} user - Current user object
 * @returns {Object} Mock health data
 */
function getMockHealthData(user) {
    return {
        steps: Math.floor(Math.random() * 5000) + 5000, // 5000-10000 steps
        calories: Math.floor(Math.random() * 1000) + 1500, // 1500-2500 calories
        heartRate: Math.floor(Math.random() * 20) + 65, // 65-85 bpm
        sleepHours: parseFloat((Math.random() * 3 + 5).toFixed(1)), // 5-8 hours
        bmi: parseFloat((Math.random() * 7 + 19).toFixed(1)) // 19-26 BMI
    };
}

/**
 * Get mock AI recommendations for demo purposes
 * @param {Object} user - Current user object
 * @returns {Array} Array of recommendation objects
 */
function getMockRecommendations(user) {
    return [
        {
            icon: 'fas fa-heartbeat',
            title: 'Improve Cardiovascular Health',
            description: 'Based on your recent activity, try to include 30 minutes of moderate exercise daily to improve heart health.',
            priority: 'warning',
            type: 'heart',
            action: 'Schedule Consultation'
        },
        {
            icon: 'fas fa-apple-alt',
            title: 'Nutrition Suggestion',
            description: 'Consider increasing your intake of leafy greens and reducing processed foods to boost your immune system.',
            priority: 'info',
            type: 'nutrition',
            action: 'View Nutrition Plan'
        },
        {
            icon: 'fas fa-moon',
            title: 'Sleep Optimization',
            description: 'Your sleep pattern shows irregularity. Try to maintain a consistent sleep schedule, even on weekends.',
            priority: 'warning',
            type: 'sleep',
            action: 'View Sleep Data'
        },
        {
            icon: 'fas fa-walking',
            title: 'Activity Progress',
            description: 'You\'re making good progress on your daily step goal. Just 2,000 more steps to reach your target!',
            priority: 'positive',
            type: 'activity',
            action: 'View Activity Details'
        }
    ];
}

/**
 * Show notification to the user
 * @param {string} message - Notification message
 * @param {string} type - Notification type (success, warning, error, info)
 */
function showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-icon">
            <i class="fas ${type === 'success' ? 'fa-check-circle' : 
                          type === 'warning' ? 'fa-exclamation-triangle' : 
                          type === 'error' ? 'fa-times-circle' : 'fa-info-circle'}"></i>
        </div>
        <div class="notification-content">${message}</div>
        <button class="notification-close"><i class="fas fa-times"></i></button>
    `;
    
    // Add to document
    document.body.appendChild(notification);
    
    // Add close button functionality
    const closeButton = notification.querySelector('.notification-close');
    if (closeButton) {
        closeButton.addEventListener('click', function() {
            notification.classList.add('notification-hiding');
            setTimeout(() => {
                notification.remove();
            }, 300);
        });
    }
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (document.body.contains(notification)) {
            notification.classList.add('notification-hiding');
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    notification.remove();
                }
            }, 300);
        }
    }, 5000);
}

/**
 * Update user information in the dashboard header
 * @param {Object} user - Current user object
 */
function updateUserInfo(user) {
    // Update user name in header
    const userNameElement = document.getElementById('user-name');
    if (userNameElement) {
        userNameElement.textContent = `Welcome, ${user.fullName || 'User'}`;
    }
    
    // Update sidebar user info if it exists
    const sidebarUserName = document.querySelector('.sidebar-user-info .user-name');
    if (sidebarUserName) {
        sidebarUserName.textContent = user.fullName || 'User';
    }
    
    const sidebarUserEmail = document.querySelector('.sidebar-user-info .user-email');
    if (sidebarUserEmail) {
        sidebarUserEmail.textContent = user.email || '';
    }
    
    // Show notification that user is logged in
    showNotification(`Logged in as ${user.fullName || 'User'}`, 'success');
}

/**
 * Get current user from localStorage (defined in auth.js)
 * @returns {Object|null} User object or null if not logged in
 */
function getCurrentUser() {
    const userJson = localStorage.getItem('currentUser');
    return userJson ? JSON.parse(userJson) : null;
}