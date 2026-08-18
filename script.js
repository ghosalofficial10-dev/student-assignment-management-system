const assignmentForm = document.getElementById("assignmentForm");
const assignmentTableBody = document.getElementById("assignmentTableBody");
const searchInput = document.getElementById("search");

const totalAssignments = document.getElementById("totalAssignments");
const pendingAssignments = document.getElementById("pendingAssignments");
const completedAssignments = document.getElementById("completedAssignments");


let assignments = [];


/* Load assignments from database */

async function loadAssignments() {

    try {

        const response = await fetch("/api/assignments");

        assignments = await response.json();

        displayAssignments();
        updateDashboard();

    } catch (error) {

        console.error("Failed to load assignments:", error);

    }
}


/* Add assignment */

assignmentForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const title = document.getElementById("title").value;
    const subject = document.getElementById("subject").value;
    const deadline = document.getElementById("deadline").value;
    const status = document.getElementById("status").value;


    try {

        const response = await fetch("/api/assignments", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                title: title,
                subject: subject,
                deadline: deadline,
                status: status
            })

        });


        const result = await response.json();


        if (!response.ok) {

            alert(result.error);
            return;

        }


        assignmentForm.reset();

        await loadAssignments();

        alert("Assignment added successfully.");

    } catch (error) {

        console.error("Failed to add assignment:", error);

        alert("Could not add assignment.");

    }

});


/* Display assignments */

function displayAssignments(list = assignments) {

    assignmentTableBody.innerHTML = "";

    list.forEach(function (assignment) {

        const row = document.createElement("tr");

        const statusClass =
            assignment.status === "Completed"
                ? "status-completed"
                : "status-pending";

        row.innerHTML = `
            <td>${assignment.id}</td>

            <td>${assignment.title}</td>

            <td>${assignment.subject}</td>

            <td>${assignment.deadline}</td>

            <td class="${statusClass}">
                ${assignment.status}
            </td>

            <td>
                <button
                    class="edit-btn"
                    onclick="editAssignment(${assignment.id})">
                    Edit
                </button>

                <button
                    class="delete-btn"
                    onclick="deleteAssignment(${assignment.id})">
                    Delete
                </button>
            </td>
        `;

        assignmentTableBody.appendChild(row);

    });
}

async function editAssignment(id) {

    const assignment = assignments.find(function (item) {
        return item.id === id;
    });

    if (!assignment) {
        return;
    }

    const title = prompt("Enter assignment title:", assignment.title);

    if (title === null) {
        return;
    }

    const subject = prompt("Enter subject:", assignment.subject);

    if (subject === null) {
        return;
    }

    const deadline = prompt("Enter deadline:", assignment.deadline);

    if (deadline === null) {
        return;
    }

    const status = prompt(
        "Enter status (Pending or Completed):",
        assignment.status
    );

    if (status === null) {
        return;
    }

    try {

        const response = await fetch(
            `/api/assignments/${id}`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    title: title,
                    subject: subject,
                    deadline: deadline,
                    status: status
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            alert(result.error);
            return;
        }

        alert("Assignment updated successfully.");

        await loadAssignments();

    } catch (error) {

        console.error("Failed to update assignment:", error);

        alert("Could not update assignment.");

    }
}

/* Delete assignment */

async function deleteAssignment(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this assignment?"
    );


    if (!confirmDelete) {
        return;
    }


    try {

        const response = await fetch(
            `/api/assignments/${id}`,
            {
                method: "DELETE"
            }
        );


        const result = await response.json();


        if (!response.ok) {

            alert(result.error);
            return;

        }


        await loadAssignments();

    } catch (error) {

        console.error("Failed to delete assignment:", error);

        alert("Could not delete assignment.");

    }

}


/* Dashboard counters */

function updateDashboard() {

    const total = assignments.length;


    const pending = assignments.filter(function (assignment) {

        return assignment.status === "Pending";

    }).length;


    const completed = assignments.filter(function (assignment) {

        return assignment.status === "Completed";

    }).length;


    totalAssignments.textContent = total;

    pendingAssignments.textContent = pending;

    completedAssignments.textContent = completed;

}


/* Search */

searchInput.addEventListener("input", function () {

    const searchText = searchInput.value.toLowerCase();


    const filteredAssignments = assignments.filter(
        function (assignment) {

            return (
                assignment.title
                    .toLowerCase()
                    .includes(searchText)

                ||

                assignment.subject
                    .toLowerCase()
                    .includes(searchText)
            );

        }
    );


    displayAssignments(filteredAssignments);

});


/* Start application */

loadAssignments();