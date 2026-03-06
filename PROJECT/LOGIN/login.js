function showLogin() {
    document.getElementById("mainButtons").style.display = "none";
    document.getElementById("formOverlay").style.display = "flex";

    document.getElementById("formBox").innerHTML = `
        <h2>Login</h2>
        <form id="loginForm">
            <input type="email" id="loginEmail" placeholder="Enter Email" required>
            <input type="password" id="loginPassword" placeholder="Enter Password" required>
            <select id="loginRole" required>
                <option value="" disabled selected>--Select Role--</option>
                <option value="User">User</option>
                <option value="Admin">Admin</option>
            </select>
            <input type="submit" value="LOGIN">
            <button type="button" class="back-btn" onclick="goBack()">Back</button>
        </form>
    `;

    document.getElementById("loginForm").addEventListener("submit", async function (e) {
        e.preventDefault();
        const email = document.getElementById("loginEmail").value;
        const password = document.getElementById("loginPassword").value;
        const role = document.getElementById("loginRole").value;

        try {
            const res = await fetch("../api/auth.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "login", email, password, role })
            });
            const data = await res.json();

            if (data.status === "success") {
                alert("Login successful!");
                if (data.user.role === "Admin") {
                    window.location.href = "../adminpage/admin.html";
                } else {
                    window.location.href = "../userpage/user.html";
                }
            } else {
                alert(data.message || "Login failed");
            }
        } catch (err) {
            console.error(err);
            alert("Error connecting to server");
        }
    });
}

function showSignup() {
    document.getElementById("mainButtons").style.display = "none";
    document.getElementById("formOverlay").style.display = "flex";

    document.getElementById("formBox").innerHTML = `
        <h2>Sign Up</h2>
        <form id="signupForm">
            <input type="text" id="signupName" placeholder="Full Name" required>
            <input type="email" id="signupEmail" placeholder="Enter Email" required>
            <input type="password" id="signupPassword" placeholder="Enter Password" required>
            <select id="signupRole" required>
                <option value="" disabled selected>--Select Role--</option>
                <option value="User">User</option>
                <option value="Admin">Admin</option>
            </select>
            <input type="submit" value="REGISTER">
            <button type="button" class="back-btn" onclick="goBack()">Back</button>
        </form>
    `;

    document.getElementById("signupForm").addEventListener("submit", async function (e) {
        e.preventDefault();
        const fullname = document.getElementById("signupName").value;
        const email = document.getElementById("signupEmail").value;
        const password = document.getElementById("signupPassword").value;
        const role = document.getElementById("signupRole").value;

        try {
            const res = await fetch("../api/auth.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ action: "register", fullname, email, password, role })
            });
            const data = await res.json();

            if (data.status === "success") {
                alert("Registration successful! Please login.");
                showLogin();
            } else {
                alert(data.message || "Registration failed");
            }
        } catch (err) {
            console.error(err);
            alert("Error connecting to server");
        }
    });
}

function goBack() {
    document.getElementById("formOverlay").style.display = "none";
    document.getElementById("mainButtons").style.display = "block";
}