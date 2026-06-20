const Storage = {
    get(key) {
        var data = localStorage.getItem(key);
        return data ? JSON.parse(data) : [];
    },
    set(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    },
    getCurrentUser() {
        var data = localStorage.getItem('currentUser');
        return data ? JSON.parse(data) : null;
    },
    setCurrentUser(user) {
        localStorage.setItem('currentUser', JSON.stringify(user));
    },
    logout() {
        localStorage.removeItem('currentUser');
        window.location.href = 'login.html';
    }
};


function checkAuth(allowedRoles) {
    var user = Storage.getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        return null;
    }
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        if (user.role === 'Admin') window.location.href = 'admin-dashboard.html';
        else if (user.role === 'Doctor') window.location.href = 'doctor-dashboard.html';
        else if (user.role === 'Receptionist') window.location.href = 'receptionist-dashboard.html';
        return null;
    }
    return user;
}