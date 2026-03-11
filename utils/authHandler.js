let jwt = require('jsonwebtoken')
let userController = require("../controllers/users");
module.exports = {
    checkLogin: function (req, res, next) {
        try {
            let token;
            if (req.cookies.token) {
                token = req.cookies.token
            }
            else {
                if(!req.headers.authorization){
                    req.user = { role: 'guest' };
                    return next();
                }
                let authorizationToken = req.headers.authorization;
                if (!authorizationToken.startsWith("Bearer")) {
                    req.user = { role: 'guest' };
                    return next();
                }
                token = authorizationToken.split(' ')[1];
            }
            // JWT verify sẽ tự động kiểm tra exp, không cần kiểm tra lại
            let result = jwt.verify(token, 'HUTECH');
            req.userId = result.id;
            next();
        } catch (error) {
            // Token invalid hoặc expired
            req.user = { role: 'guest' };
            next();
        }
    },
    checkRole: function (requiredRole) {
        return async function (req, res, next) {
            // Nếu yêu cầu guest role
            if(req.user && req.user.role === 'guest'){
                if (requiredRole.includes('guest')) {
                    return next();
                } else {
                    return res.status(403).send({
                        message: "Bạn không có quyền truy cập. Vui lòng đăng nhập."
                    });
                }
            }
            // Kiểm tra userId có tồn tại không
            if (!req.userId) {
                return res.status(401).send({
                    message: "Vui lòng đăng nhập để truy cập resource này"
                });
            }
            try {
                let getUser = await userController.FindByID(req.userId);
                if (!getUser) {
                    return res.status(403).send({
                        message: "User không tồn tại"
                    });
                }
                if (!getUser.role) {
                    return res.status(403).send({
                        message: "User không có role"
                    });
                }
                let roleName = getUser.role.name;
                if (requiredRole.includes(roleName)) {
                    // Lưu user info vào req để sử dụng ở controller
                    req.user = getUser;
                    next();
                } else {
                    res.status(403).send({
                        message: `Bạn không có quyền. Yêu cầu role: ${requiredRole.join(', ')}`
                    });
                }
            } catch (error) {
                res.status(500).send({
                    message: "Lỗi xảy ra khi kiểm tra quyền"
                });
            }
        }
    }
}