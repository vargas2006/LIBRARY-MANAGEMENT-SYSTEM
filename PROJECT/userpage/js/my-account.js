export async function initMyAccount() {
    const profileCard = document.getElementById("profile-card");
    const studentIdInput = document.getElementById("studentIdInput");
    const profileForm = document.getElementById("profile-form");

    async function loadProfile() {
        try {
            const res = await fetch("../api/profile.php");
            const data = await res.json();

            if (data.status === "success") {
                const user = data.profile;
                profileCard.innerHTML = `
                    <p style="margin-bottom: 8px;"><strong>Full Name:</strong> ${user.fullname}</p>
                    <p style="margin-bottom: 8px;"><strong>Email:</strong> ${user.email}</p>
                    <p style="margin-bottom: 8px;"><strong>Role:</strong> ${user.role}</p>
                    <p style="margin-bottom: 8px;"><strong>Student ID:</strong> ${user.student_id ? user.student_id : '<i>Not Set</i>'}</p>
                    <p style="margin-bottom: 8px;"><strong>Member Since:</strong> ${new Date(user.created_at).toLocaleDateString()}</p>
                `;
                if (user.student_id) {
                    studentIdInput.value = user.student_id;
                }
            } else {
                profileCard.innerHTML = `<p style="color:red;">Error: ${data.message}</p>`;
            }
        } catch (err) {
            console.error(err);
            profileCard.innerHTML = `<p style="color:red;">Error loading profile data.</p>`;
        }
    }

    if (profileForm && !profileForm.dataset.listenerAttached) {
        profileForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const newId = studentIdInput.value.trim();

            try {
                const res = await fetch("../api/profile.php", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ student_id: newId })
                });
                const data = await res.json();

                if (data.status === "success") {
                    alert("Profile updated successfully!");
                    loadProfile();
                } else {
                    alert(data.message || "Failed to update profile.");
                }
            } catch (err) { console.error(err); }
        });
        profileForm.dataset.listenerAttached = 'true';
    }

    loadProfile();
}
