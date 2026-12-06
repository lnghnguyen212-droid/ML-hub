
let authMode = "login";

const authDialog = document.getElementById("auth");
const authForm = document.getElementById("auth-form");
const authMessage = document.getElementById("auth-message");
const loginButton = document.getElementById("login");

let currentUser = null;

function setAuthMode(mode) {
    authMode = mode;

    const isLogin = mode === "login";

    document.getElementById("auth-title").textContent =
        isLogin ? "Chào mừng trở lại" : "Tạo tài khoản";

    document.getElementById("auth-submit").textContent =
        isLogin ? "Đăng nhập →" : "Tạo tài khoản →";

    document.getElementById("confirm-group").hidden =
        isLogin;

    document.getElementById("confirm-password").required =
        !isLogin;

    document.getElementById("password").autocomplete =
        isLogin ? "current-password" : "new-password";

    document.getElementById("tab-login")
        .classList.toggle("active", isLogin);

    document.getElementById("tab-register")
        .classList.toggle("active", !isLogin);

    authMessage.textContent = "";
}

function updateAccount(username) {
    currentUser = username;

    loginButton.textContent = username
        ? username + " · Đăng xuất"
        : "Đăng nhập ↗";
}

loginButton.onclick = async () => {
    if (currentUser) {
        if (!confirm("Bạn muốn đăng xuất?")) return;

        try {
            const response = await fetch("/api/logout", {
                method: "POST"
            });

            if (!response.ok) throw new Error();

            updateAccount(null);
        } catch {
            alert("Không thể đăng xuất. Vui lòng thử lại.");
        }

        return;
    }

    authForm.reset();
    setAuthMode("login");
    authDialog.showModal();
};

document.getElementById("close-auth").onclick = () => {
    authDialog.close();
};

document.getElementById("tab-login").onclick = () => {
    setAuthMode("login");
};

document.getElementById("tab-register").onclick = () => {
    setAuthMode("register");
};

function showAuthMessage(message, success = false) {
    authMessage.textContent = message;
    authMessage.style.color = success
        ? "#86efac"
        : "#fca5a5";
}

authForm.onsubmit = async (event) => {
    event.preventDefault();

    const username =
        document.getElementById("username").value.trim();

    const password =
        document.getElementById("password").value;

    const confirmPassword =
        document.getElementById("confirm-password").value;

    const submitButton =
        document.getElementById("auth-submit");

    if (!username || password.length < 8) {
        showAuthMessage(
            "Nhập tên đăng nhập và mật khẩu ít nhất 8 ký tự."
        );
        return;
    }

    if (authMode === "register" &&
        password !== confirmPassword) {
        showAuthMessage("Mật khẩu xác nhận không khớp!");
        return;
    }

    submitButton.disabled = true;
    showAuthMessage("Đang xử lý...", true);

    try {
        const response = await fetch(`/api/${authMode}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();

        if (!response.ok) {
            showAuthMessage(
                typeof data.detail === "string"
                    ? data.detail
                    : "Thông tin không hợp lệ!"
            );
            return;
        }

        if (authMode === "register") {
            authForm.reset();
            setAuthMode("login");
            document.getElementById("username").value =
                username;

            showAuthMessage(
                "Đăng ký thành công! Hãy đăng nhập.",
                true
            );
        } else {
            updateAccount(username);
            authForm.reset();
            authDialog.close();
        }

    } catch {
        showAuthMessage("Không thể kết nối máy chủ!");
    } finally {
        submitButton.disabled = false;
    }
};

async function restoreAccount() {
    try {
        const response = await fetch("/api/me");

        if (response.ok) {
            const data = await response.json();
            updateAccount(data.username);
        }
    } catch {
        updateAccount(null);
    }
}

restoreAccount();

function requireLogin(event) {
    if (!currentUser) {
        event.preventDefault();
        event.stopImmediatePropagation();

        authForm.reset();
        setAuthMode("login");
        authDialog.showModal();

        showAuthMessage(
            "Vui lòng đăng nhập để sử dụng chức năng này!"
        );

        return false;
    }

    return true;
}

const protectedButtons = [
    "launch",
    "inspect",
    "health-check",
    "refresh-system"
];

protectedButtons.forEach(id => {
    const button = document.getElementById(id);

    if (button) {
        button.addEventListener("click", requireLogin, true);
    }
});

