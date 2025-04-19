const baseUrl = 'http://localhost:1743'; // Backend URL

// Handle login
document.getElementById('loginForm').addEventListener('submit', async function (event) {
    event.preventDefault();

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;

    try {
        const response = await fetch(`${baseUrl}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password, role })
        });

        const data = await response.json();
        if (data.success) {
            alert('Login successful!');
            // Store username in localStorage
            localStorage.setItem('username', username);
            if (role === 'teacher') {
                window.location.href = 'teacher-dashboard.html';  // Redirect to teacher dashboard
            } else {
                window.location.href = 'student-dashboard.html'; // Redirect to student dashboard
            }
        } else {
            alert('Invalid credentials');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error logging in');
    }
});
