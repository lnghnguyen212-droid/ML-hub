
from .database import get_connection, DATABASE_URI
from pwdlib import PasswordHash

PH = "%s" if DATABASE_URI else "?"

password_hash = PasswordHash.recommended()


def register_user(username, password):
    conn = get_connection()

    try:
        cursor = conn.cursor()

        query = f"""
            INSERT INTO users (username, password)
            VALUES ({PH}, {PH})
        """

        cursor.execute(
            query,
            (username, password_hash.hash(password))
        )

        conn.commit()

        return True, "Đăng ký thành công!"

    except Exception as e:
        conn.rollback()

        if "UNIQUE" in str(e).upper() or "DUPLICATE" in str(e).upper():
            return False, "Tên đăng nhập đã tồn tại!"

        return False, "Không thể đăng ký tài khoản!"

    finally:
        conn.close()


def login_user(username, password):
    conn = get_connection()

    try:
        cursor = conn.cursor()

        query = f"""
            SELECT password
            FROM users
            WHERE username = {PH}
        """

        cursor.execute(query, (username,))
        user = cursor.fetchone()

        if user and password_hash.verify(password, user[0]):
            return True, "Đăng nhập thành công!"

        return False, "Sai tài khoản hoặc mật khẩu!"

    finally:
        conn.close()
