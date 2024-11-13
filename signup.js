function validateSignup() {
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirm_password').value;
    const error = document.getElementById('error');
    const regex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,16}$/;

    if (!regex.test(password)) {
        error.textContent = "Password must be 8-16 characters, with one uppercase, lowercase, number, and special character.";
        return false;
    }
    if (password !== confirmPassword) {
        error.textContent = "Passwords do not match.";
        return false;
    }
    return true;
}

function togglePasswordVisibility(id) {
    const field = document.getElementById(id);
    const icon = field.nextElementSibling;

    if (field.type === 'password') {
        field.type = 'text';
        icon.classList.add('visible');
        icon.textContent = '👁️'; // Open eye icon when password is visible
    } else {
        field.type = 'password';
        icon.classList.remove('visible');
        icon.textContent = '👁️‍🗨️'; // Closed/crossed eye icon when password is hidden
    }
}

// Add this to your signup.js
document.addEventListener('DOMContentLoaded', function() {
    const elements = document.querySelectorAll('.floating-element');
    
    elements.forEach(element => {
        // Random horizontal position
        element.style.left = Math.random() * 100 + '%';
        
        // Random animation duration
        const duration = 10 + Math.random() * 20;
        element.style.animationDuration = duration + 's';
        
        // Random starting position
        element.style.top = Math.random() * 100 + '%';
    });
});