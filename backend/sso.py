import os
import time
import secrets
import hashlib

from .database import get_connection, DATABASE_URI

PH = "%s" if DATABASE_URI else "?"

CLIENTS = {
    "da1": {
        "url": "https://iris-fastapi-200k.onrender.com",
        "secret_env": "SSO_DA1_SECRET"
    },
    "da2": {
        "url": "https://breast-cancer-svm-api-6yrq.onrender.com",
        "secret_env": "SSO_DA2_SECRET"
    },
    "da4": {
        "url": "https://moviematch-as9v.onrender.com",
        "secret_env": "SSO_DA4_SECRET"
    }
}


def init_sso():
    conn = get_connection()

    try:
        cursor = conn.cursor()

        cursor.execute("""
            CREATE TABLE IF NOT EXISTS sso_codes (
                code VARCHAR(64) PRIMARY KEY,
                username VARCHAR(255) NOT NULL,
                project VARCHAR(10) NOT NULL,
                expires_at BIGINT NOT NULL
            )
        """)

        conn.commit()

    finally:
        conn.close()


def hash_code(code):
    return hashlib.sha256(code.encode()).hexdigest()


def create_code(username, project):
    code = secrets.token_urlsafe(32)
    expires_at = int(time.time()) + 120

    conn = get_connection()

    try:
        cursor = conn.cursor()

        cursor.execute(
            f"DELETE FROM sso_codes WHERE expires_at <= {PH}",
            (int(time.time()),)
        )

        cursor.execute(f"""
            INSERT INTO sso_codes
            (code, username, project, expires_at)
            VALUES ({PH}, {PH}, {PH}, {PH})
        """, (
            hash_code(code),
            username,
            project,
            expires_at
        ))

        conn.commit()

        return code

    finally:
        conn.close()


def verify_code(code, project, client_secret):
    client = CLIENTS.get(project)

    if not client:
        return None

    expected = os.getenv(client["secret_env"])

    if not expected or not secrets.compare_digest(
        expected.encode(), client_secret.encode()
    ):
        return None

    conn = get_connection()

    try:
        cursor = conn.cursor()

        cursor.execute(f"""
            DELETE FROM sso_codes
            WHERE code = {PH}
              AND project = {PH}
              AND expires_at > {PH}
            RETURNING username
        """, (
            hash_code(code),
            project,
            int(time.time())
        ))

        user = cursor.fetchone()
        conn.commit()

        return user[0] if user else None

    finally:
        conn.close()