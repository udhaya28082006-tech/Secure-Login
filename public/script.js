async function register() {

    const username =
        document.getElementById("username").value;

    const password =
        document.getElementById("password").value;

    const response = await fetch("/register", {
        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            username,
            password
        })
    });

    const data = await response.json();

    document.getElementById("message").textContent =
        data.message;
}


async function login() {

    const username =
        document.getElementById("username").value;

    const password =
        document.getElementById("password").value;

    const response = await fetch("/login", {
        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            username,
            password
        })
    });

    const data = await response.json();

    document.getElementById("message").textContent =
        data.message;
}


async function checkProfile() {

    const response = await fetch("/profile");

    const data = await response.json();

    document.getElementById("message").textContent =
        data.message +
        (data.username ? `: ${data.username}` : "");
}


async function logout() {

    const response = await fetch("/logout", {
        method: "POST"
    });

    const data = await response.json();

    document.getElementById("message").textContent =
        data.message;
}