let borrowBooksInterval;

export async function initBorrowBooks() {
    const tableBody = document.getElementById("borrow-book-table");

    if (borrowBooksInterval) clearInterval(borrowBooksInterval);

    async function renderBooks() {
        try {
            const res = await fetch("../api/books.php");
            let books = await res.json();
            tableBody.innerHTML = "";

            if (!Array.isArray(books) || books.length === 0) {
                tableBody.innerHTML = `
                    <tr>
                        <td colspan="6" style="text-align:center; padding:20px;">
                            No books available yet.
                        </td>
                    </tr>
                `;
                return;
            }

            books.forEach((book) => {
                const row = document.createElement("tr");

                row.innerHTML = `
                    <td data-label="Book ID">${book.id}</td>
                    <td data-label="Title">${book.title}</td>
                    <td data-label="Author">${book.author}</td>
                    <td data-label="Category">${book.category}</td>
                    <td data-label="Status">
                        <span class="status-badge ${book.status === "Borrowed" ? "borrowed" : "available"}">
                            ${book.status}
                        </span>
                    </td>
                    <td data-label="Action">
                        <button class="btn-primary"
                            ${book.status === "Borrowed" ? "disabled" : ""}
                            data-id="${book.id}">
                            Borrow
                        </button>
                    </td>
                `;

                tableBody.appendChild(row);
            });
        } catch (err) { console.error(err); }
    }

    if (!tableBody.dataset.listenerAttached) {
        tableBody.addEventListener("click", async e => {
            if (e.target.tagName === "BUTTON" && e.target.dataset.id !== undefined) {
                const id = e.target.dataset.id;
                try {
                    const res = await fetch("../api/transactions.php?action=borrow", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ book_id: id })
                    });
                    const data = await res.json();
                    if (data.status === "success") {
                        alert("Book borrowed!");
                        renderBooks();
                    } else {
                        alert(data.message || "Failed to borrow book.");
                        if (data.message === "Unauthorized") window.location.href = "../LOGIN/login.html";
                    }
                } catch (err) { console.error(err); }
            }
        });
        tableBody.dataset.listenerAttached = 'true';
    }

    renderBooks();
    borrowBooksInterval = setInterval(renderBooks, 5000);
}
