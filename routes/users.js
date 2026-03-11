var express = require("express");
var router = express.Router();
let bcrypt = require('bcrypt')
let { userPostValidation, validateResult } =
  require('../utils/validationHandler')
let { checkLogin,checkRole } = require('../utils/authHandler')

let userController = require("../controllers/users");
let userModel = require("../schemas/users");


router.get("/", checkLogin,checkRole(["admin", "mod"]) , async function (req, res, next) {
  let result = await userController.getAllUser();
  res.send(result)
});

// Route change-password PHẢI đặt TRƯỚC /:id để Express match đúng
router.post("/change-password", checkLogin, async function(req, res, next){
  try {
    let { oldPassword, newPassword } = req.body;
    
    // Kiểm tra required fields
    if (!oldPassword || !newPassword) {
      return res.status(400).send({ 
        message: "Vui lòng cung cấp oldPassword và newPassword" 
      });
    }

    // Kiểm tra password mới có đủ mạnh không
    if (newPassword.length < 8) {
      return res.status(400).send({ 
        message: "Password mới phải có ít nhất 8 ký tự" 
      });
    }

    let user = await userController.FindByID(req.userId);
    if (!user) {
      return res.status(404).send({ 
        message: "User không tồn tại" 
      });
    }

    // Kiểm tra password cũ
    let isPasswordMatch = bcrypt.compareSync(oldPassword, user.password);
    if (!isPasswordMatch) {
      return res.status(400).send({ 
        message: "Mật khẩu cũ không chính xác" 
      });
    }

    // Hash password mới
    let hashPassword = bcrypt.hashSync(newPassword, 10);
    user.password = hashPassword;
    await user.save();
    
    res.send({ 
      message: "Đổi mật khẩu thành công" 
    });
  } catch (error) {
    res.status(400).send({ 
      message: error.message 
    });
  }
});

router.get("/:id", checkLogin,checkRole(["admin", "mod"]), async function (req, res, next) {
  try {
    let result = await userController.FindByID(req.params.id)
    if (result) {
      res.send(result);
    }
    else {
      res.status(404).send({ message: "id not found" });
    }
  } catch (error) {
    res.status(404).send({ message: "id not found" });
  }
});

router.post("/", checkLogin, checkRole(["admin", "mod"]), userPostValidation, validateResult,
  async function (req, res, next) {
    try {
      let newItem = await userController.CreateAnUser(
        req.body.username,
        req.body.password,
        req.body.email,
        req.body.role,
        req.body.fullName || "",
        req.body.avatarUrl || "",
        req.body.status || false
      )
      // populate cho đẹp
      let saved = await userController.FindByID(newItem._id);
      res.send(saved);
    } catch (err) {
      res.status(400).send({ message: err.message });
    }
  });

router.put("/:id",checkLogin,checkRole(["admin"]), async function (req, res, next) {
  try {
    let id = req.params.id;
    let updatedItem = await userModel.findOne({ _id: id, isDeleted: false })
    if (!updatedItem) return res.status(404).send({ message: "id not found" });
    let keys = Object.keys(req.body);
    for (const key of keys) {
      updatedItem[key] = req.body[key];
    }
    await updatedItem.save();
    let populated = await userModel
      .findById(updatedItem._id)
    res.send(populated);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});
router.delete("/:id",checkLogin,checkRole(["admin"]), async function (req, res, next) {
  try {
    let id = req.params.id;
    let updatedItem = await userModel.findByIdAndUpdate(
      id,
      { isDeleted: true },
      { new: true }
    );
    if (!updatedItem) {
      return res.status(404).send({ message: "id not found" });
    }
    res.send(updatedItem);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

module.exports = router;