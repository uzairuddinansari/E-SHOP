const mongoose = require("mongoose");

const productSchema = mongoose.Schema({
    image: {
        type: String,
        required: true
    },
    imagePublicId: String,
    name: String,
    price: Number,
    article:{
        type:String,
        require:true
    },
    discount: {
        type: Number,
        default: 0
    },
    bgColor: String,
    panelColor: String,
    textColor: String,

});

module.exports = mongoose.model("products", productSchema);