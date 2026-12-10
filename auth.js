// Login + signup: show/hide password, client validation, server messages via ?error= / ?registered=
const PASSWORD_RULE = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,16}$/;
const SERVER_MESSAGES = {
    invalid: ['error', 'Incorrect username or password.'],
    server: ['error', 'Could not reach the database. Make sure MySQL is running.'],
    taken: ['error', 'That username is already taken.'],
    input: ['error', 'Please fill in every field with valid values.'],
    registered: ['ok', 'Account created. You can sign in now.'],
    session: ['error', 'Please sign in to continue.'],
};

const form = document.querySelector('form[data-auth]');
const alertBox = document.getElementById('form-alert');

function showAlert(tone, text) {
    alertBox.className = `alert alert-${tone}`;
    alertBox.textContent = text;
}

const params = new URLSearchParams(location.search);
const key = params.get('error') || (params.has('registered') ? 'registered' : null);
if (SERVER_MESSAGES[key]) showAlert(...SERVER_MESSAGES[key]);
if (params.get('u')) form.username.value = params.get('u');

document.querySelectorAll('[data-reveal]').forEach(btn => {
    btn.addEventListener('click', () => {
        const input = document.getElementById(btn.dataset.reveal);
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        btn.textContent = show ? 'Hide' : 'Show';
        btn.setAttribute('aria-pressed', show);
        btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
});

form.addEventListener('submit', e => {
    form.querySelectorAll('[aria-invalid]').forEach(el => el.removeAttribute('aria-invalid'));
    const missing = [...form.querySelectorAll('[required]')].find(el => !el.value.trim());
    let error = missing ? 'Please fill in every field.' : '';
    let bad = missing;

    if (!error && form.dataset.auth === 'signup') {
        if (!PASSWORD_RULE.test(form.password.value)) {
            error = 'Password must be 8–16 characters with upper & lower case, a number and a symbol.';
            bad = form.password;
        } else if (form.password.value !== form.confirm_password.value) {
            error = 'Passwords do not match.';
            bad = form.confirm_password;
        }
    }
    if (error) {
        e.preventDefault();
        showAlert('error', error);
        bad.setAttribute('aria-invalid', 'true');
        bad.focus();
    }
});
