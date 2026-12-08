import os
import sqlite3
import json

from pathlib import Path

DATABASE_URI = os.getenv("DATABASE_URL") or os.getenv("DATABASE_URI")

DB_PATH = Path(__file__).resolve().parent / "da4.db"

PH = "%s" if DATABASE_URI else "?"


def get_connection():
    if DATABASE_URI:
        import psycopg2

        url = DATABASE_URI.replace(
            "postgres://", "postgresql://", 1
        )

        return psycopg2.connect(url, sslmode="require")

    conn = sqlite3.connect(DB_PATH)
    conn.execute("PRAGMA foreign_keys = ON")

    return conn


def init_db():
    id_col = (
        "SERIAL PRIMARY KEY"
        if DATABASE_URI
        else "INTEGER PRIMARY KEY AUTOINCREMENT"
    )

    conn = get_connection()

    try:
        cursor = conn.cursor()

        # Bang tai khoan
        cursor.execute(f"""
            CREATE TABLE IF NOT EXISTS users (
                id {id_col},
                username VARCHAR(255) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL
            );
        """)

        # Bang lich su du doan
        cursor.execute(f"""
            CREATE TABLE IF NOT EXISTS predictions (
                id {id_col},
                user_id INTEGER NOT NULL,
                project VARCHAR(20) NOT NULL,
                input_data TEXT NOT NULL,
                result TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id)
            );
        """)

        conn.commit()
        cursor.close()

        print("KHOI TAO DATABASE DA4 THANH CONG")

    finally:
        conn.close()


# Luu lich su du doan
def save_prediction(username, project, data, result):
    conn = get_connection()

    try:
        cursor = conn.cursor()

        cursor.execute(f"""
            INSERT INTO predictions (
                user_id, project, input_data, result
            )
            SELECT id, {PH}, {PH}, {PH}
            FROM users
            WHERE username = {PH}
        """, (
            project,
            json.dumps(data, ensure_ascii=False),
            json.dumps(result, ensure_ascii=False),
            username
        ))

        conn.commit()

    finally:
        conn.close()


# Lay lich su cua tai khoan
def get_history(username):
    conn = get_connection()

    try:
        cursor = conn.cursor()

        cursor.execute(f"""
            SELECT p.id, p.project, p.result, p.created_at
            FROM predictions p
            JOIN users u ON p.user_id = u.id
            WHERE u.username = {PH}
            ORDER BY p.created_at DESC, p.id DESC
        """, (username,))

        return [
            {
                "id": row[0],
                "project": row[1],
                "result": json.loads(row[2]),
                "created_at": str(row[3])
            }
            for row in cursor.fetchall()
        ]

    finally:
        conn.close()