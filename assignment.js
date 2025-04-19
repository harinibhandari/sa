const BACKEND_URL = "http://localhost:1743"; // Replace with your backend URL

// Simulated data: Fetch from profile in the real application
const userSubjects = [
    { code: "BCD501", name: "Software Engineering & Project Management" },
    { code: "BCD502", name: "Computer Network" },
    { code: "BCD503", name: "Theory of Computation" },
    { code: "BCD504", name: "Data Visualization Lab" },
    { code: "BCD515B", name: "Data Warehousing" },
    { code: "BCD586", name: "Mini Project" }
];

// Populate subject dropdown on page load
document.addEventListener("DOMContentLoaded", () => {
    const subjectSelect = document.getElementById("subject");
    userSubjects.forEach(subject => {
        const option = document.createElement("option");
        option.value = subject.code;
        option.textContent = `${subject.code} - ${subject.name}`;
        subjectSelect.appendChild(option);
    });

    // Add event listener for the form submission
    document.getElementById("submitAssignment").addEventListener("click", handleSubmit);
});

// Handle assignment form submission
async function handleSubmit() {
    const subject = document.getElementById("subject").value;
    const question = document.getElementById("question").value.trim();
    const submissionDate = document.getElementById("submissionDate").value;

    if (!subject || !question || !submissionDate) {
        alert("Please fill in all fields.");
        return;
    }

    const assignmentData = {
        subject,
        question,
        submissionDate,
        // Replace with logged-in user's name dynamically
    };

    try {
        const response = await fetch(`${BACKEND_URL}/assignments`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(assignmentData)
        });

        if (response.ok) {
            alert("Assignment submitted successfully!");
            document.getElementById("assignmentForm").reset();
        } else {
            const errorData = await response.json();
            alert(`Failed to submit assignment: ${errorData.message}`);
        }
    } catch (error) {
        console.error("Error submitting assignment:", error);
        alert("Failed to submit assignment. Please try again.");
    }
}
