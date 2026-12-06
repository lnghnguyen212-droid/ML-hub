function preview() {
    const index = Number($("#choose").value);
    const p = projects[index];

    $("#preview").textContent =
        p.name + " · " + p.tags.join(" / ");

    $("#iris-lab").hidden = index !== 0;
    $("#iris-result").textContent = "";
    $("#health-result").textContent = "";
}

$("#choose").onchange = preview;

$("#inspect").onclick = () => {
    show(Number($("#choose").value));
    location.hash = "detail";
};

$("#health-check").onclick = async () => {
    const button = $("#health-check");

    button.disabled = true;
    $("#health-result").textContent = "Đang kiểm tra...";

    try {
        $("#health-result").textContent =
            await checkHealth(projects[Number($("#choose").value)]);
    } finally {
        button.disabled = false;
    }
};

$("#iris-form").onsubmit = async (event) => {
    event.preventDefault();

    const button = $("#iris-predict");
    const result = $("#iris-result");

    const data = {
        sepal_length: Number($("#sepal-length").value),
        sepal_width: Number($("#sepal-width").value),
        petal_length: Number($("#petal-length").value),
        petal_width: Number($("#petal-width").value),
        kernel: $("#iris-kernel").value
    };

    button.disabled = true;
    result.textContent = "Đang dự đoán...";

    try {
        const response = await fetch("/api/da1/predict", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        if (response.status === 401) {
            throw new Error("Vui lòng đăng nhập trước khi dự đoán!");
        }

        if (!response.ok) {
            throw new Error("Dịch vụ dự đoán đang gặp lỗi!");
        }

        const output = await response.json();

        const names = [
            "Iris setosa",
            "Iris versicolor",
            "Iris virginica"
        ];

        result.replaceChildren();

        const title = document.createElement("h3");
        title.textContent = "Kết quả: " + output.name;
        result.append(title);

        output.probabilities.forEach((value, index) => {
            const label = document.createElement("p");

            label.textContent = names[index] + ": " + value + "%";

            const bar = document.createElement("progress");
            bar.max = 100;
            bar.value = value;

            result.append(label, bar);
        });

    } catch (error) {
        result.textContent = error.message;
    } finally {
        button.disabled = false;
    }
};