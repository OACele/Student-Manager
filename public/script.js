const API_URL = "http://localhost:3000/students";

document.addEventListener("DOMContentLoaded", () => {
loadStudents();
});

document.getElementById("student-form").addEventListener("submit",async (e) => {
e.preventDefault();

const S_NAME =document.getElementById("S_NAME").value.trim();
const S_SURNAME =document.getElementById("S_SURNAME").value.trim();
const S_EMAIL =document.getElementById("S_EMAIL").value.trim();


//Basic clent side validation for form submission 
if (!S_NAME || !S_SURNAME || !S_EMAIL){
alert("Please fill in all student details (Name, Surname, Email).");
return; //Stop the function if validation fails
}

try {
const response = await fetch(API_URL, {
method: "POST",
headers: {"Content-Type":"application/json"},
body: JSON.stringify({ S_NAME, S_SURNAME, S_EMAIL})
});

//Aways attempt to parse the ressne as JSN even if its an error.
//The server is now gauranteed t send JSON resposnes ft errrrs and success
const result = await response.json();

if(!response.ok) { //Check if the HTTP status code is NOT in the 200-299 response
console.error("Error adding student (backend reponse):",result);
alert ( `Error adding student: ${result.message || result.error || 'Unknown Error'}`);
return; //Stop execting iif there was a server side error
}   

console.log("Student added successfully:",result);
alert(result.message);//Display the success message from the server 
e.target.reset(); //Clear the form fields
loadStudents();
} catch (error) {
// This catch block hande s ntework errors or issues with parsing JSON
console.error("Error adding student (network or JSON parsing issue):",error);
alert("A networ errror ooccured r the servers response was invald lease chec yur browsers cnsole for details");

}});

async function loadStudents() {
try {
const response = await fetch(API_URL);

if (!response.ok) { // Checkk id the HTT status code is not in the 200-29 range
const errorData= await response.json();//Attempt to arse error as Json
console.error("Error fetching students(backend response):", errorData);
alert(`Error loading students: ${errorData.message || errorData.error || 'Unknown Error'}`);
return; //Stp execution if there was a server-side Error

}

const students = await response .json();//Parse the successful JSON response

const tbody = document.getElementById("student-table-body");
tbody.innerHTML = "";//Clear existing rows in the table

if (students.length === 0) {
tbody.innerHTML = '<tr><td colspan="5">No Students found. Add Some!</td></tr>';
return;
}

students.forEach (student => {
    const row = document.createElement("tr")
    row.innerHTML = `
    <td>${student.ID}</td>
    <td> <input type="text" value="${student.S_NAME}" data-original = "${student.S_NAME}"/> </td>
<td> <input type="text" value="${student.S_SURNAME}" data-original = "${student.S_SURNAME}"/> </td>
<td><input type="email" value="${student.S_EMAIL}" data-original = "${student.S_EMAIL}"/></td>
<td></td>
<button class="update" onclick="updateStudent(${student.ID}, this)">Update</button>
<button class="delete" onclick="deleteStudent(${student.ID}, this)">Delete</button>
</td>
`;
tbody.appendChild(row);
});
} catch (error) {
    console.error("Error fetching students(networ or JSON parsing issue):", error);
    alert("A netwr errr ccureed r ther server's response was invalid. Please check yor browsers console details.");
}
}

async function updateStudent(id,btn) {
    const row  = btn.closest("tr");
    const S_NAME_input = row.children[1].children[0];
    const S_SURNAME_input = row.children[2].children[0];
    const S_EMAIL_input = row.children[3].children[0];

    const S_NAME = S_NAME_input.value.trim();
    const S_SURNAME = S_SURNAME_input.value.trim();
    const S_EMAIL = S_EMAIL_input.value.trim();

    if (S_NAME === S_NAME_input.dataset.original &&
    S_SURNAME === S_SURNAME_input.dataset.original &&
    S_EMAIL === S_EMAIL_input.dataset.original) {
        alert("No changes detected. Nothing to update.");
        return;
    }

if (!S_NAME || !S_SURNAME || !S_EMAIL) {
    alert("All fields (Name,Surname,Email) are required for update.");
    return;
}

try {
    const response = await fetch(`${API_URL}/${id}`,{
        method:"PUT",
        headers:{"Content-Type":"application/json"},
            body: JSON.stringify({S_NAME,S_SURNAME,S_EMAIL})
    });

    const result = await response.json();

    if (!response.ok) {
      console.error(`Error updating student ${id} (backend response):`,result);
alert(`Error updating student:${result.message|| result.error || 'Unknown error'}`);
return;
    }

    console.log("Student updated:", result);
    alert(result.message);
    loadStudents();
   } catch(error) {
        console.error(`Error updating student ID ${id} (network or JSON parsing issue): `, error);
        alert("A network error occred or the servers response was invalid. Please check your browsers console for details.");
    }

}
async function deleteStudent(id){
if (!confirm(`Are you sure you want to delete student with ID ${id}? This action cannot be undone.`)) {
    return; 
}

try {
    const response = await fetch(`${API_URL}/${id}`,{
        method: "DELETE"
    });

    const result = await response.json();

    if(!response.ok){
        console.error(`Error deleting student ID ${id} (backend response):`, result);
        alert(`Error deleting student: ${result.message || result.error || 'Unknown error'}`);
            return;
    }

    console.log("Student deleted:",result);
    alert(result.message);
    loadStudents();
} catch(error) {
    console.error(`Error deleting student ID ${id} (network or JSON parsing issue):`, error);
    alert("A netwro error occured or the server's response was invalid. Please check yor browser's console for details.");
}
}