let books = JSON.parse(localStorage.getItem("daybookData")) || [];
let activeBook = null;
let editingNote = null;
let noteId = Number(localStorage.getItem("myNoteId")) || 1;

// dom
let bookNameInput = document.querySelector("#bookName");
let addBookButton = document.querySelector("#addBookButton");
let bookList = document.querySelector("#bookList");
let noteArea = document.querySelector("#noteArea");
let bookTitle = document.querySelector("#bookTitle");
let noteForm = document.querySelector("#noteForm");
let saveButton = document.querySelector("#saveButton");

// save data in browser
function saveData() {
    localStorage.setItem("daybookData", JSON.stringify(books));
    localStorage.setItem("myNoteId", noteId);
}

// validate input
function isValid(text) {
    if (text.length < 2 || text.length > 50) {
        alert("Please enter 2 to 50 characters");
        return false;
    }
    return true;
}

// create notebook
addBookButton.addEventListener("click", () => {
    let name = bookNameInput.value.trim();
    if (!isValid(name)) return;

    let newBook = { name, notes: [] };
    books.push(newBook);
    bookNameInput.value = "";
    saveData();
    openBook(newBook);
});

// show notebook buttons
function renderBooks() {
    bookList.innerHTML = "";

    books.forEach((book) => {
        let button = document.createElement("button");
        button.type = "button";
        button.innerText = book.name;
        button.classList.toggle("selected", book === activeBook);
        button.addEventListener("click", () => openBook(book));
        bookList.appendChild(button);
    });
}

function openBook(book) {
    activeBook = book;
    noteArea.style.display = "block";
    bookTitle.innerText = book.name;
    resetForm();
    renderBooks();
    renderNotes();
}

function resetForm() {
    noteForm.reset();
    editingNote = null;
    saveButton.innerText = "Add Task";
}

// add or update a task
noteForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const formData = new FormData(noteForm);
    const noteData = Object.fromEntries(formData);
    noteData.title = noteData.title.trim();
    if (!isValid(noteData.title)) return;

    if (editingNote === null) {
        activeBook.notes.push({ id: noteId, status: "todo", ...noteData });
        noteId++;
    } else {
        Object.assign(editingNote, noteData);
    }

    saveData();
    resetForm();
    renderNotes();
});

// create a task card
function createNoteNode(note) {
    let card = document.createElement("div");
    card.classList.add("note", note.level);

    // Only static HTML here. Add user input using innerText.
    card.innerHTML = `
        <b class="note-title"></b>
        <p class="note-info"></p>
        <small class="note-level"></small>
        <div>
            <button class="next-btn" type="button">Next</button>
            <button class="edit-btn" type="button">Edit</button>
            <button class="delete-btn" type="button">Delete</button>
        </div>
    `;

    card.querySelector(".note-title").innerText = note.title;
    card.querySelector(".note-info").innerText = note.info;
    card.querySelector(".note-level").innerText = "Priority: " + note.level;

    let nextButton = card.querySelector(".next-btn");
    nextButton.hidden = note.status === "done";
    nextButton.addEventListener("click", () => moveNote(note.id));
    card.querySelector(".edit-btn").addEventListener("click", () => editNote(note.id));
    card.querySelector(".delete-btn").addEventListener("click", () => deleteNote(note.id));

    return card;
}

// show tasks of the active notebook
function renderNotes() {
    document.querySelectorAll("#todo, #doing, #done").forEach((column) => {
        column.innerHTML = "";
    });

    activeBook.notes.forEach((note) => {
        document.querySelector("#" + note.status).appendChild(createNoteNode(note));
    });
}

function findNote(id) {
    return activeBook.notes.find((note) => note.id === id);
}

function moveNote(id) {
    let note = findNote(id);
    note.status = note.status === "todo" ? "doing" : "done";
    saveData();
    renderNotes();
}

function editNote(id) {
    editingNote = findNote(id);
    noteForm.elements.title.value = editingNote.title;
    noteForm.elements.info.value = editingNote.info;
    noteForm.elements.level.value = editingNote.level;
    saveButton.innerText = "Update Task";
}

function deleteNote(id) {
    activeBook.notes = activeBook.notes.filter((note) => note.id !== id);
    resetForm();
    saveData();
    renderNotes();
}

renderBooks();
