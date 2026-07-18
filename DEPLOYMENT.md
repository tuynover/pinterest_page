# Hướng dẫn triển khai dự án (Deployment Guide)

Dự án này sử dụng **Next.js (App Router, Tailwind CSS v4)** kết hợp với **Supabase (Cơ sở dữ liệu & Xác thực)** và cổng thanh toán **VietQR**. 

Dưới đây là hướng dẫn chi tiết từng bước để đưa website của bạn lên môi trường chạy thực tế (Production) hoàn toàn miễn phí trên **Supabase** và **Vercel**.

---

## BƯỚC 1: Cấu hình cơ sở dữ liệu & tài khoản quản trị trên Supabase

**Supabase** sẽ lưu trữ cơ sở dữ liệu danh sách sản phẩm và quản lý việc đăng nhập của admin.

1. **Đăng ký tài khoản Supabase**:
   - Truy cập trang chủ [https://supabase.com](https://supabase.com) và đăng ký tài khoản miễn phí (bằng tài khoản GitHub hoặc Email).
   - Tạo một tổ chức (Organization) và nhấn **New Project** để tạo dự án mới.
   - Nhập tên dự án (ví dụ: `uistore-db`), mật khẩu cơ sở dữ liệu (Database Password) và chọn khu vực máy chủ (khuyên dùng khu vực Đông Nam Á như Singapore để tối ưu tốc độ kết nối về Việt Nam).
   - Nhấn **Create new project** và đợi khoảng 1 - 2 phút để dự án được khởi tạo.

2. **Chạy Script cấu hình Database**:
   - Trong giao diện quản lý của Supabase, chọn mục **SQL Editor** ở thanh menu bên trái.
   - Nhấn **New query** để tạo một trang viết SQL mới.
   - Mở file [schema.sql](file:///t:/page/supabase/schema.sql) trong thư mục dự án của bạn, sao chép toàn bộ nội dung và dán vào SQL Editor trên Supabase.
   - Nhấn nút **Run** để khởi chạy lệnh.
   - Lệnh này sẽ tạo bảng `products` chứa các cột cần thiết (tiêu đề, mô tả, giá bán, link ảnh, link tải zip...) và thiết lập các chính sách bảo mật Row Level Security (RLS) để chỉ admin có tài khoản mới được ghi dữ liệu, còn công chúng chỉ được xem sản phẩm.

3. **Tạo tài khoản Quản trị viên (Admin)**:
   - Đi tới mục **Authentication** (biểu tượng khóa) ở menu bên trái.
   - Chọn mục **Users** -> Nhấn nút **Add user** -> chọn **Create user**.
   - Nhập **Email** và **Mật khẩu** bạn muốn đặt cho tài khoản admin (tài khoản này dùng để đăng nhập vào trang `/admin` trên web).
   - Bỏ chọn dấu tick ở ô *Auto-confirm user?* nếu bạn muốn xác nhận thủ công (khuyên dùng: hãy **TÍCH CHỌN** ô *Auto-confirm user?* để tài khoản hoạt động ngay lập tức mà không cần kiểm tra hộp thư xác nhận).
   - Nhấn **Save** để hoàn tất tạo tài khoản.

4. **Tắt chế độ đăng ký tự do (Bảo mật)**:
   - Để ngăn người lạ tự đăng ký tài khoản admin trên trang của bạn, hãy vào **Authentication** -> **Providers** -> Nhấp vào **Email**.
   - Tắt (Disable) tùy chọn **Allow new users to sign up** (chỉ cho phép đăng nhập và tạo user thủ công từ dashboard Supabase của bạn).
   - Nhấn **Save**.

5. **Lấy thông tin kết nối API**:
   - Vào **Project Settings** (biểu tượng bánh răng ở dưới cùng menu bên trái) -> Chọn mục **API**.
   - Tại đây, hãy sao chép lại 2 giá trị sau để cấu hình trên Vercel sau này:
     - **Project URL** (ví dụ: `https://abcdxyz.supabase.co`)
     - **API Key** (mục `anon public`, ví dụ: `eyJhbGciOiJIUzI1NiIsInR5cCI...`)

---

## BƯỚC 2: Chuẩn bị mã nguồn và đưa lên GitHub

Bạn cần đưa dự án này lên GitHub cá nhân để Vercel có thể lấy code và tự động deploy.

1. **Đăng nhập vào GitHub**: Truy cập [https://github.com](https://github.com) và tạo một repository mới (ví dụ tên repository: `uistore-landingpage`). Chọn chế độ **Private** (Riêng tư) để bảo mật mã nguồn nếu muốn.
2. **Đẩy mã nguồn lên GitHub**:
   Mở terminal tại thư mục dự án `t:\page` và chạy các lệnh Git sau:
   ```bash
   git init
   git add .
   git commit -m "initial commit: build landing page with admin panel"
   git branch -M main
   git remote add origin https://github.com/ten-tai-khoan-github/uistore-landingpage.git
   git push -u origin main
   ```

---

## BƯỚC 3: Triển khai Website lên Vercel (Hosting miễn phí)

**Vercel** là nền tảng tốt nhất để chạy ứng dụng Next.js, tự động tối ưu hóa tốc độ tải trang toàn cầu.

1. **Đăng ký tài khoản Vercel**:
   - Truy cập [https://vercel.com](https://vercel.com) và đăng ký tài khoản (chọn tài khoản Hobby miễn phí). Liên kết trực tiếp với tài khoản GitHub của bạn để việc quản lý dễ dàng nhất.
2. **Import Dự án**:
   - Tại trang tổng quan Vercel Dashboard, nhấn **Add New...** -> Chọn **Project**.
   - Trong danh sách các repository GitHub, tìm dự án `uistore-landingpage` bạn vừa tải lên và nhấn **Import**.
3. **Cấu hình biến môi trường (Environment Variables)**:
   - Tại phần cài đặt dự án, kéo xuống và mở rộng mục **Environment Variables**.
   - Lần lượt nhập các biến môi trường sau (Copy thông tin từ Supabase và tài khoản Ngân hàng của bạn):

| Tên biến (Key) | Giá trị (Value) | Giải thích |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | *Dán URL của Supabase lấy ở Bước 1* | URL kết nối database |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | *Dán Anon Key lấy ở Bước 1* | Khóa truy cập database public |
| `NEXT_PUBLIC_BANK_ID` | `vcb` *(hoặc mã ngân hàng khác)* | Mã ngân hàng bạn sử dụng (ví dụ: `vcb`, `tpb`, `acb`, `mbb`...) |
| `NEXT_PUBLIC_BANK_ACCOUNT` | `1234567890` *(số tài khoản)* | Số tài khoản ngân hàng nhận tiền chuyển khoản |
| `NEXT_PUBLIC_BANK_ACCOUNT_NAME` | `NGUYEN VAN A` | Họ và tên chủ tài khoản (viết HOA không dấu) |

*Mẹo tra cứu mã ngân hàng (Bank ID): Bạn dùng ngân hàng nào thì viết mã viết tắt của ngân hàng đó (ví dụ Vietcombank là `vcb`, TPBank là `tpb`, Vietinbank là `vtb`, Techcombank là `tcb`, MBBank là `mbb`...).*

4. **Triển khai**:
   - Nhấn nút **Deploy** ở dưới cùng.
   - Vercel sẽ tự động build ứng dụng Next.js. Quá trình này diễn ra trong khoảng 1 - 2 phút. Sau khi hoàn thành, bạn sẽ nhận được một địa chỉ tên miền miễn phí dạng `https://uistore-landingpage.vercel.app`.

---

## BƯỚC 4: Vận hành và Quản lý dữ liệu

Bây giờ hệ thống của bạn đã đi vào hoạt động thực tế! Hãy tiến hành cấu hình dữ liệu của bạn:

1. **Truy cập trang Quản trị**:
   - Mở trình duyệt và truy cập vào đường link website của bạn kèm theo hậu tố `/admin` (ví dụ: `https://uistore-landingpage.vercel.app/admin`).
2. **Đăng nhập**:
   - Nhập email và mật khẩu admin mà bạn đã tạo ở Supabase (Bước 1.3).
3. **Cập nhật dữ liệu sản phẩm**:
   - Click nút **Thêm sản phẩm mới**.
   - Điền tên giao diện, mô tả, link ảnh minh họa (ảnh bạn có thể tải lên các trang như Imgur hoặc host ảnh khác rồi dán link vào).
   - Chọn loại sản phẩm:
     - **Miễn phí**: Bạn dán đường link tải về file Zip của sản phẩm đó (ví dụ link Drive share công khai, link GitHub release, link Dropbox, hoặc Mediafire...).
     - **Có phí**: Bạn nhập giá tiền cần bán (ví dụ: `99000` hoặc `150000`).
   - Nhấn **Lưu sản phẩm**.
4. **Kiểm tra**:
   - Quay lại trang chủ của website. Bạn sẽ thấy sản phẩm mới được hiển thị ngay lập tức với giao diện hiện đại và các nút chức năng hoạt động đúng như mong muốn.
     - Khi ấn tải sản phẩm Free: Trình duyệt sẽ tải trực tiếp file zip từ link bạn đã cấu hình mà không cần load lại trang.
     - Khi ấn mua sản phẩm Paid: Modal thanh toán hiện ra tích hợp sẵn mã QR của bạn, số tiền chuyển khoản chính xác và mã nội dung chuyển khoản tự động khớp với ID sản phẩm để bạn tiện theo dõi.
