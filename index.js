// Student Registration System - 


// Wait for page to load
window.onload = function() {
    console.log('Page loaded, starting app...');
    
    // Data storage
    let allStudents = getFromStorage() || [];
    let currentEdit = -1;
    
    // Get DOM elements
    const stuForm = document.getElementById('stuForm');
    const tableBody = document.getElementById('stuTableBody');
    const counter = document.getElementById('stuCount');
    const emptyMsg = document.getElementById('noDataMsg');
    const clearBtn = document.getElementById('btnClear');
    const sortBtn = document.getElementById('btnSort');
    const updateTime = document.getElementById('updateTime');
    
    // Initialize
    showCount();
    renderTable();
    setUpdateTime();
    
    // If no data, add some examples
    if (allStudents.length === 0) {
        setTimeout(addExampleData, 800);
    }
    
    // Form submit
    stuForm.onsubmit = function(e) {
        e.preventDefault();
        
        // Get values
        const name = document.getElementById('inputName').value.trim();
        const stuId = document.getElementById('inputId').value.trim();
        const email = document.getElementById('inputEmail').value.trim();
        const phone = document.getElementById('inputPhone').value.trim();
        
        // Validate
        if (!checkInputs(name, stuId, email, phone)) {
            return;
        }
        
        // Add or update
        if (currentEdit === -1) {
            // New student
            allStudents.push({
                name: name,
                id: stuId,
                email: email,
                phone: phone,
                date: new Date().toLocaleString()
            });
            showMessage('Student added!', 'good');
        } else {
            // Update existing
            allStudents[currentEdit] = {
                name: name,
                id: stuId,
                email: email,
                phone: phone,
                date: allStudents[currentEdit].date
            };
            currentEdit = -1;
            document.getElementById('btnSave').textContent = 'Save Student';
            showMessage('Student updated!', 'info');
        }
        
        // Save and refresh
        saveToStorage();
        showCount();
        renderTable();
        stuForm.reset();
    };
    
    // Clear form button
    clearBtn.onclick = function() {
        stuForm.reset();
        currentEdit = -1;
        document.getElementById('btnSave').textContent = 'Save Student';
    };
    
    // Sort button
    sortBtn.onclick = function() {
        allStudents.sort((a, b) => a.name.localeCompare(b.name));
        saveToStorage();
        renderTable();
        showMessage('Sorted by name', 'info');
    };
    
    // Show student count
    function showCount() {
        if (counter) {
            counter.textContent = allStudents.length;
        }
    }
    
    // Render table
    function renderTable() {
        tableBody.innerHTML = '';
        
        if (allStudents.length === 0) {
            if (emptyMsg) emptyMsg.style.display = 'block';
            return;
        }
        
        if (emptyMsg) emptyMsg.style.display = 'none';
        
        allStudents.forEach((stu, i) => {
            const row = document.createElement('tr');
            
            // Format phone
            let phoneDisplay = stu.phone;
            if (stu.phone.length === 10) {
                phoneDisplay = `(${stu.phone.slice(0,3)}) ${stu.phone.slice(3,6)}-${stu.phone.slice(6)}`;
            }
            
            row.innerHTML = `
                <td>${stu.name}</td>
                <td><span class="id-tag">${stu.id}</span></td>
                <td><a href="mailto:${stu.email}">${stu.email}</a></td>
                <td>${phoneDisplay}</td>
                <td class="action-cell">
                    <button onclick="editStudent(${i})" class="btn-edit">Edit</button>
                    <button onclick="deleteStudent(${i})" class="btn-delete">Delete</button>
                </td>
            `;
            
            tableBody.appendChild(row);
        });
        
        // Add scroll if needed
        const wrapper = document.querySelector('.table-wrapper');
        if (allStudents.length > 7) {
            wrapper.style.maxHeight = '400px';
        }
    }
    
    // Edit student
    window.editStudent = function(index) {
        const stu = allStudents[index];
        
        document.getElementById('inputName').value = stu.name;
        document.getElementById('inputId').value = stu.id;
        document.getElementById('inputEmail').value = stu.email;
        document.getElementById('inputPhone').value = stu.phone;
        
        currentEdit = index;
        document.getElementById('btnSave').textContent = 'Update Student';
        
        // Scroll to form
        document.querySelector('.form-container').scrollIntoView({
            behavior: 'smooth'
        });
    };
    
    // Delete student
    window.deleteStudent = function(index) {
        if (confirm('Delete this student record?')) {
            allStudents.splice(index, 1);
            saveToStorage();
            showCount();
            renderTable();
            showMessage('Student deleted', 'warning');
            
            if (currentEdit === index) {
                currentEdit = -1;
                stuForm.reset();
                document.getElementById('btnSave').textContent = 'Save Student';
            }
        }
    };
    
    // Validation
    function checkInputs(name, id, email, phone) {
        let ok = true;
        
        // Clear old errors
        document.querySelectorAll('.error').forEach(el => {
            el.style.display = 'none';
        });
        
        // Check name
        if (!/^[A-Za-z\s]{2,}$/.test(name)) {
            showInputError('inputName', 'Name needs letters only, 2+ chars');
            ok = false;
        }
        
        // Check ID
        if (!/^\d{3,}$/.test(id)) {
            showInputError('inputId', 'ID needs numbers only, 3+ digits');
            ok = false;
        }
        
        // Check email
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showInputError('inputEmail', 'Enter a proper email address');
            ok = false;
        }
        
        // Check phone
        if (!/^\d{10,}$/.test(phone)) {
            showInputError('inputPhone', 'Phone needs 10+ digits');
            ok = false;
        }
        
        return ok;
    }
    
    // Show input error
    function showInputError(inputId, msg) {
        const input = document.getElementById(inputId);
        const parent = input.parentNode;
        
        // Add error class
        parent.classList.add('has-error');
        
        // Create or update error message
        let errorMsg = parent.querySelector('.error-msg');
        if (!errorMsg) {
            errorMsg = document.createElement('div');
            errorMsg.className = 'error-msg error';
            parent.appendChild(errorMsg);
        }
        errorMsg.textContent = msg;
        errorMsg.style.display = 'block';
        
        // Style the input
        input.style.borderColor = '#dc3545';
        input.style.backgroundColor = '#fff5f5';
    }
    
    // Storage functions
    function saveToStorage() {
        localStorage.setItem('myStudents', JSON.stringify(allStudents));
        setUpdateTime();
    }
    
    function getFromStorage() {
        const data = localStorage.getItem('myStudents');
        return data ? JSON.parse(data) : null;
    }
    
    // Set update time
    function setUpdateTime() {
        if (updateTime) {
            const now = new Date();
            updateTime.textContent = now.toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit'
            });
        }
    }
    
    // Show message
    function showMessage(text, type) {
        // Remove old message
        const oldMsg = document.querySelector('.status-msg');
        if (oldMsg) oldMsg.remove();
        
        // Create new message
        const msg = document.createElement('div');
        msg.className = `status-msg ${type}`;
        msg.textContent = text;
        msg.style.cssText = `
            position: fixed;
            top: 25px;
            right: 25px;
            padding: 14px 22px;
            border-radius: 6px;
            color: white;
            font-weight: 600;
            z-index: 999;
            animation: fadeIn 0.3s;
        `;
        
        // Color based on type
        if (type === 'good') {
            msg.style.background = '#28a745';
        } else if (type === 'info') {
            msg.style.background = '#17a2b8';
        } else {
            msg.style.background = '#ffc107';
            msg.style.color = '#212529';
        }
        
        document.body.appendChild(msg);
        
        // Remove after 3 seconds
        setTimeout(() => {
            msg.style.opacity = '0';
            msg.style.transition = 'opacity 0.3s';
            setTimeout(() => msg.remove(), 300);
        }, 3000);
    }
    
    // Add example data
    function addExampleData() {
        if (allStudents.length === 0) {
            allStudents = [
                {
                    name: 'John Smith',
                    id: '1001',
                    email: 'john.smith@college.edu',
                    phone: '5551234567',
                    date: new Date().toLocaleString()
                },
                {
                    name: 'Emma Johnson',
                    id: '1002',
                    email: 'emma.j@university.com',
                    phone: '5559876543',
                    date: new Date().toLocaleString()
                },
                {
                    name: 'Alex Chen',
                    id: '1003',
                    email: 'alexchen@school.org',
                    phone: '5554567890',
                    date: new Date().toLocaleString()
                }
            ];
            saveToStorage();
            showCount();
            renderTable();
        }
    }
    
    // Add CSS for error and message
    const extraCSS = document.createElement('style');
    extraCSS.textContent = `
        .has-error input {
            border-color: #dc3545 !important;
            background-color: #fff5f5;
        }
        .error-msg {
            color: #dc3545;
            font-size: 0.85em;
            margin-top: 5px;
            display: none;
        }
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(-10px); }
            to { opacity: 1; transform: translateY(0); }
        }
        .id-tag {
            background: #e9ecef;
            padding: 3px 9px;
            border-radius: 10px;
            font-family: monospace;
            font-size: 0.9em;
        }
    `;
    document.head.appendChild(extraCSS);
    
    console.log('App ready! Students:', allStudents.length);
};