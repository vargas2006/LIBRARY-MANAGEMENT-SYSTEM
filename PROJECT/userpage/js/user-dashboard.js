export async function initDashboard() {
    try {
        const booksRes = await fetch("../api/books.php");
        const books = await booksRes.json();

        const borrowedRes = await fetch("../api/transactions.php?action=borrowed");
        const borrowedTransactions = await borrowedRes.json();

        const total = books.length;
        const borrowed = borrowedTransactions.length;

        const totalEl = document.getElementById("total-books");
        const borrowedEl = document.getElementById("borrowed-books");

        if (totalEl) totalEl.innerText = total;
        if (borrowedEl) borrowedEl.innerText = borrowed;
    } catch (err) { console.error(err); }
}
