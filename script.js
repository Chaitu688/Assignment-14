const API = "http://localhost:3001/api";

const form = document.getElementById("student-form");
const formTitle = document.getElementById("form-title");
const submitButton = document.getElementById("submit-button");
const cancelButton = document.getElementById("cancel-edit");
const addButton = document.getElementById("add-student-trigger");
const refreshButton = document.getElementById("refresh-button");
const searchButton = document.getElementById("search-button");
const searchInput = document.getElementById("search-input");
const statusMessage = document.getElementById("status-message");
const formMessage = document.getElementById("form-message");
const tableBody = document.getElementById("student-table-body");
const details = document.getElementById("student-details");
const modal = document.getElementById("form-modal");
const backdrop = document.getElementById("modal-backdrop");

let editId = null;

const setStatus = (message) => {
  statusMessage.textContent = message || "";
};

const setFormMessage = (message) => {
  formMessage.textContent = message || "";
};

const showModal = () => modal.classList.remove("hidden");
const hideModal = () => modal.classList.add("hidden");

const resetForm = () => {
  form.reset();
  form.rollno.disabled = false;
  editId = null;
  formTitle.textContent = "Add Student";
  submitButton.textContent = "Add Student";
  setFormMessage("");
};

const getFormData = () => ({
  name: form.name.value.trim(),
  rollno: Number(form.rollno.value),
  course: form.course.value.trim(),
  age: Number(form.age.value),
  email: form.email.value.trim(),
  city: form.city.value.trim()
});

const request = async (url, options = {}) => {
  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
};

const showDetails = (student) => {
  details.innerHTML = `
    <p><strong>ID:</strong> ${student._id || ""}</p>
    <p><strong>Name:</strong> ${student.name}</p>
    <p><strong>Roll Number:</strong> ${student.rollno}</p>
    <p><strong>Course:</strong> ${student.course}</p>
    <p><strong>Age:</strong> ${student.age}</p>
    <p><strong>Email:</strong> ${student.email}</p>
    <p><strong>City:</strong> ${student.city}</p>
  `;
};

const renderStudents = (students) => {
  if (!students.length) {
    tableBody.innerHTML = `<tr><td colspan="7" class="empty-state">No students found.</td></tr>`;
    return;
  }

  tableBody.innerHTML = students.map((student) => `
    <tr>
      <td>${student.name}</td>
      <td>${student.rollno}</td>
      <td>${student.course}</td>
      <td>${student.age}</td>
      <td>${student.email}</td>
      <td>${student.city}</td>
      <td>
        <button type="button" data-action="view" data-id="${student._id}">View</button>
        <button type="button" data-action="edit" data-id="${student._id}">Edit</button>
        <button type="button" data-action="delete" data-id="${student._id}">Delete</button>
      </td>
    </tr>
  `).join("");
};

const loadStudents = async (search = "") => {
  try {
    const query = search ? `?search=${encodeURIComponent(search)}` : "";
    const data = await request(`${API}/students${query}`);
    renderStudents(data.students || []);
    setStatus(`Loaded ${data.count} students`);
  } catch (error) {
    setStatus(error.message);
  }
};

const viewStudent = async (id) => {
  try {
    const student = await request(`${API}/students/view/${id}`);
    showDetails(student);
    setStatus("Student loaded");
  } catch (error) {
    setStatus(error.message);
  }
};

const editStudent = async (id) => {
  try {
    const data = await request(`${API}/students/edit/${id}`);
    const student = data.student;

    form.name.value = student.name;
    form.rollno.value = student.rollno;
    form.rollno.disabled = true;
    form.course.value = student.course;
    form.age.value = student.age;
    form.email.value = student.email;
    form.city.value = student.city;

    editId = id;
    formTitle.textContent = "Edit Student";
    submitButton.textContent = "Update Student";
    setFormMessage("");
    showModal();
  } catch (error) {
    setStatus(error.message);
  }
};

const deleteStudent = async (id) => {
  if (!confirm("Do you want to delete this student?")) {
    return;
  }

  try {
    const data = await request(`${API}/students/delete/${id}`);
    setStatus(data.message);
    details.textContent = "Select View to see student details here.";
    loadStudents(searchInput.value.trim());
  } catch (error) {
    setStatus(error.message);
  }
};

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  try {
    const url = editId ? `${API}/students/update/${editId}` : `${API}/students/add`;
    setFormMessage("");

    const data = await request(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(getFormData())
    });

    setStatus(data.message);
    showDetails(data.student);
    resetForm();
    hideModal();
    loadStudents(searchInput.value.trim());
  } catch (error) {
    setStatus(error.message);
    setFormMessage(error.message);
  }
});

addButton.addEventListener("click", () => {
  resetForm();
  showModal();
});

cancelButton.addEventListener("click", () => {
  resetForm();
  hideModal();
});

backdrop.addEventListener("click", () => {
  resetForm();
  hideModal();
});

refreshButton.addEventListener("click", () => {
  searchInput.value = "";
  loadStudents();
});

searchButton.addEventListener("click", () => {
  loadStudents(searchInput.value.trim());
});

tableBody.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const { action, id } = button.dataset;

  if (action === "view") viewStudent(id);
  if (action === "edit") editStudent(id);
  if (action === "delete") deleteStudent(id);
});

loadStudents();
