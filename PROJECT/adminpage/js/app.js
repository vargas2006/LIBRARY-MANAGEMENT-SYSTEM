
const body = document.querySelector("body");
const sidebar = body.querySelector(".sidebar");
const toggle = body.querySelector(".toggle");
const modeSwitch = body.querySelector(".toggle-switch");
const modeText = body.querySelector(".mode-text");

toggle.addEventListener("click", () => {
    sidebar.classList.toggle("close");
});


// =============================
// GLOBAL DATA
// =============================

let books = [];
let borrowers = [];

// =============================
// SPA NAVIGATION
// =============================

document.addEventListener("DOMContentLoaded", () => {

    const mainContent = document.getElementById("main-content");
    const links = document.querySelectorAll(".nav-link a");

    function loadPage(page) {
        const ts = new Date().getTime();
        fetch("pages/" + page + ".html?t=" + ts)
            .then(response => {
                if (!response.ok) {
                    throw new Error("Page not found");
                }
                return response.text();
            })
            .then(data => {
                mainContent.innerHTML = data;

                if (page === "dashboard") {
                    initDashboard();
                }

                if (page === "manage-books") {
                    renderBooks();
                }

                if (page === "borrowers") {
                    renderBorrowers();
                }

                if (page === "borrowed-books") {
                    renderTransactions('borrowed', 'borrowed-table');
                }

                if (page === "returned-books") {
                    renderTransactions('returned', 'returned-table');
                }

                if (page === "reports") {
                    initReports();
                }
            })
            .catch(error => {
                console.error(error);
                mainContent.innerHTML = "<h2>Error loading page</h2>";
            });
    }

    links.forEach(link => {
        link.addEventListener("click", function (e) {
            e.preventDefault();
            const page = this.getAttribute("data-page");
            loadPage(page);
        });
    });

    loadPage("dashboard");
});

// =============================
// DASHBOARD & REPORTS (Charts)
// =============================

let dashboardChartInstance = null;
let reportsChartInstance = null;

async function initDashboard() {
    try {
        const res = await fetch("../api/chart_data.php");
        const data = await res.json();

        if (data.status === "success") {
            // Numbers
            const totalBooks = document.getElementById('totalBooks');
            const borrowedBooks = document.getElementById('borrowedBooks');
            const returnedBooks = document.getElementById('returnedBooks');
            const totalBorrowers = document.getElementById('totalBorrowers');

            if (totalBooks) totalBooks.innerText = data.stats.availableBooks + data.stats.activeBorrowers; // approx total
            if (borrowedBooks) borrowedBooks.innerText = data.stats.monthBorrows; // Using month borrows as proxy
            if (returnedBooks) returnedBooks.innerText = "N/A";
            if (totalBorrowers) totalBorrowers.innerText = data.stats.activeBorrowers;

            // Chart: Books by Category
            const ctx = document.getElementById('dashboardChart');
            if (ctx) {
                if (dashboardChartInstance) dashboardChartInstance.destroy();

                const categories = data.charts.booksByCategory.map(item => item.category);
                const counts = data.charts.booksByCategory.map(item => item.count);

                dashboardChartInstance = new Chart(ctx, {
                    type: 'pie',
                    data: {
                        labels: categories,
                        datasets: [{
                            data: counts,
                            backgroundColor: ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe']
                        }]
                    },
                    options: { responsive: true, maintainAspectRatio: false }
                });
            }
        }
    } catch (err) { console.error(err); }
}

async function initReports() {
    try {
        const res = await fetch("../api/chart_data.php");
        const data = await res.json();

        if (data.status === "success") {
            const booksBorrowedMonth = document.getElementById('booksBorrowedMonth');
            const overdueBooks = document.getElementById('overdueBooks');
            const activeBorrowers = document.getElementById('activeBorrowers');
            const availableBooks = document.getElementById('availableBooks');

            if (booksBorrowedMonth) booksBorrowedMonth.innerText = data.stats.monthBorrows;
            if (overdueBooks) overdueBooks.innerText = data.stats.overdue;
            if (activeBorrowers) activeBorrowers.innerText = data.stats.activeBorrowers;
            if (availableBooks) availableBooks.innerText = data.stats.availableBooks;

            // Chart: Borrow History (Bar Chart)
            const ctx = document.getElementById('reportsChart');
            if (ctx) {
                if (reportsChartInstance) reportsChartInstance.destroy();

                const months = data.charts.borrowHistory.map(item => item.month);
                const counts = data.charts.borrowHistory.map(item => item.borrow_count);

                reportsChartInstance = new Chart(ctx, {
                    type: 'bar',
                    data: {
                        labels: months,
                        datasets: [{
                            label: 'Books Borrowed',
                            data: counts,
                            backgroundColor: '#3b82f6',
                            borderRadius: 4
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        scales: {
                            y: { beginAtZero: true, ticks: { precision: 0 } }
                        }
                    }
                });
            }
        }
    } catch (err) { console.error(err); }
}

// =============================
// MANAGE BOOKS 
// =============================

async function fetchBooks() {
    try {
        const res = await fetch("../api/books.php");
        books = await res.json();
    } catch (err) { console.error(err); }
}

async function renderBooks() {
    await fetchBooks();
    const bookTable = document.getElementById('book-table');
    if (!bookTable) return;

    bookTable.innerHTML = '';

    books.forEach((book) => {
        const row = document.createElement('tr');

        row.innerHTML = `
            <td>${book.id}</td>
            <td>
                ${book.cover_image ? `<img src="${book.cover_image}" style="width:40px;height:60px;object-fit:cover;border-radius:4px;margin-right:8px;vertical-align:middle;">` : ''}
                ${book.title}
            </td>
            <td>${book.author}</td>
            <td>${book.category}</td>
            <td>${book.status}</td>
            <td>
                <button class="delete-btn" data-id="${book.id}" 
                    style="padding:5px 10px;border:none;background:red;color:white;border-radius:4px;cursor:pointer;">
                    Delete
                </button>
            </td>
        `;

        bookTable.appendChild(row);
    });
}

// =============================
// BORROWERS & TRANSACTIONS
// =============================

async function renderBorrowers() {
    try {
        const res = await fetch("../api/borrowers.php");
        const users = await res.json();
        const tbody = document.getElementById('borrowers-table');
        if (!tbody) return;
        tbody.innerHTML = '';
        users.forEach(u => {
            tbody.innerHTML += `<tr>
                <td>${u.id}</td>
                <td>${u.fullname}</td>
                <td>${u.email}</td>
                <td>${u.created_at}</td>
            </tr>`;
        });
    } catch (err) { console.error(err); }
}

async function renderTransactions(type, tableId) {
    try {
        const res = await fetch(`../api/transactions.php?action=${type}`);
        const transactions = await res.json();
        const tbody = document.getElementById(tableId);
        if (!tbody) return;
        tbody.innerHTML = '';
        transactions.forEach(t => {
            tbody.innerHTML += `<tr>
                <td>${t.transaction_id}</td>
                <td>${t.book_id}</td>
                <td>${t.title}</td>
                <td>${t.fullname}</td>
                <td>${t.borrow_date}</td>
                ${type === 'returned' ? `<td>${t.return_date}</td>` : ''}
            </tr>`;
        });
    } catch (err) { console.error(err); }
}

// =============================
// EVENT DELEGATION
// =============================

document.body.addEventListener('click', async function (e) {
    if (e.target.id === 'addBookBtn') {
        document.getElementById('bookModal').style.display = 'flex';
    }

    if (e.target.id === 'closeModal') {
        document.getElementById('bookModal').style.display = 'none';
    }

    if (e.target.classList.contains('delete-btn')) {
        const id = e.target.dataset.id;
        if (confirm("Delete this book?")) {
            await fetch(`../api/books.php?id=${id}`, { method: 'DELETE' });
            renderBooks();
        }
    }

    // Admin logout button logic
    if (e.target.closest('a') && e.target.closest('a').innerText.trim() === 'Logout') {
        e.preventDefault();
        try {
            await fetch("../api/auth.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "logout" })
            });
            window.location.href = "../LOGIN/login.html";
        } catch (err) { console.error(err); }
    }
});

document.body.addEventListener('submit', async function (e) {
    if (e.target.id === 'bookForm') {
        e.preventDefault();

        const fileInput = document.getElementById('bookCover');
        const file = fileInput ? fileInput.files[0] : null;

        const newBook = {
            title: document.getElementById('bookTitle').value.trim(),
            author: document.getElementById('bookAuthor').value.trim(),
            category: document.getElementById('bookCategory').value.trim(),
            status: document.getElementById('bookStatus') ? document.getElementById('bookStatus').value : 'Available',
            cover_image: null
        };

        const saveBookData = async (dataPayload) => {
            await fetch("../api/books.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(dataPayload)
            });
            renderBooks();
            document.getElementById('bookModal').style.display = 'none';
            e.target.reset();
        };

        if (file) {
            const reader = new FileReader();
            reader.onload = function (event) {
                newBook.cover_image = event.target.result;
                saveBookData(newBook);
            };
            reader.readAsDataURL(file);
        } else {
            saveBookData(newBook);
        }
    }
});