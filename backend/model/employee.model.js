import mongoose, { Schema } from "mongoose";

const employeeSchema = new Schema(
  {
    name: {
      type: String,
      trim: true,
      required: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please use a valid email address"],
    },

    phone: {
      type: String,
      trim: true,
    },

    permissions: {
      dashboard: { type: Boolean, default: false },
      category: { type: Boolean, default: false },
      product: { type: Boolean, default: false },
      sale: { type: Boolean, default: false },
      management: { type: Boolean, default: false },
      report: { type: Boolean, default: false },
      variant: { type: Boolean, default: false },
      invoice: { type: Boolean, default: false },
      billinvoice: { type: Boolean, default: false },
      newbill: { type: Boolean, default: false },
    },

    password: {
      type: String,
      select: false,
      required: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
  },
  { timestamps: true }
);

// ✅ SAFE EXPORT (VERY IMPORTANT)
const Employee =
  mongoose.models.Employee ||
  mongoose.model("Employee", employeeSchema);

export default Employee;