import mongoose from "mongoose";

const saleSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      // required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    // Product original buy price
    buyPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    // Product original sale price
    salePrice: {
      type: Number,
      required: true,
      min: 0,
    },

    // User selected/custom price
    choosePrice: {
      type: Number,
      required: true,
      min: 0,
    },

    method: {
      type: String,
      required: true,
      enum: ["cash", "online", "upi", "invoice","cod"]
    },

    totalAmount: {
      type: Number,
      default: 0,
    },

    profitAmount: {
      type: Number,
      default: 0,
    },

    profitMargin: {
      type: Number,
      default: 0,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    }

  },
  {
    timestamps: true,
  }
);

// Auto calculate before save
saleSchema.pre("save", function () {
  this.totalAmount = this.choosePrice * this.quantity;

  this.profitAmount =
    (this.choosePrice - this.buyPrice) * this.quantity;

  this.profitMargin =
    ((this.choosePrice - this.buyPrice) / this.buyPrice) * 100;


});

const Sale = mongoose.model("Sale", saleSchema);

export default Sale;