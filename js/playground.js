function preview() {
    const index = Number($("#choose").value);
    const p = projects[index];

    $("#preview").textContent =
        p.name + " · " + p.tags.join(" / ");

    $("#iris-lab").hidden = index !== 0;
    $("#cancer-lab").hidden = index !== 1;
    $("#air-lab").hidden = index !== 2;
    $("#movie-lab").hidden = index !== 3;

    $("#iris-result").textContent = "";
    $("#cancer-result").textContent = "";
    $("#air-result").textContent = "";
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
// =========================
// DA3 - AIR QUALITY
// =========================

const airFeatures = [
    ["PM10", "Bụi PM10 (µg/m³)"],
    ["SO2", "SO₂ (µg/m³)"],
    ["NO2", "NO₂ (µg/m³)"],
    ["CO", "CO (µg/m³)"],
    ["O3", "O₃ (µg/m³)"],
    ["TEMP", "Nhiệt độ (°C)"],
    ["PRES", "Áp suất (hPa)"],
    ["DEWP", "Điểm sương (°C)"],
    ["RAIN", "Lượng mưa (mm)"],
    ["WSPM", "Tốc độ gió (m/s)"]
];

// Tao cac o nhap lieu
airFeatures.forEach(([key, name], index) => {

    const label = document.createElement("label");
    label.textContent = name;

    const input = document.createElement("input");

    input.id = "air-" + key;
    input.type = "number";
    input.step = "any";
    input.required = true;
    input.placeholder = "Nhập giá trị";

    if (!["TEMP", "DEWP"].includes(key)) {
        input.min = 0;
    }

    label.append(input);

    const group = index < 5
        ? "#air-pollution"
        : "#air-weather";

    $(group).append(label);
});

// Lay du lieu mau
$("#air-sample").onclick = async () => {

    const button = $("#air-sample");
    const result = $("#air-result");

    button.disabled = true;
    result.textContent = "Đang lấy dữ liệu mẫu...";

    try {
        const response = await fetch("/api/da3/sample");

        if (response.status === 401) {
            throw new Error("Vui lòng đăng nhập!");
        }

        if (!response.ok) {
            throw new Error("Không thể lấy dữ liệu mẫu!");
        }

        const data = await response.json();

        airFeatures.forEach(([key]) => {
            $("#air-" + key).value = data[key];
        });

        result.textContent = "Đã điền đủ 10 thông số.";

    } catch (error) {
        result.textContent = error.message;
    } finally {
        button.disabled = false;
    }
};

// Uoc tinh PM2.5
$("#air-form").onsubmit = async (event) => {

    event.preventDefault();

    const button = $("#air-predict");
    const result = $("#air-result");

    const data = {};

    airFeatures.forEach(([key]) => {
        data[key] = Number($("#air-" + key).value);
    });

    button.disabled = true;
    result.textContent = "Đang phân tích dữ liệu...";

    try {
        const response = await fetch("/api/da3/predict", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(data)
        });

        if (response.status === 401) {
            throw new Error("Vui lòng đăng nhập!");
        }

        if (!response.ok) {
            throw new Error("Dịch vụ DA3 đang gặp lỗi!");
        }

        const output = await response.json();

        result.replaceChildren();

        const title = document.createElement("p");
        title.textContent = "Nồng độ PM2.5 ước tính";

        const value = document.createElement("h2");
        value.textContent = output.pm25 + " µg/m³";
        value.className = "air-value";

        const model = document.createElement("p");
        model.textContent = output.model;

        const warning = document.createElement("p");
        warning.className = "air-warning";
        warning.textContent =
            "Kết quả mô phỏng, không phải số liệu quan trắc thực tế.";

        result.append(title, value, model, warning);

    } catch (error) {
        result.textContent = error.message;
    } finally {
        button.disabled = false;
    }
};
// =========================
// DA4 - MOVIEMATCH
// =========================

async function movieRequest(url) {

    const response = await fetch(url);

    if (response.status === 401) {
        throw new Error("Vui lòng đăng nhập ML Hub!");
    }

    if (!response.ok) {
        throw new Error("Không thể kết nối MovieMatch!");
    }

    return await response.json();
}


$("#movie-search-form").onsubmit = async event => {

    event.preventDefault();

    const button = $("#movie-search");
    const status = $("#movie-status");
    const select = $("#movie-select");

    button.disabled = true;
    $("#movie-recommend").disabled = true;
    status.textContent = "Đang tìm kiếm phim...";
    select.replaceChildren();
    $("#movie-results").replaceChildren();

    try {

        const query = $("#movie-query").value.trim();

        const movies = await movieRequest(
            "/api/da4/movies?q=" +
            encodeURIComponent(query)
        );

        if (!movies.length) {

            const option = document.createElement("option");
            option.value = "";
            option.textContent = "Không tìm thấy phim";
            select.append(option);

            status.textContent = "Hãy thử tên phim khác.";
            return;
        }

        movies.forEach(movie => {

            const option = document.createElement("option");

            option.value = movie.movie_id;
            option.textContent = movie.title;

            select.append(option);
        });

        status.textContent =
            "Tìm thấy " + movies.length + " bộ phim.";

    } catch (error) {

        status.textContent = error.message;

    } finally {

        button.disabled = false;
        $("#movie-recommend").disabled = false;

    }
};


$("#movie-recommend").onclick = async () => {

    const id = $("#movie-select").value;
    const k = $("#movie-k").value;
    const status = $("#movie-status");
    const results = $("#movie-results");
    const button = $("#movie-recommend");

    if (!id) {

        status.textContent = "Hãy chọn một bộ phim!";
        return;

    }

    button.disabled = true;
    $("#movie-search").disabled = true;
    results.replaceChildren();

    status.textContent = "Đang tìm phim tương đồng...";

    try {

        const movies = await movieRequest(
            `/api/da4/recommendations/${id}?limit=${k}`
        );

        if (!movies.length) {
            status.textContent =
                "Chưa có phim tương đồng trong mô hình.";
            return;
        }

        for (const movie of movies) {

            const card = document.createElement("article");
            card.className = "lab-movie-card";

            const poster = document.createElement("div");
            poster.className = "lab-movie-poster";
            poster.textContent = "🎬";

            const title = document.createElement("h4");
            title.textContent = movie.title;

            const genre = document.createElement("p");
           genre.textContent = (movie.genres || "")
    .split("|")
    .join(" · ");

            const similarity = document.createElement("p");

            similarity.textContent =
                "Độ tương đồng: " +
                Number(movie.similarity).toFixed(4);

            const bar = document.createElement("progress");
            bar.max = 1;

            bar.value = Math.min(
                1, Math.max(0, Number(movie.similarity))
            );

            card.append(
                poster, title, genre, similarity, bar
            );

            results.append(card);

            movieRequest("/api/da4/images/" + movie.movie_id)
    .then(data => {
        if (!data.poster) return;

        const img = document.createElement("img");

        img.alt = movie.title;

        img.onload = () => {
            poster.replaceChildren(img);
        };

        img.onerror = () => {
            console.error("Không tải được ảnh:", data.poster);
        };

        img.src = data.poster;
    })
    .catch(error => {
        console.error("Lỗi API poster:", error);
    });
           
        }

        status.textContent =
            "Đã tìm được " + movies.length + " phim tương đồng.";

    } catch (error) {

        status.textContent = error.message;

    } finally {

        button.disabled = false;
        $("#movie-search").disabled = false;

    }
};
/* Khắc phục chữ tràn khỏi thẻ phim */
.lab-movie-card {
    min-width: 0;
}

.lab-movie-card h4,
.lab-movie-card p {
    white-space: normal;
    overflow-wrap: anywhere;
    word-break: normal;
    line-height: 1.6;
    max-width: 100%;
}