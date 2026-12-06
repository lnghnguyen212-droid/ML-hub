
async function getServices() {
    const response = await fetch("/api/services", {
        cache: "no-store"
    });

    if (response.status === 401) {
        throw new Error("Vui lòng đăng nhập!");
    }

    if (!response.ok) {
        throw new Error("Không thể kết nối backend!");
    }

    return await response.json();
}


function formatStatus(service) {
    if (service.status === "online") {
        return `Hoạt động · HTTP ${service.status_code}
                · ${service.latency} ms`;
    }

    if (service.status === "error") {
        return `Lỗi HTTP ${service.status_code}`;
    }

    return "Không thể kết nối";
}


async function checkHealth(project) {
    const index = projects.indexOf(project);

    try {
        if (index === 3) {
            const response = await fetch("/health");

            return response.ok
                ? "Hoạt động · HTTP 200"
                : `Lỗi HTTP ${response.status}`;
        }

        const services = await getServices();

        const service = services.find(
            s => s.id === `da${index + 1}`
        );

        return service
            ? formatStatus(service)
            : "Không có dữ liệu";

    } catch (error) {
        return error.message;
    }
}
