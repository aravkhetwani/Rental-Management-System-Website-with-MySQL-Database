// js/api-service.js
const API_BASE = 'http://localhost:5000/api';

class ApiService {
    static async login(email, password) {
        try {
            const response = await fetch(`${API_BASE}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password })
            });
            
            if (!response.ok) {
                throw new Error('Login failed');
            }
            
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    }
}

// Utility functions
function getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
}

function redirectToDashboard(userType) {
    const dashboards = {
        'tenant': 'tenant-dashboard.html',
        'landlord': 'landlord-dashboard.html', 
        'surveyor': 'surveyor-dashboard.html',
        'relationship_manager': 'manager-dashboard.html'
    };
    
    if (dashboards[userType]) {
        window.location.href = dashboards[userType];
    } else {
        alert('Unknown user type: ' + userType);
    }
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}