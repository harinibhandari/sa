const baseUrl = 'http://localhost:1743'; // Replace with your backend UR

// Array of subjects
const userSubjects = [
    { code: "BCD501", name: "Software Engineering & Project Management" },
    { code: "BCD502", name: "Computer Network" },
    { code: "BCD503", name: "Theory of Computation" },
    { code: "BCD504", name: "Data Visualization Lab" },
    { code: "BCD515B", name: "Data Warehousing" },
    { code: "BCD586", name: "Mini Project" }
];

// Populate the subject dropdown
window.addEventListener('load', () => {
    const subjectSelector = document.getElementById('subjectSelector');
    userSubjects.forEach(subject => {
        const option = document.createElement('option');
        option.value = subject.code;
        option.text = subject.name;
        subjectSelector.appendChild(option);
    });
});

// Handle button click and fetch attendance records
document.getElementById('submitSubject').addEventListener('click', () => {
    const selectedSubjectCode = document.getElementById('subjectSelector').value;
    const username = "HB"; // Hardcoded for demonstration, replace with logged-in user's username

    if (!selectedSubjectCode) {
        alert('Please select a subject first!');
        return;
    }

    // Fetch attendance data for the selected subject and student
    fetch(`${baseUrl}/getAttendance?username=${username}&subjectCode=${selectedSubjectCode}`)
        .then(response => response.json())
        .then(data => {
            displayAttendance(data);
        })
        .catch(error => console.error('Error fetching attendance:', error));
});

// Function to display attendance
function displayAttendance(data) {
    const attendanceDiv = document.getElementById('attendanceData');
    attendanceDiv.innerHTML = ''; // Clear previous data

    if (data) {
        attendanceDiv.innerHTML = `
            <h2>${data.studentName} (${data.USN})</h2>
            <p>Subject: ${data.subjectName}</p>
            <p>Total Classes: ${data.totalClasses}</p>
            <p>Attended Classes: ${data.attendedClasses}</p>
            <p>Attendance Percentage: ${data.attendancePercentage}%</p>
        `;
    } else {
        attendanceDiv.innerHTML = '<p>No attendance records found for this subject.</p>';
    }
}
