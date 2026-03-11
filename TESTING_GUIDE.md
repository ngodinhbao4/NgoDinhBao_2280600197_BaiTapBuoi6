# Testing Guide - Hướng dẫn kiểm tra các chức năng

## 🎯 Danh sách test cases cho 4 chức năng yêu cầu

### Chức năng 1️⃣: Check Login cho các Request

#### Test 1.1: Login check trên protected endpoint
```bash
# Test GET /users mà không có token (phải fail)
curl -X GET http://localhost:3000/users
# Expected: 401 hoặc 403 "Vui lòng đăng nhập"

# Test GET /users với token hợp lệ (phải success)
curl -X GET http://localhost:3000/users \
  -H "Authorization: Bearer <valid_token>"
# Expected: 200 OK, danh sách users
```

#### Test 1.2: Role check sau khi login
```bash
# Tạo 2 users: một admin, một user thường
# Login với user thường
TOKEN=$(curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"user","password":"User@1234"}' | jq -r '.')

# Cố gắng access /users (yêu cầu admin/mod)
curl -X GET http://localhost:3000/users \
  -H "Authorization: Bearer $TOKEN"
# Expected: 403 "Bạn không có quyền. Yêu cầu role: admin, mod"
```

---

### Chức năng 2️⃣: Set Quyền (Admin: Full, Mod: ReadAll)

#### Test 2.1: Admin có full quyền
```bash
# Login as admin
ADMIN_TOKEN=<admin_token>

# ✅ GET /users (admin có quyền)
curl -X GET http://localhost:3000/users \
  -H "Authorization: Bearer $ADMIN_TOKEN"
# Expected: 200 OK

# ✅ POST /users (admin có quyền)
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{"username":"newuser","password":"Pass@1234","email":"new@test.com","role":"<role_id>"}'
# Expected: 200 OK, user created

# ✅ PUT /users/:id (admin có quyền)
curl -X PUT http://localhost:3000/users/<user_id> \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{"fullName":"Updated Name"}'
# Expected: 200 OK

# ✅ DELETE /users/:id (admin có quyền)
curl -X DELETE http://localhost:3000/users/<user_id> \
  -H "Authorization: Bearer $ADMIN_TOKEN"
# Expected: 200 OK, isDeleted=true
```

#### Test 2.2: Mod có ReadAll quyền
```bash
# Login as mod
MOD_TOKEN=<mod_token>

# ✅ GET /users (mod có quyền)
curl -X GET http://localhost:3000/users \
  -H "Authorization: Bearer $MOD_TOKEN"
# Expected: 200 OK

# ✅ GET /users/:id (mod có quyền)
curl -X GET http://localhost:3000/users/<user_id> \
  -H "Authorization: Bearer $MOD_TOKEN"
# Expected: 200 OK

# ❌ POST /users (mod KHÔNG có quyền - chỉ ReadAll)
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $MOD_TOKEN" \
  -d '{"username":"newuser","password":"Pass@1234","email":"new@test.com","role":"<role_id>"}'
# Expected: 403 "Bạn không có quyền"

# ❌ PUT /users/:id (mod KHÔNG có quyền)
curl -X PUT http://localhost:3000/users/<user_id> \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $MOD_TOKEN" \
  -d '{"fullName":"Updated Name"}'
# Expected: 403 "Bạn không có quyền"

# ❌ DELETE /users/:id (mod KHÔNG có quyền)
curl -X DELETE http://localhost:3000/users/<user_id> \
  -H "Authorization: Bearer $MOD_TOKEN"
# Expected: 403 "Bạn không có quyền"
```

---

### Chức năng 3️⃣: Set Quyền cho Product

#### Test 3.1: GET /products - Public (không cần login)
```bash
# ✅ GET tất cả products (không cần token)
curl -X GET http://localhost:3000/products
# Expected: 200 OK, danh sách sản phẩm

# ✅ GET một product (không cần token)
curl -X GET http://localhost:3000/products/<product_id>
# Expected: 200 OK, chi tiết sản phẩm

# Lưu ý: Kết quả chỉ bao gồm products có isDeleted = false
```

#### Test 3.2: POST /products - chỉ Mod, Admin
```bash
# ❌ POST sản phẩm mà không login
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -d '{"title":"Product","description":"Desc","price":100}'
# Expected: 401/403 "Vui lòng đăng nhập"

# ✅ POST sản phẩm với mod account
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $MOD_TOKEN" \
  -d '{
    "title":"Laptop Dell",
    "description":"High performance laptop",
    "price":1500,
    "images":"laptop.jpg"
  }'
# Expected: 200 OK, sản phẩm được tạo

# ✅ POST sản phẩm với admin account
curl -X POST http://localhost:3000/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{"title":"Phone","description":"Smartphone","price":800}'
# Expected: 200 OK
```

#### Test 3.3: PUT /products/:id - chỉ Mod, Admin
```bash
# ✅ UPDATE sản phẩm với mod
curl -X PUT http://localhost:3000/products/<product_id> \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $MOD_TOKEN" \
  -d '{"price":1200,"title":"Updated Title"}'
# Expected: 200 OK

# ✅ UPDATE sản phẩm với admin
curl -X PUT http://localhost:3000/products/<product_id> \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -d '{"price":1300}'
# Expected: 200 OK
```

#### Test 3.4: DELETE /products/:id - chỉ Admin
```bash
# ❌ DELETE sản phẩm với mod (KHÔNG có quyền)
curl -X DELETE http://localhost:3000/products/<product_id> \
  -H "Authorization: Bearer $MOD_TOKEN"
# Expected: 403 "Bạn không có quyền. Yêu cầu role: admin"

# ✅ DELETE sản phẩm với admin (có quyền)
curl -X DELETE http://localhost:3000/products/<product_id> \
  -H "Authorization: Bearer $ADMIN_TOKEN"
# Expected: 200 OK, isDeleted=true
```

---

### Chức năng 4️⃣⭐: Đổi Mật khẩu (oldPassword + newPassword)

#### Test 4.1: Đổi mật khẩu thành công
```bash
# Bước 1: Tạo user và login
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username":"testuser",
    "email":"test@test.com",
    "password":"OldPass@2024"
  }'

# Bước 2: Login
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username":"testuser",
    "password":"OldPass@2024"
  }'
# Copy token từ response

# Bước 3: Đổi mật khẩu
curl -X POST http://localhost:3000/users/change-password \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "oldPassword":"OldPass@2024",
    "newPassword":"NewPass@2024"
  }'
# Expected: 200 OK, { "message": "Đổi mật khẩu thành công" }

# Bước 4: Login với mật khẩu mới
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username":"testuser",
    "password":"NewPass@2024"
  }'
# Expected: 200 OK, token được return
```

#### Test 4.2: Error cases - oldPassword sai
```bash
curl -X POST http://localhost:3000/users/change-password \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "oldPassword":"WrongPassword@123",
    "newPassword":"NewPass@2024"
  }'
# Expected: 400 "Mật khẩu cũ không chính xác"
```

#### Test 4.3: Error cases - newPassword quá ngắn
```bash
curl -X POST http://localhost:3000/users/change-password \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "oldPassword":"MyPassword@123",
    "newPassword":"Short1"
  }'
# Expected: 400 "Password mới phải có ít nhất 8 ký tự"
```

#### Test 4.4: Error cases - Missing fields
```bash
# Thiếu newPassword
curl -X POST http://localhost:3000/users/change-password \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "oldPassword":"MyPassword@123"
  }'
# Expected: 400 "Vui lòng cung cấp oldPassword và newPassword"
```

#### Test 4.5: Error cases - Không login
```bash
curl -X POST http://localhost:3000/users/change-password \
  -H "Content-Type: application/json" \
  -d '{
    "oldPassword":"MyPassword@123",
    "newPassword":"NewPass@2024"
  }'
# Expected: 401/403 "Vui lòng đăng nhập"
```

---

## 📱 Test bằng Postman

### Collection Setup

1. **Environment Variables:**
   - `base_url` = `http://localhost:3000`
   - `admin_token` = (lấy từ login)
   - `mod_token` = (lấy từ login)
   - `user_token` = (lấy từ login)
   - `product_id` = (lấy từ tạo sản phẩm)
   - `user_id` = (lấy từ tạo user)

2. **Requests:**
   - **POST /auth/login** - Lấy token
   - **GET /users** - Kiểm tra admin/mod quyền
   - **GET /products** - Public access
   - **POST /products** - Kiểm tra mod/admin
   - **POST /users/change-password** - Đổi mật khẩu

---

## ✅ Checklist Kiểm tra

- [ ] Login check middleware hoạt động (yêu cầu token)
- [ ] Admin có full quyền (GET, POST, PUT, DELETE tất cả)
- [ ] Mod có ReadAll quyền (chỉ GET)
- [ ] Products GET public (không cần login)
- [ ] Products POST/PUT chỉ mod/admin
- [ ] Products DELETE chỉ admin
- [ ] Change password yêu cầu login
- [ ] Change password kiểm tra oldPassword
- [ ] Change password kiểm tra newPassword >= 8 ký tự
- [ ] Change password hash mật khẩu mới
- [ ] Soft delete hoạt động (isDeleted=true, không xóa vĩnh viễn)

---

## 🐛 Troubleshooting

Nếu gặp lỗi:

1. **"Không thể lấy token"**
   - Kiểm tra username/password đúng không
   - Kiểm tra user tồn tại trong database
   - Kiểm tra MongoDB kết nối

2. **"403 Bạn không có quyền"**
   - Kiểm tra user có role không
   - Kiểm tra role name chính xác (admin, mod, ...)
   - Kiểm tra endpoint yêu cầu role nào

3. **"Token hết hạn"**
   - Token có hiệu lực 1 giờ
   - Login lại để lấy token mới

4. **"oldPassword không chính xác"**
   - Kiểm tra mật khẩu cũ nhập đúng không
   - Kiểm tra case sensitivity

---

## 📊 Expected Results Summary

| Test Case | Expected Status | Notes |
|-----------|-----------------|-------|
| GET /users (no token) | 401/403 | Login required |
| GET /users (admin) | 200 | Full access |
| GET /users (mod) | 200 | ReadAll |
| POST /users (admin) | 200 | Can create |
| POST /users (mod) | 200 | Can create |
| GET /products | 200 | Public |
| POST /products (admin) | 200 | Can create |
| POST /products (mod) | 200 | Can create |
| DELETE /products (admin) | 200 | Can delete |
| DELETE /products (mod) | 403 | Cannot delete |
| POST /change-password | 200 | Success if oldPassword correct |
| POST /change-password (wrong old) | 400 | Fail with message |

---

**Notes**: Tất cả requests đều return JSON format. Hãy check Content-Type header là application/json.
