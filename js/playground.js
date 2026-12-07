function preview() {
    const index = Number($("#choose").value);
    const p = projects[index];

    $("#preview").textContent =
        p.name + " · " + p.tags.join(" / ");

    $("#iris-lab").hidden = index !== 0;
    $("#cancer-lab").hidden = index !== 1;

    $("#iris-result").textContent = "";
    $("#cancer-result").textContent = "";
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
// =========================
// DA2 - BREAST CANCER SVM
// =========================

const cancerFeatures = [
    "Bán kính",
    "Kết cấu",
    "Chu vi",
    "Diện tích",
    "Độ mịn",
    "Độ đặc",
    "Độ lõm",
    "Điểm lõm",
    "Độ đối xứng",
    "Chiều fractal"
];

const cancerGroups = [
    "#cancer-mean",
    "#cancer-error",
    "#cancer-worst"
];

// Tao 30 o nhap du lieu
cancerGroups.forEach((group, g) => {
    cancerFeatures.forEach((name, i) => {

        const index = g * 10 + i;

        const label = document.createElement("label");
        label.textContent = name;

        const input = document.createElement("input");

        input.type = "number";
        input.step = "any";
        input.id = "cancer-f" + index;
        input.required = true;
        input.placeholder = "Nhập giá trị";

        label.append(input);
        $(group).append(label);
    });
});


// Lay du lieu mau
$("#cancer-sample").onclick = async () => {

    const button = $("#cancer-sample");
    const result = $("#cancer-result");

    button.disabled = true;
    result.textContent = "Đang lấy dữ liệu mẫu...";

    try {
        const response = await fetch("/api/da2/sample");

        if (response.status === 401) {
            throw new Error("Vui lòng đăng nhập!");
        }

        if (!response.ok) {
            throw new Error("Không thể lấy dữ liệu mẫu!");
        }

        const data = await response.json();

        data.features.forEach((value, i) => {
            $("#cancer-f" + i).value = value;
        });

        result.textContent = "Đã điền đủ 30 thông số mẫu.";

    } catch (error) {
        result.textContent = error.message;
    } finally {
        button.disabled = false;
    }
};


// Du doan DA2
$("#cancer-form").onsubmit = async (event) => {

    event.preventDefault();

    const button = $("#cancer-predict");
    const result = $("#cancer-result");

    const features = Array.from(
        { length: 30 },
        (_, i) => Number($("#cancer-f" + i).value)
    );

    button.disabled = true;
    result.textContent = "Đang phân tích dữ liệu...";

    try {
        const response = await fetch("/api/da2/predict", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ features })
        });

        if (response.status === 401) {
            throw new Error("Vui lòng đăng nhập!");
        }

        if (!response.ok) {
            throw new Error("Dịch vụ DA2 đang gặp lỗi!");
        }

        const output = await response.json();

        result.replaceChildren();

        const title = document.createElement("h3");
        title.textContent = "Kết quả mô hình: " + output.result;

        result.append(title);

        const classes = {
            benign: "Lành tính",
            malignant: "Ác tính"
        };

        Object.entries(output.probabilities)
            .forEach(([key, value]) => {

                const label = document.createElement("p");
                label.textContent = classes[key] + ": " + value + "%";

                const bar = document.createElement("progress");
                bar.max = 100;
                bar.value = value;

                result.append(label, bar);
            });

        const warning = document.createElement("p");
        warning.className = "cancer-warning";
        warning.textContent = output.warning;

        result.append(warning);

    } catch (error) {
        result.textContent = error.message;
    } finally {
        button.disabled = false;
    }
};


// Mo nhom chua o nhap khong hop le
$("#cancer-form").addEventListener("invalid", (event) => {
    const group = event.target.closest("details");

    if (group) {
        group.open = true;
    }
}, true);