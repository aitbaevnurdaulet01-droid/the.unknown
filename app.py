
from flask import Flask, render_template, request, redirect, url_for, session, flash
import sqlite3
from werkzeug.security import generate_password_hash, check_password_hash
from functools import wraps

app = Flask(__name__)
app.secret_key = "change-this-to-a-long-random-secret"

DATABASE = "database.db"


# DATABASE
def get_db():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection


def init_db():
    db = get_db()

    db.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL
        )
    """)

    db.execute("""
        CREATE TABLE IF NOT EXISTS progress (
            user_id INTEGER PRIMARY KEY,
            completed_doors INTEGER DEFAULT 0,
            FOREIGN KEY(user_id) REFERENCES users(id)
        )
    """)

    db.commit()
    db.close()


# LOGIN REQUIRED
def login_required(function):
    @wraps(function)
    def wrapper(*args, **kwargs):
        if "user_id" not in session:
            return redirect(url_for("login"))
        return function(*args, **kwargs)
    return wrapper


# HOME
@app.route("/")
@login_required
def home():
    db = get_db()

    user = db.execute(
        "SELECT * FROM users WHERE id = ?",
        (session["user_id"],)
    ).fetchone()

    progress = db.execute(
        "SELECT * FROM progress WHERE user_id = ?",
        (session["user_id"],)
    ).fetchone()

    db.close()

    return render_template(
        "index.html",
        user=user,
        progress=progress
    )


# REGISTER
@app.route("/register", methods=["GET", "POST"])
def register():
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")

        if not username or not email or not password:
            flash("PLEASE COMPLETE ALL FIELDS.")
            return redirect(url_for("register"))

        if len(username) < 3:
            flash("USERNAME MUST HAVE AT LEAST 3 CHARACTERS.")
            return redirect(url_for("register"))

        if len(password) < 8:
            flash("PASSWORD MUST HAVE AT LEAST 8 CHARACTERS.")
            return redirect(url_for("register"))

        db = get_db()

        try:
            cursor = db.execute(
                """
                INSERT INTO users (username, email, password)
                VALUES (?, ?, ?)
                """,
                (
                    username,
                    email,
                    generate_password_hash(password)
                )
            )

            user_id = cursor.lastrowid

            db.execute(
                "INSERT INTO progress (user_id) VALUES (?)",
                (user_id,)
            )

            db.commit()

            session["user_id"] = user_id
            return redirect(url_for("home"))

        except sqlite3.IntegrityError:
            flash("USERNAME OR EMAIL ALREADY EXISTS.")
            return redirect(url_for("register"))

        finally:
            db.close()

    return render_template("register.html")


# LOGIN
@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")

        db = get_db()

        user = db.execute(
            "SELECT * FROM users WHERE username = ?",
            (username,)
        ).fetchone()

        db.close()

        if user and check_password_hash(user["password"], password):
            session.clear()
            session["user_id"] = user["id"]
            return redirect(url_for("home"))

        flash("INCORRECT USERNAME OR PASSWORD.")

    return render_template("login.html")


# LOGOUT
@app.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("login"))


if __name__ == "__main__":
    init_db()
    app.run(debug=True)
