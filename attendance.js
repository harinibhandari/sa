const baseUrl = 'http://localhost:1743'; // Backend URL

// Fetch the teacher's subject codes on page load
async function loadSubjectCodes() {
    const username = localStorage.getItem('username');

    if (!username) {
        alert('No username found! Please log in.');
        window.location.href = 'index.html';
        return;
    }

    try {
        const response = await fetch(`${baseUrl}/profile?username=${username}`);
        const teacher = await response.json();

        if (teacher && teacher.subjectcode) {
            const subjectCodeDropdown = document.getElementById('subjectCode');
            subjectCodeDropdown.innerHTML = ''; // Clear existing options

            teacher.subjectcode.forEach(code => {
                const option = document.createElement('option');
                option.value = code;
                option.textContent = code;
                subjectCodeDropdown.appendChild(option);
            });
        } else {
            alert('No subject codes found for this teacher.');
        }
    } catch (error) {
        console.error('Error loading subject codes:', error);
        alert('Error loading subject codes.');
    }
}

// Load students and their attendance for the selected subject code
async function loadStudents() {
    const subjectCode = document.getElementById('subjectCode').value;

    if (!subjectCode) {
        alert('Please select a subject code.');
        return;
 }

    try {
        const response = await fetch(`${baseUrl}/students?subjectCode=${subjectCode}`);
        const students = await response.json();
        const studentsTableBody = document.getElementById('studentsTable').querySelector('tbody');
        studentsTableBody.innerHTML = ''; // Clear existing rows

        students.forEach(student => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${student.firstname} ${student.lastname} (${student.USN})</td>
                <td>
                    <select id="attendance-${student._id}">
                        <option value="Present">Present</option>
                        <option value="Absent">Absent</option>
                    </select>
                </td>
                <td>
                    <button onclick="markAttendance('${student._id}')">Mark</button>
                </td>
            `;
            studentsTableBody.appendChild(row);
        });
    } catch (error) {
        console.error('Error loading students:', error);
        alert('Error loading students.');
    }
}

async function markAttendance(studentId) {
    const date = document.getElementById('calendar').value;
    const status = document.getElementById(`attendance-${studentId}`).value;
    const subjectCode = document.getElementById('subjectCode').value;

    if (!date) {
        alert('Please select a date.');
        return;
    }

    try {
        const response = await fetch(`${baseUrl}/mark-attendance`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ studentId, date, subjectCode, status }),
        });

        const result = await response.json();
        if (result.success) {
            alert('Attendance marked successfully!');
        } else {
            alert('Failed to mark attendance: ' + result.error);
        }
    } catch (error) {
        console.error('Error marking attendance:', error);
        alert('Error marking attendance.');
    }
}

// Call loadSubjectCodes on page load
window.onload = loadSubjectCodes;