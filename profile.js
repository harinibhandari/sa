const baseUrl = 'http://localhost:1743'; // Backend URL

async function loadProfile() {
    try {
        // Retrieve the username from localStorage
        const username = localStorage.getItem('username');
        if (!username) {
            alert('User not logged in. Redirecting to login page.');
            window.location.href = 'login.html';
            return;
        }

        // Fetch profile details
        const response = await fetch(`${baseUrl}/profile?username=${username}`);
        if (!response.ok) {
            throw new Error(`Error fetching profile: ${response.status}`);
        }

        const teacher = await response.json();
        const profileContainer = document.getElementById('profileContainer');

        if (teacher) {
            // Populate the profile details
            profileContainer.innerHTML = `
                <p><strong>First Name:</strong> ${teacher.firstname}</p>
                <p><strong>Last Name:</strong> ${teacher.lastname}</p>
                <p><strong>Email:</strong> ${teacher.email}</p>
                <p><strong>Phone Number:</strong> ${teacher.phno}</p>
                <p><strong>Subjects:</strong> ${teacher.subjects.join(', ')}</p>
                <p><strong>Subject Codes:</strong> ${teacher.subjectcode.join(', ')}</p>
            `;
        } else {
            profileContainer.innerHTML = `<p>Profile not found!</p>`;
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('profileContainer').innerHTML = `<p>Failed to load profile. ${error.message}</p>`;
    }
}

document.addEventListener('DOMContentLoaded', loadProfile);
