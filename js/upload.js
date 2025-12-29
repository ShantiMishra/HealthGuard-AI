/**
 * Upload Module for Health AI Chatbot
 * Handles report upload functionality, file preview, and history
 */

document.addEventListener('DOMContentLoaded', function() {
    initializeUpload();
});

/**
 * Initialize upload components
 */
function initializeUpload() {
    // Load user data
    const currentUser = getCurrentUser();
    if (!currentUser) return;
    
    // Initialize components
    setupDragDrop();
    setupFileInput();
    loadReportHistory();
}

/**
 * Setup drag and drop functionality
 */
function setupDragDrop() {
    const dropArea = document.getElementById('drop-area');
    const fileInput = document.getElementById('file-input');
    
    if (!dropArea) return;
    
    // Prevent default drag behaviors
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, preventDefaults, false);
        document.body.addEventListener(eventName, preventDefaults, false);
    });
    
    // Highlight drop area when item is dragged over it
    ['dragenter', 'dragover'].forEach(eventName => {
        dropArea.addEventListener(eventName, highlight, false);
    });
    
    // Remove highlight when item is dragged out or dropped
    ['dragleave', 'drop'].forEach(eventName => {
        dropArea.addEventListener(eventName, unhighlight, false);
    });
    
    // Handle dropped files
    dropArea.addEventListener('drop', handleDrop, false);
    
    // Handle click on drop area
    dropArea.addEventListener('click', function() {
        fileInput.click();
    });
    
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    function highlight() {
        dropArea.classList.add('highlight');
    }
    
    function unhighlight() {
        dropArea.classList.remove('highlight');
    }
    
    function handleDrop(e) {
        const dt = e.dataTransfer;
        const files = dt.files;
        
        handleFiles(files);
    }
}

/**
 * Setup file input change handler
 */
function setupFileInput() {
    const fileInput = document.getElementById('file-input');
    
    if (!fileInput) return;
    
    fileInput.addEventListener('change', function() {
        handleFiles(this.files);
    });
}

/**
 * Handle selected files
 * @param {FileList} files - Selected files
 */
function handleFiles(files) {
    if (!files.length) return;
    
    // Clear preview
    const previewContainer = document.getElementById('file-preview');
    previewContainer.innerHTML = '';
    
    // Process each file
    Array.from(files).forEach(file => {
        // Validate file type
        if (!validateFileType(file)) {
            showMessage('Invalid file type. Please upload PDF, JPG, PNG, or DICOM files.', 'error');
            return;
        }
        
        // Validate file size (max 10MB)
        if (file.size > 10 * 1024 * 1024) {
            showMessage('File too large. Maximum size is 10MB.', 'error');
            return;
        }
        
        // Create preview
        createFilePreview(file, previewContainer);
    });
    
    // Show upload button
    document.getElementById('upload-button').style.display = 'block';
}

/**
 * Validate file type
 * @param {File} file - File to validate
 * @returns {boolean} - Whether file type is valid
 */
function validateFileType(file) {
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png', 'application/dicom'];
    return validTypes.includes(file.type) || file.name.endsWith('.dcm');
}

/**
 * Create file preview
 * @param {File} file - File to preview
 * @param {HTMLElement} container - Container for preview
 */
function createFilePreview(file, container) {
    const preview = document.createElement('div');
    preview.className = 'file-preview-item';
    
    // Create preview content based on file type
    if (file.type.startsWith('image/')) {
        // Image preview
        const img = document.createElement('img');
        img.src = URL.createObjectURL(file);
        img.onload = function() {
            URL.revokeObjectURL(this.src);
        };
        preview.appendChild(img);
    } else {
        // Document icon for PDFs and other files
        const icon = document.createElement('div');
        icon.className = 'file-icon';
        icon.innerHTML = '<i class="fas fa-file-medical"></i>';
        preview.appendChild(icon);
    }
    
    // File info
    const info = document.createElement('div');
    info.className = 'file-info';
    info.innerHTML = `
        <p class="file-name">${file.name}</p>
        <p class="file-size">${formatFileSize(file.size)}</p>
    `;
    preview.appendChild(info);
    
    // Remove button
    const removeBtn = document.createElement('button');
    removeBtn.className = 'remove-file-btn';
    removeBtn.innerHTML = '<i class="fas fa-times"></i>';
    removeBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        preview.remove();
        
        // Hide upload button if no files left
        if (container.children.length === 0) {
            document.getElementById('upload-button').style.display = 'none';
        }
    });
    preview.appendChild(removeBtn);
    
    // Add to container
    container.appendChild(preview);
}

/**
 * Format file size in human-readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} - Formatted file size
 */
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Handle file upload
 */
function uploadFiles() {
    const previewContainer = document.getElementById('file-preview');
    const fileItems = previewContainer.querySelectorAll('.file-preview-item');
    
    if (fileItems.length === 0) {
        showMessage('Please select files to upload', 'error');
        return;
    }
    
    // Show loading state
    const uploadButton = document.getElementById('upload-button');
    uploadButton.disabled = true;
    uploadButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Uploading...';
    
    // In a real app, this would be an API call to upload files
    // For demo purposes, we'll simulate upload with a timeout
    setTimeout(() => {
        // Reset button
        uploadButton.disabled = false;
        uploadButton.innerHTML = '<i class="fas fa-upload"></i> Upload Reports';
        uploadButton.style.display = 'none';
        
        // Clear preview
        previewContainer.innerHTML = '';
        
        // Add to history
        addToReportHistory(fileItems.length);
        
        // Show success message
        showMessage('Reports uploaded successfully!', 'success');
    }, 2000);
}

/**
 * Add uploaded reports to history
 * @param {number} count - Number of reports uploaded
 */
function addToReportHistory(count) {
    // Get existing history or initialize empty array
    const history = JSON.parse(localStorage.getItem('reportHistory') || '[]');
    
    // Add new entry
    history.unshift({
        id: Date.now().toString(),
        date: new Date().toISOString(),
        count: count,
        status: 'Processing'
    });
    
    // Save to localStorage (limit to 10 entries)
    localStorage.setItem('reportHistory', JSON.stringify(history.slice(0, 10)));
    
    // Refresh history display
    loadReportHistory();
}

/**
 * Load report upload history
 */
function loadReportHistory() {
    const historyContainer = document.getElementById('report-history-list');
    if (!historyContainer) return;
    
    // Get history from localStorage
    const history = JSON.parse(localStorage.getItem('reportHistory') || '[]');
    
    // Clear container
    historyContainer.innerHTML = '';
    
    // Show message if no history
    if (history.length === 0) {
        historyContainer.innerHTML = '<p class="no-history">No upload history yet.</p>';
        return;
    }
    
    // Add history items
    history.forEach((item, index) => {
        // Simulate status changes for demo
        if (index === 0 && item.status === 'Processing') {
            setTimeout(() => {
                item.status = 'Analyzed';
                localStorage.setItem('reportHistory', JSON.stringify(history));
                loadReportHistory();
            }, 5000);
        }
        
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        
        const date = new Date(item.date);
        const formattedDate = `${date.toLocaleDateString()} at ${date.toLocaleTimeString()}`;
        
        historyItem.innerHTML = `
            <div class="history-date">
                <p>${formattedDate}</p>
                <span class="history-count">${item.count} file${item.count > 1 ? 's' : ''}</span>
            </div>
            <div class="history-status ${item.status.toLowerCase()}">
                <i class="fas ${item.status === 'Processing' ? 'fa-spinner fa-spin' : 'fa-check-circle'}"></i>
                ${item.status}
            </div>
            <div class="history-actions">
                <button class="btn btn-sm ${item.status === 'Analyzed' ? 'btn-primary' : 'btn-secondary disabled'}">
                    <i class="fas fa-eye"></i> View Results
                </button>
            </div>
        `;
        
        historyContainer.appendChild(historyItem);
    });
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

// Add event listener to upload button
document.addEventListener('DOMContentLoaded', function() {
    const uploadButton = document.getElementById('upload-button');
    if (uploadButton) {
        uploadButton.addEventListener('click', uploadFiles);
    }
});