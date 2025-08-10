// Main JavaScript functionality

// Utility functions
function formatDate(dateStr) {
    return new Date(dateStr).toLocaleString('ru-RU');
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency: 'RUB',
        minimumFractionDigits: 0
    }).format(amount);
}

// API client
class ApiClient {
    constructor() {
        this.baseURL = '/api';
    }

    async request(url, options = {}) {
        const response = await fetch(this.baseURL + url, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return response.json();
    }

    async get(url, params = {}) {
        const searchParams = new URLSearchParams(params);
        const urlWithParams = searchParams.toString() ? `${url}?${searchParams}` : url;
        return this.request(urlWithParams);
    }

    async post(url, data) {
        return this.request(url, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async patch(url, data) {
        return this.request(url, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    }

    async delete(url) {
        return this.request(url, {
            method: 'DELETE'
        });
    }
}

const api = new ApiClient();

// Modal functionality
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
}

function hideModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = '';
    }
}

// Form helpers
function serializeForm(form) {
    const formData = new FormData(form);
    const data = {};
    for (const [key, value] of formData.entries()) {
        data[key] = value;
    }
    return data;
}

// Loading states
function showLoading(element) {
    element.innerHTML = '<div class="spinner"></div>';
}

function hideLoading() {
    const spinners = document.querySelectorAll('.spinner');
    spinners.forEach(spinner => spinner.remove());
}

// Error handling
function showError(message, container = document.body) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error';
    errorDiv.textContent = message;
    
    if (container === document.body) {
        container.insertAdjacentElement('afterbegin', errorDiv);
    } else {
        container.innerHTML = '';
        container.appendChild(errorDiv);
    }
    
    setTimeout(() => errorDiv.remove(), 5000);
}

// Success messages
function showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'alert alert-success';
    successDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #10b981;
        color: white;
        padding: 12px 24px;
        border-radius: 6px;
        z-index: 1001;
    `;
    successDiv.textContent = message;
    
    document.body.appendChild(successDiv);
    setTimeout(() => successDiv.remove(), 3000);
}

// Page-specific functionality
document.addEventListener('DOMContentLoaded', function() {
    // Handle modal close on overlay click
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal-overlay')) {
            e.target.style.display = 'none';
            document.body.style.overflow = '';
        }
    });

    // Handle form submissions
    document.addEventListener('submit', function(e) {
        const form = e.target;
        if (form.classList.contains('ajax-form')) {
            e.preventDefault();
            handleAjaxForm(form);
        }
    });

    // Auto-refresh functionality for real-time data
    const autoRefreshElements = document.querySelectorAll('[data-auto-refresh]');
    autoRefreshElements.forEach(element => {
        const interval = parseInt(element.dataset.autoRefresh) * 1000;
        if (interval > 0) {
            setInterval(() => {
                location.reload();
            }, interval);
        }
    });
});

// AJAX form handling
async function handleAjaxForm(form) {
    const submitButton = form.querySelector('button[type="submit"]');
    const originalText = submitButton.textContent;
    
    try {
        submitButton.disabled = true;
        submitButton.textContent = 'Загрузка...';
        
        const formData = serializeForm(form);
        const method = form.method.toLowerCase();
        const action = form.action;
        
        let response;
        if (method === 'post') {
            response = await api.post(action.replace(window.location.origin, ''), formData);
        } else if (method === 'patch') {
            response = await api.patch(action.replace(window.location.origin, ''), formData);
        }
        
        showSuccess('Операция выполнена успешно');
        
        // Close modal if form is in modal
        const modal = form.closest('.modal-overlay');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = '';
        }
        
        // Reload page or redirect
        setTimeout(() => location.reload(), 1000);
        
    } catch (error) {
        showError('Произошла ошибка: ' + error.message);
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = originalText;
    }
}