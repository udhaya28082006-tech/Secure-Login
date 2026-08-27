const express = require("express");
const bcrypt = require("bcrypt");
const sqlite3 = require("sqlite3").verbose();
const session = require("express-session");
const path = require("path");

const app = express();
const PORT = 3000;

// =========================
// Middleware
// =========================

app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// Serve files from public folder
app.use(express.static(path.join(__dirname, "public")));

app.use(
    session({
        secret: "secure-login-secret-change-this",
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            maxAge: 30 * 60 * 1000
        }
    })
);

// =========================
// Home Page
// =========================

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// =========================
// Database
// =========================

const db = new sqlite3.Database(
    path.join(__dirname, "users.db"),
    (error) => {
        if (error) {
            console.error("Database connection failed:", error.message);
        } else {
            console.log("Database connected successfully");
        }
    }
);

db.run(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL
    )
`, (error) => {
    if (error) {
        console.error("Table creation failed:", error.message);
    } else {
        console.log("Users table ready");
    }
});

// =========================
// Register
// =========================

app.post("/register", async (req, res) => {

    const username = req.body.username?.trim();
    const password = req.body.password;

    if (!username || !password) {
        return res.status(400).json({
            message: "Username and password are required"
        });
    }

    if (username.length < 3) {
        return res.status(400).json({
            message: "Username must contain at least 3 characters"
        });
    }

    if (password.length < 6) {
        return res.status(400).json({
            message: "Password must contain at least 6 characters"
        });
    }

    try {

        const hashedPassword = await bcrypt.hash(password, 10);

        db.run(
            "INSERT INTO users (username, password) VALUES (?, ?)",
            [username, hashedPassword],
            function (error) {

                if (error) {
                    if (error.message.includes("UNIQUE")) {
                        return res.status(409).json({
                            message: "Username already exists"
                        });
                    }

                    console.error(error);

                    return res.status(500).json({
                        message: "Registration failed"
                    });
                }

                res.status(201).json({
                    message: "Registration successful"
                });
            }
        );

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Server error"
        });
    }
});

// =========================
// Login
// =========================

app.post("/login", (req, res) => {

    const username = req.body.username?.trim();
    const password = req.body.password;

    if (!username || !password) {
        return res.status(400).json({
            message: "Username and password are required"
        });
    }

    db.get(
        "SELECT * FROM users WHERE username = ?",
        [username],
        async (error, user) => {

            if (error) {
                console.error(error);

                return res.status(500).json({
                    message: "Database error"
                });
            }

            if (!user) {
                return res.status(401).json({
                    message: "Invalid username or password"
                });
            }

            try {

                const passwordMatch = await bcrypt.compare(
                    password,
                    user.password
                );

                if (!passwordMatch) {
                    return res.status(401).json({
                        message: "Invalid username or password"
                    });
                }

                // Create session
                req.session.userId = user.id;
                req.session.username = user.username;

                res.json({
                    message: "Login successful",
                    username: user.username
                });

            } catch (error) {

                console.error(error);

                res.status(500).json({
                    message: "Login failed"
                });
            }
        }
    );
});

// =========================
// Check Login Session
// =========================

app.get("/profile", (req, res) => {

    if (!req.session.userId) {
        return res.status(401).json({
            message: "Not logged in"
        });
    }

    res.json({
        message: "You are logged in",
        username: req.session.username
    });
});

// =========================
// Logout
// =========================

app.post("/logout", (req, res) => {

    req.session.destroy((error) => {

        if (error) {
            console.error(error);

            return res.status(500).json({
                message: "Logout failed"
            });
        }

        res.clearCookie("connect.sid");

        res.json({
            message: "Logout successful"
        });
    });
});

// =========================
// Start Server
// =========================

app.listen(PORT, () => {
    console.log("=================================");
    console.log("Secure Login System Started");
    console.log(`Server: http://localhost:${PORT}`);
    console.log("=================================");
});