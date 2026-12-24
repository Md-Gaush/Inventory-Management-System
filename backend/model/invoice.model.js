import mongoose, { Schema } from "mongoose";

const invoiceSchema = new Schema(
  {
    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
    },
    companyLogo: {
      url: String,
      public_id: String,
    },
    signature: {
      url: String,
      public_id: String,
    },
    invoiceTitle: {
      type: String,
    },
    companyName: {
      type: String,
    },
    companyAddress: {
      type: String,
    },
    gstIn: {
      type: String,
    },
    companyPhone: {
      type: String,
    },
    webName: {
      type: String,
    },
    email: {
      type: String,
      trim: true,
    },
    date: {
      type: String,
      trim: true,
    },
    billed: {
      type: String,
      trim: true,
    },
    customerAddress: {
      type: String,
      trim: true,
    },
    customerPhone: {
      type: String,
    },
    gst: {
      type: String,
    },
    placeSupply: {
      type: String,
    },
    bankName: {
      type: String,
    },
    name: {
      type: String,
    },
    branchName: {
      type: String,
    },
    accountNumber: {
      type: String,
    },
    ifscCode: {
      type: String,
    },
    accountType: {
      type: String,
    },
    items: [
      {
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
        hsnCode: {
          type: String,
          trim: true,
        },
        description: {
          type: String,
          trim: true,
        },
        quantity: {
          type: Number,
          required: true,
          default: 0,
        },
        unitPrice: {
          type: Number,
          required: true,
          default: 0,
        },
        amount: {
          type: Number,
          default: 0,
        },
        discount: {
          type: Number,
          default: 0,
        },
        tax: {
          type: Number,
          default: 0,
        },
       
        taxAmount:{
          type: Number,
          default: 0,
        },
      },
    ],

    cgstPercentage: {
      type: String,
      trim: true,
    },
    cgstPrice: {
      type: String,
      trim: true,
    },

    sgstPercentage: {
      type: String,
      trim: true,
    },
    sgstPrice: {
      type: String,
      trim: true,
    },

    amountWord: {
      type: String,
    },
    term: {
      type: String,
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
  },
  { timestamps: true }
);

const Invoice = mongoose.model("Invoice", invoiceSchema);

export default Invoice;
