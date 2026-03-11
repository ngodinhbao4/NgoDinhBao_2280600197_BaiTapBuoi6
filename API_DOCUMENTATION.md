# API Documentation - Hệ thống Quản lý

## Tổng quan về Quyền Truy cập (Access Control)

### Vai trò (Roles)
- **admin**: Có toàn quyền truy cập tất cả tài nguyên
- **mod**: Chỉ có quyền đọc (ReadAll)
- **guest**: Người dùng chưa đăng nhập

---

## Authentication (Xác thực)

### POST /auth/register
- **Mô tả**: Đăng ký tài khoản mới
- **Quyền**: Công khai (không yêu cầu login)
- **Body**:
  ```json
  {
    "username": "string (bắt buộc)",
    "password": "string (bắt buộc, tối thiểu 8 ký tự)",
    "email": "string (bắt buộc, phải là email hợp lệ)",
    "fullName": "string (tùy chọn)",
    "avatarUrl": "string (tùy chọn)"
  }
  ```

### POST /auth/login
- **Mô tả**: Đăng nhập và nhận JWT token
- **Quyền**: Công khai
- **Body**:
  ```json
  {
    "username": "string",
    "password": "string"
  }
  ```
- **Response**: JWT token (lưu trong cookie hoặc Authorization header)

### GET /auth/me
- **Mô tả**: Lấy thông tin user hiện tại
- **Quyền**: Yêu cầu login
- **Headers**: `Authorization: Bearer <token>` hoặc Cookie `token=<token>`

### POST /auth/logout
- **Mô tả**: Đăng xuất
- **Quyền**: Yêu cầu login

---

## Users (Quản lý Người dùng)

### GET /users
- **Mô tả**: Lấy danh sách tất cả người dùng
- **Quyền**: Chỉ **admin, mod**
- **Middleware**: `checkLogin`, `checkRole(["admin", "mod"])`

### GET /users/:id
- **Mô tả**: Lấy thông tin chi tiết một người dùng
- **Quyền**: Chỉ **admin, mod**
- **Middleware**: `checkLogin`, `checkRole(["admin", "mod"])`

### POST /users
- **Mô tả**: Tạo người dùng mới (chỉ admin, mod)
- **Quyền**: Chỉ **admin, mod**
- **Middleware**: `checkLogin`, `checkRole(["admin", "mod"])`
- **Body**:
  ```json
  {
    "username": "string (bắt buộc)",
    "password": "string (bắt buộc)",
    "email": "string (bắt buộc)",
    "role": "ObjectId (bắt buộc)",
    "fullName": "string (tùy chọn)",
    "avatarUrl": "string (tùy chọn)",
    "status": "boolean (tùy chọn)"
  }
  ```

### PUT /users/:id
- **Mô tả**: Cập nhật thông tin người dùng
- **Quyền**: Chỉ **admin**
- **Middleware**: `checkLogin`, `checkRole(["admin"])`
- **Body**: Các trường muốn cập nhật

### DELETE /users/:id
- **Mô tả**: Xóa người dùng (soft delete - đánh dấu isDeleted = true)
- **Quyền**: Chỉ **admin**
- **Middleware**: `checkLogin`, `checkRole(["admin"])`

### POST /users/change-password ⭐
- **Mô tả**: Đổi mật khẩu người dùng
- **Quyền**: Yêu cầu login
- **Middleware**: `checkLogin`
- **Body**:
  ```json
  {
    "oldPassword": "string (bắt buộc)",
    "newPassword": "string (bắt buộc, tối thiểu 8 ký tự)"
  }
  ```
- **Response**:
  ```json
  {
    "message": "Đổi mật khẩu thành công"
  }
  ```
- **Xử lý lỗi**:
  - Nếu mật khẩu cũ không chính xác: 400 "Mật khẩu cũ không chính xác"
  - Nếu mật khẩu mới quá ngắn: 400 "Password mới phải có ít nhất 8 ký tự"

---

## Products (Quản lý Sản phẩm)

### GET /products
- **Mô tả**: Lấy danh sách tất cả sản phẩm
- **Quyền**: **Công khai** - Tất cả user (không cần login)
- **Middleware**: Không có (công khai)
- **Lưu ý**: Tự động lọc những sản phẩm bị xóa (isDeleted = false)

### GET /products/:id
- **Mô tả**: Lấy thông tin chi tiết một sản phẩm
- **Quyền**: **Công khai** - Tất cả user (không cần login)
- **Middleware**: Không có (công khai)

### POST /products
- **Mô tả**: Tạo sản phẩm mới
- **Quyền**: Chỉ **mod, admin**
- **Middleware**: `checkLogin`, `checkRole(['mod', 'admin'])`
- **Body**:
  ```json
  {
    "title": "string (bắt buộc)",
    "description": "string (bắt buộc)",
    "price": "number (tùy chọn, mặc định 0)",
    "images": "string (tùy chọn)"
  }
  ```

### PUT /products/:id
- **Mô tả**: Cập nhật sản phẩm
- **Quyền**: Chỉ **mod, admin**
- **Middleware**: `checkLogin`, `checkRole(['mod', 'admin'])`
- **Body**: Các trường muốn cập nhật

### DELETE /products/:id
- **Mô tả**: Xóa sản phẩm (soft delete)
- **Quyền**: Chỉ **admin**
- **Middleware**: `checkLogin`, `checkRole(['admin'])`

---

## Roles (Quản lý Vai trò)

### GET /roles
- **Mô tả**: Lấy danh sách tất cả vai trò
- **Quyền**: Chỉ **admin, mod**
- **Middleware**: `checkLogin`, `checkRole(["admin", "mod"])`

### GET /roles/:id
- **Mô tả**: Lấy thông tin chi tiết một vai trò
- **Quyền**: Chỉ **admin, mod**
- **Middleware**: `checkLogin`, `checkRole(["admin", "mod"])`

### POST /roles
- **Mô tả**: Tạo vai trò mới
- **Quyền**: Chỉ **admin**
- **Middleware**: `checkLogin`, `checkRole(["admin"])`

### PUT /roles/:id
- **Mô tả**: Cập nhật vai trò
- **Quyền**: Chỉ **admin**
- **Middleware**: `checkLogin`, `checkRole(["admin"])`

### DELETE /roles/:id
- **Mô tả**: Xóa vai trò
- **Quyền**: Chỉ **admin**
- **Middleware**: `checkLogin`, `checkRole(["admin"])`

---

## Bảng Tóm tắt Quyền Truy cập

| Endpoint | GET | POST | PUT | DELETE | Quyền |
|----------|-----|------|-----|--------|-------|
| `/users` | ✅ | ✅ | ✅ | ✅ | GET/DELETE: admin; POST/PUT: admin, mod |
| `/products` | ✅ | ✅ | ✅ | ✅ | GET: Public; POST/PUT: mod, admin; DELETE: admin |
| `/roles` | ✅ | ✅ | ✅ | ✅ | GET: admin, mod; POST/PUT/DELETE: admin |
| `/auth` | - | ✅ | - | - | register/login: public; logout: login required |

---

## Authentication Methods

1. **Cookie** (Recommended for browsers):
   - Sau khi login, token được lưu trong cookie `token`
   - Tự động gửi với mỗi request

2. **Authorization Header** (Recommended for APIs):
   ```
   Authorization: Bearer <jwt_token>
   ```

---

## Error Handling

Các lỗi common:

| Status | Message | Nguyên nhân |
|--------|---------|-----------|
| 401 | "Vui lòng đăng nhập để truy cập resource này" | Token hết hạn hoặc không hợp lệ |
| 403 | "Bạn không có quyền. Yêu cầu role: admin" | User không có role yêu cầu |
| 404 | "User/Product không tồn tại" | ID không tồn tại |
| 400 | "Mật khẩu cũ không chính xác" | Sai mật khẩu cũ khi đổi mật khẩu |

---

## Các Chức năng Đã Thực hiện ✅

- ✅ Check login cho các request (middleware `checkLogin`)
- ✅ Check role cho các request (middleware `checkRole`)
- ✅ Set quyền admin: full quyền
- ✅ Set quyền mod: ReadAll (GET trên users, roles)
- ✅ Set quyền cho product:
  - GET: Public (không cần login)
  - POST, PUT: mod, admin
  - DELETE: admin
- ✅ Thao tác đổi mật khẩu với oldPassword và newPassword (POST /users/change-password)
- ✅ Lọc soft delete trên tất cả GET endpoints
- ✅ Better error handling trên tất cả endpoints
- ✅ Validation trên password change

---

## Notes

1. **JWT Secret**: "HUTECH"
2. **Token Expiry**: 1 giờ (3600 giây)
3. **Soft Delete**: Tất cả DELETE sử dụng `isDeleted = true` thay vì xóa vĩnh viễn
4. **Password Hashing**: Sử dụng bcrypt với salt rounds = 10
5. **Validation**: 
   - Email phải hợp lệ
   - Password phải có tối thiểu 8 ký tự
   - Username, email phải unique
