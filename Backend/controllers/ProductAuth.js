const mongoose = require("mongoose");
const productModel = require("../models/product-schema");
const usermodel = require("../models/user-model");
const imagekit = require("../config/imagekit");

module.exports.createProduct = async (req, res) => {
    try {
        const {
            name, price,article, discount, 
            bgColor, panelColor, textColor
        } = req.body;

        if (!req.file) {
            return res.status(400).json({
                message: "Image required"
            });
        }

        const uploadedImage = await imagekit.upload({
            file: req.file.buffer,
            fileName: req.file.originalname,
            folder: "/Basta-Products",
            useUniqueFileName: true
        });

        const newProduct = await productModel.create({
            image: uploadedImage.url,
            imagePublicId: uploadedImage.fileId,
            name,
            price,
            article,
            discount,
            bgColor,
            panelColor,
            textColor
        });

        res.status(201).json({
            message: "Product created successfully",
            product: newProduct
        });

    } catch (error) {
        console.log(error.message);

        res.status(500).json({
            message: "Failed to create product"
        });
    }
};

module.exports.updateProduct = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid product id"
            });
        }

        const product = await productModel.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        const {
            name, price, discount,
            bgColor, panelColor, textColor
        } = req.body;

        Object.assign(product, {
            name, price, discount,
            bgColor, panelColor, textColor
        });

        if (req.file) {
            const uploadedImage = await imagekit.upload({
                file: req.file.buffer,
                fileName: req.file.originalname,
                folder: "/Basta-Products",
                useUniqueFileName: true
            });

            if (product.imagePublicId) {
                await imagekit.deleteFile(product.imagePublicId);
            }

            product.image = uploadedImage.url;
            product.imagePublicId = uploadedImage.fileId;
        }

        await product.save();

        res.status(200).json({
            message: "Product updated successfully",
            product
        });

    } catch (error) {
        console.log(error.message);

        res.status(500).json({
            message: "Failed to update product"
        });
    }
};

module.exports.deleteProduct = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid product id" });
        }

        const deleted = await productModel.findByIdAndDelete(req.params.id);

        if (!deleted) {
            return res.status(404).json({ message: "Product not found" });
        }

        // jin users ke cart me ye product tha, wahan se bhi id hata do
        await usermodel.updateMany(
            { Card: deleted._id },
            { $pull: { Card: deleted._id } }
        );

        res.status(200).json({ message: "Product deleted successfully" });
    } catch (error) {
        console.log(error.message);
        res.status(500).json({ message: "Failed to delete product" });
    }
}