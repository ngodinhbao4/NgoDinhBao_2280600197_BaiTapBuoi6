var express = require('express');
var router = express.Router();
let productModel = require('../schemas/products')
let { ConvertTitleToSlug } = require('../utils/titleHandler')
let { getMaxID } = require('../utils/IdHandler')
let { checkLogin, checkRole } = require('../utils/authHandler')

// GET /products - Tất cả user có thể xem (không cần login)
// Nhưng vẫn lọc những sản phẩm bị xóa (soft delete)
router.get('/', async function (req, res, next) {
  try {
    let products = await productModel.find({ isDeleted: false });
    res.send(products);
  } catch (error) {
    res.status(500).send({
      message: "Lỗi khi lấy danh sách sản phẩm"
    });
  }
});

// GET /products/:id - Tất cả user có thể xem sản phẩm cụ thể (không cần login)
router.get('/:id', async function (req, res, next) {
  try {
    let result = await productModel.findOne({ 
      _id: req.params.id,
      isDeleted: false 
    });
    if (result) {
      res.send(result)
    } else {
      res.status(404).send({
        message: "Sản phẩm không tồn tại"
      })
    }
  } catch (error) {
    res.status(404).send({
      message: "Sản phẩm không tồn tại"
    })
  }
});

// POST /products - Chỉ mod, admin có thể tạo
router.post('/', checkLogin, checkRole(['mod', 'admin']), async function (req, res, next) {
  try {
    // Kiểm tra required fields
    if (!req.body.title || !req.body.description) {
      return res.status(400).send({
        message: "Vui lòng cung cấp title và description"
      });
    }

    let newItem = new productModel({
      title: req.body.title,
      slug: ConvertTitleToSlug(req.body.title),
      price: req.body.price || 0,
      description: req.body.description,
      images: req.body.images || "default-image-url"
    })
    await newItem.save()
    res.send(newItem);
  } catch (error) {
    res.status(400).send({
      message: error.message
    });
  }
});

// PUT /products/:id - Chỉ mod, admin có thể cập nhật
router.put('/:id', checkLogin, checkRole(['mod', 'admin']), async function (req, res, next) {
  try {
    let id = req.params.id;
    let updatedItem = await productModel.findByIdAndUpdate(
      id,
      req.body,
      { new: true }
    );
    if (!updatedItem) {
      return res.status(404).send({
        message: "Sản phẩm không tồn tại"
      });
    }
    res.send(updatedItem);
  } catch (error) {
    res.status(400).send({
      message: error.message
    });
  }
});

// DELETE /products/:id - Chỉ admin có thể xóa
router.delete('/:id', checkLogin, checkRole(['admin']), async function (req, res, next) {
  try {
    let id = req.params.id;
    let updatedItem = await productModel.findByIdAndUpdate(
      id,
      { isDeleted: true },
      { new: true }
    );
    if (!updatedItem) {
      return res.status(404).send({
        message: "Sản phẩm không tồn tại"
      });
    }
    res.send(updatedItem);
  } catch (error) {
    res.status(400).send({
      message: error.message
    });
  }
});

module.exports = router;
