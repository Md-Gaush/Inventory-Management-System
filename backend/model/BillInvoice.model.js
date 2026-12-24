import mongoose from "mongoose";

/* ---------- Item Schema ---------- */
const itemSchema = new mongoose.Schema({
  categoryId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Category",
    default: null,
  },
  productId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    default: null,
  },
  hsnCode: String,
  description: String,
  quantity: Number,
  unitPrice: Number,
  amount: Number,
  discount: Number,
  tax: Number,
  taxAmount: Number,
});

/* ---------- Invoice Schema ---------- */
const invoiceSchema = new mongoose.Schema(
  {
    invoiceNumber: String,

    companyLogo: {
      url: String,
      public_id: String,
    },

    signature: {
      url: String,
      public_id: String,
    },

    invoiceTitle: String,
    companyName: String,
    companyAddress: String,
    gstIn: String,
    companyPhone: String,
    webName: String,
    email: String,
    date: String,

    billed: String,
    customerAddress: String,
    customerPhone: String,

    gst: String,
    placeSupply: String,

    

    items: [itemSchema],

    cgstPercentage: Number,
    cgstPrice: Number,
    sgstPercentage: Number,
    sgstPrice: Number,

    amountWord: String,
    term: String,
    payment: String,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("BillInvoice", invoiceSchema);