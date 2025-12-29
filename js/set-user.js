/**
 * Script to set user data for Shanti Mishra
 */

document.addEventListener('DOMContentLoaded', function() {
    // Create user data for Shanti Mishra
    const shantiUser = {
        id: Date.now().toString(),
        fullName: 'Shanti Mishra',
        email: 'shantimishra2006@gmail.com',
        age: '35',
        gender: 'female',
        createdAt: new Date().toISOString()
    };
    
    // Store in localStorage
    localStorage.setItem('currentUser', JSON.stringify(shantiUser));
    
    // Also add to users array
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Check if user already exists
    const existingUserIndex = users.findIndex(user => user.email === shantiUser.email);
    
    if (existingUserIndex >= 0) {
        // Update existing user
        users[existingUserIndex] = {
            ...users[existingUserIndex],
            fullName: shantiUser.fullName,
            age: shantiUser.age,
            gender: shantiUser.gender
        };
    } else {
        // Add new user with password
        const userWithPassword = {
            ...shantiUser,
            password: 'password123' // Default password
        };
        users.push(userWithPassword);
    }
    
    localStorage.setItem('users', JSON.stringify(users));
    
    console.log('User data for Shanti Mishra has been set');
    
    // Redirect to dashboard
    window.location.href = 'dashboard.html';
});