
show(0);
preview();

$("#refresh-system").onclick = async () => {
    const button = $("#refresh-system");
    const container = $("#system-status");

    button.disabled = true;
    button.textContent = "Đang kiểm tra...";
    container.textContent = "Đang kết nối các dịch vụ...";

    try {
        const services = await getServices();

        container.replaceChildren();

        services.forEach(service => {
            const element = document.createElement("span");

            element.textContent =
                service.id.toUpperCase() + " · " +
                formatStatus(service);

            element.style.color =
                service.status === "online"
                    ? "#86efac"
                    : "#fca5a5";

            container.append(element);
        });

        const response = await fetch("/health");
        const element = document.createElement("span");

        element.textContent = response.ok
            ? "DA4 · Hoạt động"
            : "DA4 · Lỗi kết nối";

        element.style.color = response.ok
            ? "#86efac"
            : "#fca5a5";

        container.append(element);

    } catch (error) {
        container.textContent = error.message;

    } finally {
        button.disabled = false;
        button.textContent = "Kiểm tra các API";
    }
};
