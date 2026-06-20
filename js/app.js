document.addEventListener('DOMContentLoaded', () => {
    var path = window.location.pathname;

    // --- ADMIN DASHBOARD ---
    if (path.includes('admin-dashboard.html')) {
        var user = checkAuth(['Admin']);
        if (!user) return;
        document.getElementById('adminName').innerText = user.name;
        
        var form = document.getElementById('addDoctorForm');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            var name = document.getElementById('docName').value.trim();
            var email = document.getElementById('docEmail').value.trim();
            var password = document.getElementById('docPassword').value;
            
    var users = Storage.get('users');
            if(users.find(u => u.email === email)) {
                alert('Email already exists!');
                return;
            }

            users.push({ id: 'u' + Date.now(), name, email, password, role: 'Doctor' });
            Storage.set('users', users);
            form.reset();
            renderDoctors();
        });

        function renderDoctors() {
            var list = document.getElementById('doctorsList');
            var doctors = Storage.get('users').filter(u => u.role === 'Doctor');
            list.innerHTML = doctors.length ? '' : '<tr><td colspan="3">No doctors registered yet.</td></tr>';
            doctors.forEach(doc => {
                var tr = document.createElement('tr');
                tr.innerHTML = `<td>${doc.name}</td><td>${doc.email}</td><td><button class="btn btn-danger btn-sm" onclick="deleteDoc('${doc.id}')">Delete</button></td>`;
                list.appendChild(tr);
            });
        }
        window.deleteDoc = (id) => {
    var users = Storage.get('users').filter(u => u.id !== id);
            Storage.set('users', users);
            renderDoctors();
        };
        renderDoctors();
    }

    // --- DOCTOR DASHBOARD ---
    if (path.includes('doctor-dashboard.html')) {
        var user = checkAuth(['Doctor']);
        if (!user) return;
        document.getElementById('doctorName').innerText = user.name;

        function renderDoctorAppointments() {
            var list = document.getElementById('docAppointmentsList');
            var appointments = Storage.get('appointments').filter(a => a.doctorId === user.id);
            list.innerHTML = appointments.length ? '' : '<tr><td colspan="3">No appointments assigned.</td></tr>';
            appointments.forEach(app => {
                var tr = document.createElement('tr');
                tr.innerHTML = `<td>${app.patientName}</td><td>${app.date}</td><td><span class="badge badge-${app.status.toLowerCase()}">${app.status}</span></td>`;
                list.appendChild(tr);
            });
        }
        renderDoctorAppointments();
    }

    // --- RECEPTIONIST DASHBOARD ---
    if (path.includes('receptionist-dashboard.html')) {
        var user = checkAuth(['Receptionist']);
        if (!user) return;
        document.getElementById('receptionistName').innerText = user.name;
    }

    // --- PATIENTS REGISTRATION & LIST ---
    if (path.includes('patients.html')) {
        var user = checkAuth(['Admin', 'Receptionist']);
        if (!user) return;

        var form = document.getElementById('patientForm');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            var name = document.getElementById('pName').value.trim();
            var age = document.getElementById('pAge').value;
            var gender = document.getElementById('pGender').value;
            var contact = document.getElementById('pContact').value.trim();

    var patients = Storage.get('patients');
            patients.push({ id: 'p' + (patients.length + 101), name, age, gender, contact });
            Storage.set('patients', patients);
            form.reset();
            renderPatients();
        });

        function renderPatients() {
            var list = document.getElementById('patientsList');
            var patients = Storage.get('patients');
            list.innerHTML = patients.length ? '' : '<tr><td colspan="5">No patients found.</td></tr>';
            patients.forEach(p => {
                var tr = document.createElement('tr');
                tr.innerHTML = `<td>${p.id}</td><td>${p.name}</td><td>${p.age}</td><td>${p.gender}</td><td>${p.contact}</td>`;
                list.appendChild(tr);
            });
        }
        renderPatients();
    }

    // --- APPOINTMENTS BOOKING & STATUS MANAGEMENT ---
    if (path.includes('appointments.html')) {
    var user = checkAuth(['Admin', 'Receptionist']);
        if (!user) return;

        var dateInput = document.getElementById('appDate');
        if(dateInput) dateInput.min = new Date().toISOString().split('T')[0];

        // Fill Dropdowns
        var pSelect = document.getElementById('appPatient');
        Storage.get('patients').forEach(p => pSelect.innerHTML += `<option value="${p.id}">${p.name}</option>`);

        var dSelect = document.getElementById('appDoctor');
        Storage.get('users').filter(u => u.role === 'Doctor').forEach(d => dSelect.innerHTML += `<option value="${d.id}">${d.name}</option>`);

        var form = document.getElementById('appointmentForm');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            var pOpt = pSelect.options[pSelect.selectedIndex];
            var dOpt = dSelect.options[dSelect.selectedIndex];
            var date = dateInput.value;

            if(!pOpt.value || !dOpt.value || !date) return alert('Fill all fields');

            var appointments = Storage.get('appointments');
            appointments.push({
                id: 'a' + Date.now(),
                patientId: pOpt.value,
                patientName: pOpt.text,
                doctorId: dOpt.value,
                doctorName: dOpt.text,
                date,
                status: 'Pending'
            });
            Storage.set('appointments', appointments);
            form.reset();
            renderAppointments();
        });

        function renderAppointments() {
            var list = document.getElementById('appointmentsList');
            var appointments = Storage.get('appointments');
            list.innerHTML = appointments.length ? '' : '<tr><td colspan="5">No appointments scheduled.</td></tr>';
            appointments.forEach(app => {
                var tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${app.patientName}</td>
                    <td>${app.doctorName}</td>
                    <td>${app.date}</td>
                    <td><span class="badge badge-${app.status.toLowerCase()}">${app.status}</span></td>
                    <td>
                        <select onchange="updateStatus('${app.id}', this.value)" class="form-control" style="padding:0.25rem; width:auto; display:inline-block;">
                            <option value="Pending" ${app.status==='Pending'?'selected':''}>Pending</option>
                            <option value="Confirmed" ${app.status==='Confirmed'?'selected':''}>Confirmed</option>
                            <option value="Done" ${app.status==='Done'?'selected':''}>Done</option>
                        </select>
                    </td>
                `;
                list.appendChild(tr);
            });
        }
        window.updateStatus = (id, newStatus) => {
            var appointments = Storage.get('appointments');
            var app = appointments.find(a => a.id === id);
            if(app) {
                app.status = newStatus;
                Storage.set('appointments', appointments);
                renderAppointments();
            }
        };
        renderAppointments();
    }
});