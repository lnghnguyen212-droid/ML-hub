// ML HUB - DYNAMIC PARTICLE UNIVERSE
(() => {

    const canvas = document.querySelector('#space');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    const TAU = Math.PI * 2;

    const reduced = matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;

    // ===== CẤU HÌNH HIỆU ỨNG =====

    const N = innerWidth < 768 ? 1800 : 7000;
    const SPEED = 0.065;
    const SIZE = 1.25;

    let w, h;
    let mx = 0, my = 0;
    let scroll = window.scrollY;

    const random = Math.random;

    const particles = Array.from(
        { length: N },
        () => ({
            a: random(),
            b: random(),
            c: random(),
            d: random(),
            e: random(),
            phase: random() * TAU,
            speed: 0.5 + random() * 2
        })
    );

    const stars = Array.from(
        { length: 250 },
        () => ({
            x: random(),
            y: random(),
            size: 0.3 + random() * 1.3,
            phase: random() * TAU
        })
    );

    function resize() {

        w = innerWidth;
        h = innerHeight;

        const dpr = Math.min(
            devicePixelRatio || 1, 2
        );

        canvas.width = w * dpr;
        canvas.height = h * dpr;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();

    addEventListener('resize', resize);

    addEventListener('pointermove', e => {

        mx = (e.clientX / w - 0.5) * 25;
        my = (e.clientY / h - 0.5) * 25;

    });

    // ===================================
    // 1. KHỐI CẦU TRANG CHỦ
    // ===================================

   function sphere(p) {

    let x, y, z;

    const angle = p.a * TAU;

    // ===== THÂN TÊN LỬA =====
    if (p.e < 0.42) {

        y = -0.65 + p.b * 1.35;

        const width = 0.48 * Math.sqrt(
            Math.max(0, 1 - Math.pow((y + 0.15) / 1.25, 2))
        );

        x = (p.c * 2 - 1) * width;

        z = Math.sqrt(
            Math.max(0, width * width - x * x)
        ) * 0.4;
    }

    // ===== MŨI TÊN LỬA =====
    else if (p.e < 0.55) {

        const t = p.b;

        y = -0.65 - t * 0.55;

        const width = 0.44 * Math.pow(1 - t, 0.65);

        x = (p.c * 2 - 1) * width;

        z = Math.sqrt(
            Math.max(0, width * width - x * x)
        ) * 0.4;
    }

    // ===== CỬA SỔ TRÒN =====
    else if (p.e < 0.68) {

        const r = 0.19 + p.b * 0.035;

        x = Math.cos(angle) * r;

        y = -0.28 + Math.sin(angle) * r;

        z = 0.25;
    }

    // ===== HAI CÁNH ĐẶC =====
    else if (p.e < 0.83) {

        const side = p.a < 0.5 ? -1 : 1;

        const t = p.b;

        // Biên ngoài cong của cánh
        const outer =
            0.32 + Math.sin(t * Math.PI) * 0.48;

        // Biên trong nối với thân
        const inner = 0.25;

        // Phân bố hạt bên trong toàn bộ cánh
        x = side * (
            inner + p.c * (outer - inner)
        );

        y = 0.05 + t * 0.95
            + Math.abs(x) * 0.15;

        z = (p.d - 0.5) * 0.06;
    }

    // ===== ĐUÔI TÊN LỬA =====
    else if (p.e < 0.89) {

        x = (p.c * 2 - 1) * 0.28;

        y = 0.65 + p.b * 0.15;

        z = (p.d - 0.5) * 0.1;
    }

    // ===== NGỌN LỬA ĐẶC =====
    else {

        const t = p.b;

        const width = 0.29 * Math.pow(
            Math.sin(Math.PI * t), 0.65
        );

        x = (p.c * 2 - 1) * width;

        y = 0.88 + t * 0.65;

        z = (p.d - 0.5) * 0.12;
    }

    // ===== NGHIÊNG 45 ĐỘ =====

    const tilt = Math.PI / 4;

    const xx =
        x * Math.cos(tilt)
        - y * Math.sin(tilt);

    const yy =
        x * Math.sin(tilt)
        + y * Math.cos(tilt);

    // Thu nhỏ riêng tên lửa
    return [
        xx * 0.72,
        yy * 0.72,
        z * 0.72
    ];
}

    // ===================================
    // 2. THIÊN HÀ XOẮN ỐC
    // ===================================

   function galaxy(p) {

    const r = Math.pow(p.b, 1.4) * 1.5;

    const arm = Math.floor(p.a * 3);

    const angle =
        arm * TAU / 3 +
        r * 5 +
        (p.c - 0.5) * 0.65;

    return [
        r * Math.cos(angle),

        r * Math.sin(angle) * 0.65
            + (p.d - 0.5) * 0.12,

        r * Math.sin(angle) * 0.45
            + (p.e - 0.5) * 0.1
    ];
}

    // ===================================
    // 3. HOA IRIS - DA1
    // ===================================

    function iris(p) {

        // Thân và lá hoa
        if (p.e < 0.15) {

            return [
                Math.sin(p.a * Math.PI) * 0.08
                    + (p.c - 0.5) * 0.04,

                0.2 + p.b * 1.05,

                (p.d - 0.5) * 0.08
            ];
        }

        if (p.e < 0.27) {

            const side = p.a < 0.5 ? -1 : 1;

            return [
                side * p.b * 0.65,

                0.85 - p.b * 0.8
                    + (p.c - 0.5) * 0.12,

                (p.d - 0.5) * 0.12
            ];
        }

        // Sáu cánh hoa
        const petal = Math.floor(p.a * 6);

        const angle = petal * TAU / 6;

        const r = Math.sqrt(p.b);

        const spread =
            (p.c - 0.5) *
            Math.sin(r * Math.PI) * 0.85;

        const x =
            Math.cos(angle) * r * 1.1
            - Math.sin(angle) * spread;

        const y =
            Math.sin(angle) * r * 0.95
            + Math.cos(angle) * spread;

        const z =
            Math.sin(r * Math.PI) * 0.45
            + (p.d - 0.5) * 0.13;

        return [x, y - 0.25, z];
    }

    // ===================================
    // 4. TẾ BÀO - DA2
    // ===================================

    function cell(p) {

        const theta = p.a * TAU;

        const z = p.b * 2 - 1;

        const r = Math.sqrt(1 - z * z);

        // Nhân tế bào
        if (p.e < 0.25) {

            const radius = 0.2 + p.c * 0.25;

            return [
                r * Math.cos(theta) * radius,
                z * radius,
                r * Math.sin(theta) * radius
            ];
        }

        // Màng tế bào gợn sóng
        const radius =
            0.95 +
            Math.sin(theta * 7) *
            Math.cos(z * 9) * 0.14 +
            p.c * 0.1;

        return [
            r * Math.cos(theta) * radius,
            z * radius,
            r * Math.sin(theta) * radius
        ];
    }

    // ===================================
    // 5. TRÁI ĐẤT - DA3
    // ===================================

    function earth(p) {

        // Vòng quỹ đạo khí quyển
        if (p.e < 0.12) {

            const angle = p.a * TAU;

            const radius = 1.25 + p.c * 0.08;

            return [
                Math.cos(angle) * radius,

                Math.sin(angle) * radius * 0.35
                    + Math.cos(angle) * 0.25,

                Math.sin(angle) * radius * 0.8
            ];
        }

        // Lưới kinh tuyến và vĩ tuyến
        let lat = (p.b - 0.5) * Math.PI;
        let lon = p.a * TAU;

        if (p.e < 0.42) {

            lat = Math.round(lat * 6) / 6;

        } else if (p.e < 0.65) {

            lon = Math.round(lon * 5) / 5;
        }

        return [
            Math.cos(lat) * Math.cos(lon),

            Math.sin(lat),

            Math.cos(lat) * Math.sin(lon)
        ];
    }

    // ===================================
    // 6. CUỘN PHIM - DA4
    // ===================================

    function film(p) {

        const theta = p.a * TAU;

        // Viền ngoài cuộn phim
        if (p.e < 0.25) {

            const r = 1.05 + p.c * 0.07;

            return [
                Math.cos(theta) * r,
                Math.sin(theta) * r,
                (p.d - 0.5) * 0.32
            ];
        }

        // Trục giữa
        if (p.e < 0.38) {

            const r = 0.18 + p.c * 0.12;

            return [
                Math.cos(theta) * r,
                Math.sin(theta) * r,
                (p.d - 0.5) * 0.32
            ];
        }

        // Mặt cuộn phim với năm lỗ tròn
        let r = Math.sqrt(p.b) * 1.02;
        let angle = theta;

        let x = Math.cos(angle) * r;
        let y = Math.sin(angle) * r;

        for (let j = 0; j < 5; j++) {

            const a = j * TAU / 5;

            const hx = Math.cos(a) * 0.62;
            const hy = Math.sin(a) * 0.62;

            const dx = x - hx;
            const dy = y - hy;

            const distance = Math.hypot(dx, dy);

            // Đẩy hạt ra ngoài để tạo lỗ
            if (distance < 0.23) {

                const direction =
                    distance > 0.0001
                        ? Math.atan2(dy, dx)
                        : theta;

                x = hx + Math.cos(direction) * 0.23;
                y = hy + Math.sin(direction) * 0.23;
            }
        }

        return [
            x,
            y,
            p.d < 0.5 ? -0.14 : 0.14
        ];
    }

    // ===================================
    // TẠO CÁC HÌNH DẠNG
    // ===================================

    const shapes = {

        sphere: particles.map(sphere),

        galaxy: particles.map(galaxy),

        iris: particles.map(iris),

        cell: particles.map(cell),

        earth: particles.map(earth),

        film: particles.map(film)
    };

    // Màu sắc của từng hình
    const colors = {

        sphere: [225, 235, 255],

        galaxy: [255, 211, 140],

        iris: [190, 145, 255],

        cell: [255, 130, 180],

        earth: [85, 215, 255],

        film: [255, 185, 90]
    };

    let current = shapes.sphere.map(p => [...p]);

    let target = shapes.sphere;

    let currentColor = [...colors.sphere];

    let targetColor = colors.sphere;

    let activeShape = 'sphere';

    // ===================================
    // NHẬN DIỆN DỰ ÁN ĐANG CHỌN
    // ===================================

    const aboutSection =
        document.querySelector('#about');

    const detailSection =
        document.querySelector('#detail');

    const projectId =
        document.querySelector('#project-id');

    function visible(section) {

        if (!section) return false;

        const rect = section.getBoundingClientRect();

        return (
            rect.top < h * 0.6 &&
            rect.bottom > h * 0.4
        );
    }

    function detectShape() {

        if (visible(detailSection)) {

            const id = projectId
                ?.textContent
                .trim()
                .toUpperCase();

            switch (id) {

                case 'DA1':
                    return 'iris';

                case 'DA2':
                    return 'cell';

                case 'DA3':
                    return 'earth';

                case 'DA4':
                    return 'film';
            }
        }

        if (visible(aboutSection)) {

            return 'galaxy';
        }

        return 'sphere';
    }

    function changeShape(name) {

        if (name === activeShape) return;

        activeShape = name;

        target = shapes[name];

        targetColor = colors[name];
    }

    // ===================================
    // TẠO HẠT PHÁT SÁNG
    // ===================================

    const glowSprite = document.createElement('canvas');

    glowSprite.width = 32;
    glowSprite.height = 32;

    const glowCtx = glowSprite.getContext('2d');

    const glowGradient = glowCtx.createRadialGradient(
        16, 16, 0,
        16, 16, 16
    );

    glowGradient.addColorStop(0, '#ffffff');
    glowGradient.addColorStop(0.15, '#ffffffdd');
    glowGradient.addColorStop(0.4, '#ffffff44');
    glowGradient.addColorStop(1, '#ffffff00');

    glowCtx.fillStyle = glowGradient;

    glowCtx.fillRect(0, 0, 32, 32);

    // ===================================
    // HIỆU ỨNG CHUYỂN ĐỘNG
    // ===================================

    function draw(t) {

        const time = reduced ? 0 : t * 0.001;

        const speed = reduced ? 1 : SPEED;

        scroll += (window.scrollY - scroll) * speed;

        changeShape(detectShape());

        // Chuyển màu từ từ
        for (let j = 0; j < 3; j++) {

            currentColor[j] +=
                (targetColor[j] - currentColor[j])
                * speed;
        }

        const red = Math.round(currentColor[0]);
        const green = Math.round(currentColor[1]);
        const blue = Math.round(currentColor[2]);

        // ===== NỀN VŨ TRỤ =====

        const bg = ctx.createLinearGradient(
            0, 0, w, h
        );

        bg.addColorStop(0, '#070b15');
        bg.addColorStop(0.55, '#10192c');
        bg.addColorStop(1, '#24263e');

        ctx.fillStyle = bg;

        ctx.fillRect(0, 0, w, h);

        // ===== SAO LẤP LÁNH =====

        for (const star of stars) {

            const twinkle =
                0.2 +
                0.65 *
                (Math.sin(time * 1.8 + star.phase)
                    + 1) / 2;

            ctx.fillStyle =
                `rgba(220,230,255,${twinkle})`;

            ctx.beginPath();

            ctx.arc(
                star.x * w,

                ((star.y * h - scroll * 0.06)
                    % h + h) % h,

                star.size,

                0, TAU
            );

            ctx.fill();
        }

        // ===== VỊ TRÍ VẬT THỂ =====

        const cx =
            w * (w < 800 ? 0.78 : 0.78)
            + (reduced ? 0 : mx);

        const cy =
            h * (activeShape === 'sphere' ? 0.53 : 0.48)
            + (reduced ? 0 : my)
            + (reduced ? 0 : Math.sin(time * 0.8) * 8);

        const scale =
            Math.min(w * 0.24, h * 0.30) * SIZE;

        // ===== HÀO QUANG =====

        const aura = ctx.createRadialGradient(
            cx, cy, 0,
            cx, cy, scale * 1.9
        );

        aura.addColorStop(
            0,
            `rgba(${red},${green},${blue},0.12)`
        );

        aura.addColorStop(
            0.5,
            `rgba(${red},${green},${blue},0.035)`
        );

        aura.addColorStop(1, 'transparent');

        ctx.fillStyle = aura;

        ctx.fillRect(0, 0, w, h);

        // ===== XOAY VẬT THỂ =====

        // Giới hạn góc xoay để hoa và cuộn phim
        // không bị nhìn nghiêng quá mức.

        const angle = reduced
            ? 0
            : Math.sin(time * 0.35) * 0.5;

        const ca = Math.cos(angle);
        const sa = Math.sin(angle);

        ctx.globalCompositeOperation = 'screen';

        ctx.fillStyle =
            `rgb(${red},${green},${blue})`;

        // ===== VẼ TỪNG HẠT =====

        for (let i = 0; i < N; i++) {

            const p = particles[i];
            // Màu sắc riêng của tên lửa
if (activeShape === 'sphere') {

    if (p.e < 0.42) {

        // Thân trắng kem
        ctx.fillStyle = '#FFF1D6';

    } else if (p.e < 0.55) {

        // Mũi hồng pastel
        ctx.fillStyle = '#FFA4BC';

    } else if (p.e < 0.68) {

        // Cửa sổ xanh
        ctx.fillStyle = '#8DE2FF';

    } else if (p.e < 0.89) {

        // Cánh và đuôi hồng
        ctx.fillStyle = '#FF91B5';

    } else {

        // Lửa vàng cam
        ctx.fillStyle = p.c > 0.5
            ? '#FFE38A'
            : '#FF9955';
    }

} else {

    ctx.fillStyle =
        `rgb(${red},${green},${blue})`;
}

            const a = current[i];

            const b = target[i];

            // Các hạt tự di chuyển tới hình mới
            a[0] += (b[0] - a[0]) * speed;
            a[1] += (b[1] - a[1]) * speed;
            a[2] += (b[2] - a[2]) * speed;

            const drift = reduced ? 0 :
                Math.sin(time * p.speed + p.phase)
                * 0.012;

            const x = a[0] + drift;
            const y = a[1] + drift;
            const z = a[2];

            const xx = x * ca + z * sa;
            const zz = z * ca - x * sa;

            const perspective = 4 / (4 + zz);

            const px =
                cx + xx * scale * perspective;

            const py =
                cy + y * scale * perspective;

            // Độ sáng thay đổi riêng từng hạt
            const sparkle =
                Math.pow(
                    (Math.sin(
                        time * p.speed * 2
                        + p.phase
                    ) + 1) / 2,
                    5
                );

            const radius =
                (0.45 + p.d * 0.85
                    + sparkle * 0.5)
                * perspective;

            ctx.globalAlpha =
                0.3 + sparkle * 0.7;

            ctx.beginPath();

            ctx.arc(
                px, py,
                radius,
                0, TAU
            );

            ctx.fill();

            // Một số hạt có hào quang mạnh
            if (p.e > 0.95 && sparkle > 0.65) {

                const glowSize =
                    5 + sparkle * 9;

                ctx.globalAlpha = sparkle * 0.7;

                ctx.drawImage(
                    glowSprite,

                    px - glowSize / 2,

                    py - glowSize / 2,

                    glowSize,

                    glowSize
                );
            }

            // Hiệu ứng sao bốn cánh
            if (p.e > 0.985 && sparkle > 0.92) {

                const length = 3 + sparkle * 3;

                ctx.globalAlpha = sparkle;

                ctx.strokeStyle = '#ffffff';

                ctx.lineWidth = 0.65;

                ctx.beginPath();

                ctx.moveTo(px - length, py);
                ctx.lineTo(px + length, py);

                ctx.moveTo(px, py - length);
                ctx.lineTo(px, py + length);

                ctx.stroke();
            }
        }

        ctx.globalAlpha = 1;

        ctx.globalCompositeOperation = 'source-over';

        if (!reduced) {

            requestAnimationFrame(draw);
        }
    }

    requestAnimationFrame(draw);

    // Hỗ trợ chế độ giảm chuyển động
    if (reduced) {

        const refresh = () =>
            requestAnimationFrame(draw);

        addEventListener('scroll', refresh);
        addEventListener('resize', refresh);

        if (projectId) {

            new MutationObserver(refresh).observe(
                projectId,
                {
                    childList: true,
                    subtree: true,
                    characterData: true
                }
            );
        }
    }

})();