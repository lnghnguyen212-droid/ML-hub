# ML Nexus – Nền tảng tích hợp Machine Learning

## 1. Giới thiệu

ML Nexus là nền tảng web trung tâm được xây dựng nhằm tích hợp, quản lý và khai thác các ứng dụng Machine Learning thuộc chuyên ngành Khoa học Dữ liệu.

Hệ thống cho phép người dùng khám phá các đồ án, thực hiện dự đoán trực tuyến, kiểm tra trạng thái dịch vụ và sử dụng cơ chế xác thực tập trung.

## 2. Các đồ án tích hợp

| Đồ án | Tên ứng dụng | Chức năng |
|---|---|---|
| DA1 | Iris Classifier | Phân loại hoa Iris bằng SVM |
| DA2 | Breast Cancer SVM | Hỗ trợ phân loại khối u |
| DA3 | Air Quality Forecasting | Dự báo chất lượng không khí |
| DA4 | ML Nexus | Tích hợp và quản lý các ứng dụng |

## 3. Chức năng chính

- Giới thiệu cá nhân và các đồ án.
- Đăng ký, đăng nhập và quản lý phiên xác thực.
- Đăng nhập một lần (SSO) giữa DA4, DA1 và DA2.
- Dự đoán trực tuyến thông qua các API độc lập.
- Kiểm tra trạng thái và thời gian phản hồi của dịch vụ.
- Quản lý tài khoản bằng cơ sở dữ liệu riêng.
- Xử lý lỗi kết nối giữa các thành phần.

## 4. Công nghệ sử dụng

- Frontend: HTML, CSS, JavaScript.
- Backend: Python, FastAPI.
- Machine Learning: Scikit-learn.
- Database: PostgreSQL, SQLite.
- API Gateway: HTTPX.
- Authentication: Session, SSO.
- Deployment: GitHub, Render.

## 5. Kiến trúc hệ thống

ML Nexus sử dụng kiến trúc mô-đun, trong đó mỗi ứng dụng Machine Learning được triển khai độc lập. DA4 đóng vai trò trung tâm điều phối yêu cầu, xác thực người dùng và kết nối các dịch vụ.

DA3 là ứng dụng công khai, không yêu cầu đăng nhập riêng.

## 6. Hướng dẫn chạy hệ thống

Cài đặt thư viện:

`pip install -r backend/requirements.txt`

Khởi động backend từ thư mục gốc:

`uvicorn backend.main:app --reload`

Truy cập:

`http://127.0.0.1:8000`

Cần cấu hình các biến môi trường xác thực, cơ sở dữ liệu và URL dịch vụ tương ứng trước khi sử dụng đầy đủ chức năng.

## 7. Website triển khai

- DA1: https://iris-fastapi-200k.onrender.com
- DA2: https://breast-cancer-svm-api-6yrq.onrender.com
- DA3: https://da3-air-quality.onrender.com
- DA4: https://mlhub-da4-app.onrender.com

## 8. Định hướng phát triển

- Mở rộng tích hợp các mô hình Machine Learning.
- Nâng cao bảo mật và quản lý người dùng.
- Tối ưu hiệu năng và khả năng mở rộng hệ thống.

Dự án phục vụ mục đích học tập và nghiên cứu, không thay thế các hệ thống chẩn đoán y tế chuyên nghiệp.