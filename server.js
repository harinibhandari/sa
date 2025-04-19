const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const nodemailer = require('nodemailer');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/sa', { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.error('MongoDB connection error:', err.message));

// Define student and teacher schemas
const studentSchema = new mongoose.Schema({
    username: String,
    password: String,
    email: String,
    phno: String,
    attendance: [
        {
            subjectCode: String,
            subjectName: String, // Add subject name here
            records: [
                {
                    date: Date,
                    status: String
                }
            ]
        }
    ],
    firstname: String,
    lastname: String,
    USN: String
});

const teacherSchema = new mongoose.Schema({
    username: String,
    password: String,
    email: String,
    phno: String,
    firstname: String,
    lastname: String,
    subjects: [String],
    subjectcode: [String]
});
const assignmentSchema = new mongoose.Schema({
    subject: { type: String, required: true },
    question: { type: String, required: true },
    submissionDate: { type: Date, required: true }
});
// Create models for students and teachers
const Student = mongoose.model('Student', studentSchema);
const Teacher = mongoose.model('Teacher', teacherSchema);
const Assignment = mongoose.model('Assignment', assignmentSchema);
// Login API
app.post('/login', async (req, res) => {
    const { username, password, role } = req.body;

    let user = null;

    if (role === 'student') {
        user = await Student.findOne({ username, password });
    } else if (role === 'teacher') {
        user = await Teacher.findOne({ username, password });
    }

    if (user) {
        res.json({ success: true, user });
    } else {
        res.json({ success: false, message: 'Invalid credentials' });
    }
});
// Fetch attendance for a student by username
app.get('/student-attendance', async (req, res) => {
    const { username } = req.query; // Extract logged-in username from query

    if (!username) {
        return res.status(400).json({ error: 'Username is required' });
    }

    try {
        // Find student data by username
        const student = await Student.findOne({ username });
        if (!student) {
            return res.status(404).json({ error: 'Student not found' });
        }

        // Send back the student's profile and attendance details
        res.json({
            firstname: student.firstname,
            lastname: student.lastname,
            USN: student.USN,
            attendance: student.attendance,
        });
    } catch (error) {
        console.error('Error fetching attendance:', error.message);
        res.status(500).json({ error: 'Failed to fetch attendance' });
    }
});

// Fetch teacher profile by username
app.get('/profile', async (req, res) => {
    const { username } = req.query;

    if (!username) {
        return res.status(400).json({ error: 'Username is required' });
    }

    try {
        const teacher = await Teacher.findOne({ username });
        if (!teacher) {
            return res.status(404).json({ error: 'Teacher not found' });
        }

        res.json({
            firstname: teacher.firstname,
            lastname: teacher.lastname,
            email: teacher.email,
            phno: teacher.phno,
            subjects: teacher.subjects,
            subjectcode: teacher.subjectcode, // Ensure this field is included
        });
    } catch (error) {
        console.error('Error fetching teacher profile:', error.message);
        res.status(500).json({ error: 'Failed to fetch profile', details: error.message });
    }
});

app.get('/students', async (req, res) => {
    const { subjectCode } = req.query;

    try {
        const filter = subjectCode ? { 'attendance.subjectCode': subjectCode } : {};
        const students = await Student.find(filter);
        res.json(students);
    } catch (error) {
        console.error('Error fetching students:', error.message);
        res.status(500).json({ error: 'Failed to fetch students' });
    }
});
app.get('/student-profile', async (req, res) => {
    const { username } = req.query;

    try {
        const student = await Student.findOne({ username });
        if (!student) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }

        res.json({ success: true, profile: student });
    } catch (error) {
        console.error('Error fetching student profile:', error.message);
        res.status(500).json({ success: false, message: 'Failed to fetch profile' });
    }
});

app.post('/mark-attendance', async (req, res) => {
    const { studentId, date, subjectCode, status, subjectName } = req.body;

    try {
        // Fetch the student record by ID
        const student = await Student.findById(studentId);
        if (!student) {
            return res.status(404).json({ error: 'Student not found' });
        }

        // Normalize date to a string format (YYYY-MM-DD)
        const formattedDate = new Date(date).toISOString().split('T')[0];

        // Find or create the attendance entry for the selected subject code
        let subjectAttendance = student.attendance.find(att => att.subjectCode === subjectCode);

        if (subjectAttendance) {
            // Check if the attendance record for the specific date already exists
            const existingRecord = subjectAttendance.records.find(record => record.date.toISOString().split('T')[0] === formattedDate);

            if (existingRecord) {
                return res.status(400).json({ error: 'Attendance has already been marked for this date' });
            } else {
                // Add new attendance record
                subjectAttendance.records.push({ date: formattedDate, status });
            }
        } else {
            // If no attendance entry for the subject code, create one
            student.attendance.push({
                subjectCode,
                subjectName, // Pass subject name from the request body
                records: [{ date: formattedDate, status }]
            });
        }

        // Save the updated student data
        await student.save();

        res.json({ success: true, message: 'Attendance marked successfully' });
    } catch (error) {
        console.error('Error marking attendance:', error.message);
        res.status(500).json({ error: 'Failed to mark attendance' });
    }
});
app.post('/assignments', async (req, res) => {
    try {
        const assignment = new Assignment(req.body);
        await assignment.save();
        res.status(201).json({ message: 'Assignment added successfully!' });
    } catch (error) {
        res.status(500).json({ message: 'Failed to add assignment', error });
    }
});

// Fetch all assignments
app.get('/assignments', async (req, res) => {
    try {
        const assignments = await Assignment.find();
        res.status(200).json(assignments);
    } catch (error) {
        res.status(500).json({ message: 'Failed to fetch assignments', error });
    }
});


// Endpoint to fetch teacher profile by username
app.get('/teacher-profile', async (req, res) => {
    const { username } = req.query;

    try {
        const teacher = await Teacher.findOne({ username });
        if (teacher) {
            res.json(teacher);
        } else {
            res.status(404).json({ error: 'Teacher profile not found' });
        }
    } catch (error) {
        console.error('Error fetching teacher profile:', error.message);
        res.status(500).json({ error: 'Failed to fetch profile' });
    }
});
app.post('/logout', (req, res) => {
    // Perform logout logic, e.g., destroy session
    req.session.destroy((err) => {
        if (err) {
            console.error("Error during logout:", err);
            return res.status(500).json({ message: "Logout failed" });
        }
        res.status(200).json({ message: "Logout successful" });
    });
});

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'smartattend123@gmail.com', // Your Gmail address
        pass: 'ebvr aumu osgc fban', // Your Gmail password or App-specific password
    },
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'notifications.html'));
});

app.post('/send-notifications', async (req, res) => {
    const { percentage } = req.body;

    try {
        // Fetch all students
        const students = await Student.find();

        const belowThresholdRecords = [];

        students.forEach(student => {
            student.attendance.forEach(subjectData => {
                const totalClasses = subjectData.records.length;
                const attendedClasses = subjectData.records.filter(record => record.status === 'Present').length;

                const attendancePercentage = totalClasses > 0
                    ? (attendedClasses / totalClasses) * 100
                    : 0;

                // Check if attendance is below threshold
                if (attendancePercentage < percentage) {
                    belowThresholdRecords.push({
                        firstname: student.firstname,
                        lastname: student.lastname,
                        email: student.email, // Include the email address
                        USN: student.USN,
                        subjectName: subjectData.subjectName,
                        attendance: attendancePercentage.toFixed(2),
                    });
                }
            });
        });

        if (belowThresholdRecords.length > 0) {
            // Notify students
            belowThresholdRecords.forEach(({ firstname, email, subjectName }) => {
                if (email) { // Ensure email is defined
                    sendEmail(
                        email,
                        `Attendance Alert: ${subjectName}`,
                        `Dear ${firstname}, your attendance in ${subjectName} is below the required threshold. Please attend more classes.`
                    );
                } else {
                    console.error(`Email is missing for student: ${firstname}`);
                }
            });

            res.json({
                success: true,
                message: 'Notifications sent successfully.',
                students: belowThresholdRecords,
            });
        } else {
            res.json({ success: false, message: 'No students with attendance below the threshold.' });
        }
    } catch (error) {
        console.error('Error processing notifications:', error);
        res.status(500).json({ success: false, message: 'Failed to process notifications.' });
    }
});

// Function to send email
function sendEmail(to, subject, body) {
    if (!to) {
        console.error('Email recipient is undefined. Skipping...');
        return;
    }

    const mailOptions = {
        from: 'smartattend123@gmail.com',
        to: to,
        subject: subject,
        text: body,
    };

    transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
            console.error(`Error sending email to ${to}: ${error}`);
        } else {
            console.log(`Notification sent to ${to}.`);
        }
    });
}

// Function to send email


app.get('/getSubjects', async (req, res) => {
    const { username } = req.query;

    try {
        const student = await Student.findOne({ username });
        if (!student) return res.status(404).json({ message: 'Student not found' });

        const subjects = student.attendance.map(subject => ({
            subjectCode: subject.subjectCode,
            subjectName: subject.subjectName
        }));

        res.json(subjects);
    } catch (error) {
        res.status(500).send('Error fetching subjects');
    }
});

app.get('/getAttendance', async (req, res) => {
    const { username, subjectCode } = req.query;

    if (!username || !subjectCode) {
        return res.status(400).json({ error: 'Username and Subject Code are required' });
    }

    try {
        const student = await Student.findOne({ username });
        if (!student) {
            return res.status(404).json({ error: 'Student not found' });
        }

        // Find the specific subject's attendance
        const subjectAttendance = student.attendance.find(
            att => att.subjectCode === subjectCode
        );

        if (!subjectAttendance) {
            return res.status(404).json({ error: 'No attendance records found for this subject' });
        }

        // Calculate attendance percentage
        const totalClasses = subjectAttendance.records.length;
        const attendedClasses = subjectAttendance.records.filter(record => record.status === 'Present').length;
        const attendancePercentage = totalClasses > 0
            ? ((attendedClasses / totalClasses) * 100).toFixed(2)
            : 0;

        res.json({
            studentName: `${student.firstname} ${student.lastname}`,
            USN: student.USN,
            subjectName: subjectAttendance.subjectName,
            totalClasses,
            attendedClasses,
            attendancePercentage,
        });
    } catch (error) {
        console.error('Error fetching attendance:', error.message);
        res.status(500).json({ error: 'Failed to fetch attendance' });
    }
});

// Server setup
app.listen(1743, () => {
    console.log('Server running on port 1119');
});
