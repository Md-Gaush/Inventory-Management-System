import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    productname: {
      type: String,
      required: true,
      trim: true,
    },

    sku: {
      type: String,
      trim: true,
      unique: true,
    },

    price: {
      type: Number,
      required: true,
      min: 0, // ✅ good practice
    },
    
    sale: {
      type: Number,
      required: true,
      min: 0, // ✅ good practice
    },

    stock: {
      type: Number,
      required: true,
      min: 0, // ✅ good practice
    },

    category: {
      type :mongoose.Schema.Types.ObjectId,
      ref:"Category",
      required: true,
    },

    productImage: {
      url: {
        type: String,
      },
      public_id: {
        type: String,
      },
    },

    description: {
      type: String,
      trim: true,
    },

    brand:{
      type: String,
      trim: true,
    },

    color:{
      type: String,
      trim: true,
    },

    size:{
      type: String,
      trim: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },

  },
  { timestamps: true } // ✅ recommended
);

const Product = mongoose.model("Product",productSchema)
export default Product;