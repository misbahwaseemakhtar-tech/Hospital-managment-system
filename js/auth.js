document.addEventListener('DOMContentLoaded', () => {

    var signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', (e) => {
            e.preventDefault();
            var name = document.getElementById('name').value.trim();
            var email = document.getElementById('email').value.trim();
            var password = document.getElementById('password').value;
            var confirmPassword = document.getElementById('confirmPassword').value;
            var role = document.getElementById('role').value;
            var errorEl = document.getElementById('errorMsg');

            errorEl.style.display = 'none';

            if (!name || !email || !password || !role) {
                showError(errorEl, 'All fields are required.');
                return;
            }
            if (password !== confirmPassword) {
                showError(errorEl, 'Passwords do not match.');
                return;
            }

        var users = Storage.get('users');
            if (users.find(u => u.email === email)) {
                showError(errorEl, 'Email is already registered.');
                return;
            }

            var newUser = {
                id: 'u' + Date.now(),
                name,
                email,
                password,
                role
            };

            users.push(newUser);
            Storage.set('users', users);
            alert('Signup Successful! Please login.');
            window.location.href = 'login.html';
        });
    }

    
    var loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => {
            e.preventDefault();
            var email = document.getElementById('email').value.trim();
            var password = document.getElementById('password').value;
            var errorEl = document.getElementById('errorMsg');

            errorEl.style.display = 'none';

            var users = Storage.get('users');
            var user = users.find(u => u.email === email && u.password === password);

            if (!user) {
                showError(errorEl, 'Invalid email or password.');
                return;
            }

            Storage.setCurrentUser({
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role
            });

            if (user.role === 'Admin') window.location.href = 'admin-dashboard.html';
            else if (user.role === 'Doctor') window.location.href = 'doctor-dashboard.html';
            else if (user.role === 'Receptionist') window.location.href = 'receptionist-dashboard.html';
        });
    }
});

function showError(element, msg) {
    element.innerText = msg;
    element.style.display = 'block';
}