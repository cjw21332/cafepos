function validateLogin() {
    // Clear previous error messages
    document.getElementById('error').textContent = '';
    
    // Let the form submit and handle validation on the server side
    return true; // Ensure that the form submits normally
}

function togglePasswordVisibility(id) {
    const field = document.getElementById(id);
    const icon = field.nextElementSibling;

    if (field.type === 'password') {
        field.type = 'text';
        icon.classList.add('visible');
        icon.textContent = '👁️'; // Change icon to indicate visible password
    } else {
        field.type = 'password';
        icon.classList.remove('visible');
        icon.textContent = '🙈'; // Change icon to indicate hidden password
    }
}

function showPopup() {
    document.getElementById('popup').style.display = 'block';
}

function closePopup() {
    document.getElementById('popup').style.display = 'none';
}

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