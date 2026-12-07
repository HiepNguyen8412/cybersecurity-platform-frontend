# React + Vite

## Deploy lên GitHub Pages

1. Deploy backend lên Vercel và lấy domain production của API.
2. Trong repo frontend, vào **Settings → Secrets and variables → Actions → Variables**. Tạo repository variable `VITE_API_URL` với giá trị dạng `https://<domain-backend>/api`. Vite ghi URL công khai này vào bundle khi build.
3. Vào **Settings → Pages → Build and deployment**, chọn **GitHub Actions**.
4. Đưa workflow lên nhánh `main`. Mỗi lần push lên `main`, workflow build và publish thư mục `dist`. Khi đổi URL API, chạy lại **Actions → Deploy frontend to GitHub Pages → Run workflow** trên `main`.

Trang mặc định của repo là `https://hiepnguyen8412.github.io/cybersecurity-platform-frontend/`. Workflow tạo tệp HTML cho các đường dẫn cố định trong `AppRoutes.jsx` để các link như `/login` và `/reset-password?token=…` trả HTTP 200 khi mở trực tiếp. Link chia sẻ chứng chỉ dùng `/verify?code=…`. Các đường dẫn khác được xử lý qua `404.html`.

Để giữ link cũ `/verify/<mã>`, bản build xuất một tệp HTML cho mỗi mã mẫu công khai và mỗi mã trong repository variable `LEGACY_CERTIFICATE_CODES`. Khi bổ sung mã đã chia sẻ, phân cách các mã bằng dấu phẩy hoặc xuống dòng rồi chạy lại workflow Pages. Cả hai dạng link đều tra cứu qua API tại thời điểm mở.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## GitHub Pages

The Pages build connects to the public Spring Boot API. Set the frontend repository variable `VITE_API_URL` to the HTTPS production URL ending in `/api`. A push to `main` or a manual run of the Pages workflow builds and publishes the site. The API allows the GitHub Pages origin via CORS.

Use **Đăng nhập** to sign in or create an account. Open a course, choose **Ghi danh**, then mark individual lessons complete. Reloading the course retrieves the saved progress for the signed-in account.
