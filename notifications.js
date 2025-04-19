const baseUrl = 'http://localhost:1743'; // Backend URL

// Function to send notifications
async function sendNotifications() {
    const percentage = document.getElementById('percentage').value;

    // Validate input
    if (!percentage || percentage < 1 || percentage > 100) {
        alert('Please enter a valid attendance percentage threshold (1-100)');
        return;
    }

    try {
        const response = await fetch(`${baseUrl}/send-notifications`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ percentage }),
        });

        const data = await response.json();

        if (data.success) {
            alert(data.message);
            displayLowAttendanceStudents(data.students);
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.error('Error sending notifications:', error);

        // Notify the user
        alert('Failed to send notifications. Please check the email configuration and try again.');
    }
}

function displayLowAttendanceStudents(students) {
    const studentList = document.getElementById('studentList');
    studentList.innerHTML = ''; // Clear previous list

    students.forEach(student => {
        const listItem = document.createElement('li');
        listItem.textContent = `${student.firstname} ${student.lastname} (${student.USN}) - ${student.subjectName}: ${student.attendance}% attendance`;
        studentList.appendChild(listItem);
    });

    // Show the student details area
    document.getElementById('studentDetails').style.display = 'block';
}


// Function to send individual email notification using NodeMailer
function sendEmail(to, subject, message) {
    // Configure NodeMailer transport
    const nodemailer = require('nodemailer');
    let transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: 'smartattend123@gmail.com', // Replace with your Gmail account
            pass: 'ebvr aumu osgc fban' // Replace with your Gmail password
        }
    });

    // Setup email data
    let mailOptions = {
        from: 'smartattend123@gmail.com', // Sender address
        to: to, // List of receivers
        subject: subject, // Subject line
        text: message // Plain text body
    };

    // Send email
    transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
            return console.error('Error sending email:', error);
        }
        console.log(`Notification sent to ${to} for subject: ${subject}.`);
    });
}