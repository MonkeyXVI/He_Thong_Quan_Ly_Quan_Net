# NetCafe Management System 🌐🎮

Hệ thống quản lý phòng máy (Quán Net) được xây dựng trên Next.js 15 (App Router), Prisma (SQLite hiện tại) và Tailwind CSS. Giao diện Dark-Mode chủ đạo mang phong cách Gaming (neon xanh/tím).

## Bắt đầu tính năng

### Yêu cầu
- Node.js bản mới nhất (khuyến nghị >= 20)

### Cài đặt và Khởi chạy
1. Vào thư mục gốc project:
   ```bash
   cd d:/Giua-ki/netcafe
   ```
2. Chạy lệnh cài đặt các thư viện (đã tải sẵn qua NPM):
   ```bash
   npm install
   ```
3. Tạo Database (nếu chưa có `dev.db`):
   ```bash
   npx prisma db push
   npx prisma generate
   ```
   *Lưu ý: Để tạo một tài khoản Admin ban đầu, hãy truy cập Prisma Studio chạy riêng (mật khẩu dùng hash code).*

4. Chạy Web Server ở localhost:
   ```bash
   npm run dev
   ```

5. Trải nghiệm hệ thống ở `http://localhost:3000` với giao diện Đăng nhập CyberSpace.

## Các chức năng chính (Dashboard Menu):
1. **Auth:** Phân quyền dùng `next-auth` (Role: Admin/Cashier).
2. **Tổng quan:** Tóm tắt dữ liệu, doanh thu 7 ngày (Recharts).
3. **PC Management:** Xem danh sách máy tính, chia lưới Desktop và quản lý nhóm máy báo hiệu bằng màu neon.
4. **Bán Hàng (POS):** Mở/Đóng phiên máy, thao tác tính tiền nhanh, chuyển đổi màu xanh.
5. **Dịch vụ:** Thêm sửa, thay đổi kho dữ liệu thức ăn, nước uống.
6. **Nhân viên:** Bảng kê khai nhân sự quán Net.

Bạn có thể chỉnh sửa URL database về PostgreSQL bất cứ lúc nào trong `prisma/schema.prisma`. 

Chúc bạn phát triển Quán Net thành công mạnh mẽ!
