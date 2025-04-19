const baseUrl = 'http://localhost:1743'; // Backend URL

// Get the logged-in student's username (assume stored in localStorage during login)
const username = localStorage.getItem('username');

// Fetch student profile
async function fetchProfile() {
    try {
        const response = await fetch(`${baseUrl}/student-profile?username=${username}`);
        const data = await response.json();

        if (data.success) {
            const profileContainer = document.getElementById('profile-container');
            const profile = data.profile;

            // Display profile details
            profileContainer.innerHTML = `
                <p><strong>First Name:</strong> ${profile.firstname}</p>
                <p><strong>Last Name:</strong> ${profile.lastname}</p>
                <p><strong>Username:</strong> ${profile.username}</p>
                <p><strong>Email:</strong> ${profile.email}</p>
                <p><strong>Phone Number:</strong> ${profile.phno}</p>
                <p><strong>USN:</strong> ${profile.USN}</p>
            `;
        } else {
            alert('Profile not found!');
        }
    } catch (error) {
        console.error('Error fetching profile:', error);
        alert('Failed to fetch profile');
    }
}

// Go back to the dashboard
function goBack() {
    window.location.href = 'student-dashboard.html';
}

// Fetch profile on page load
fetchProfile();
