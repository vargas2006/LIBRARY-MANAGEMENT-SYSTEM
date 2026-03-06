let myBorrowedInterval;

export async function initMyBorrowed() {
    const tableBody = document.getElementById("my-borrowed-table");

    if (myBorrowedInterval) clearInterval(myBorrowedInterval);

    async function fetchMyBorrowed() {
        try {
            const res = await fetch("../api/transactions.php?action=borrowed");
            const borrowed = await res.json();

            tableBody.innerHTML = "";

            if (!Array.isArray(borrowed) || borrowed.length === 0) {
                tableBody.innerHTML = "<tr><td colspan='5' style='text-align:center;'>No borrowed books yet.</td></tr>";
                return;
            }

            borrowed.forEach(t => {
                const row = document.createElement("tr");
                row.innerHTML = `
                    <td>${t.book_id}</td>
                    <td>${t.title}</td>
                    <td>${t.author}</td>
                    <td>${t.category}</td>
                    <td>
                        <button class="btn-primary" data-transid="${t.transaction_id}">Return</button>
                    </td>
                `;
                tableBody.appendChild(row);
            });

        } catch (err) { console.error(err); }
    }

    if (!tableBody.dataset.listenerAttached) {
        tableBody.addEventListener("click", async e => {
            if (e.target.tagName === "BUTTON" && e.target.dataset.transid !== undefined) {
                const transId = e.target.dataset.transid;
                try {
                    const res = await fetch("../api/transactions.php?action=return", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ transaction_id: transId })
                    });
                    const data = await res.json();
                    if (data.status === "success") {
                        alert("Book returned!");
                        fetchMyBorrowed();
                    } else {
                        alert(data.message || "Failed to return book.");
                    }
                } catch (err) { console.error(err); }
            }
        });
        tableBody.dataset.listenerAttached = 'true';
    }

    fetchMyBorrowed();

    myBorrowedInterval = setInterval(fetchMyBorrowed, 5000);
}