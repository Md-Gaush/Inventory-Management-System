import mongoose from "mongoose";

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    unique: true,
  },
  parentCategory: {
    type: String,
    enum: ["Readymade","Kurti","Suit Piece","Old Item","Nighty"],
  },
  categoryImage: {
    url: String,
    public_id: String,
  },
  description: {
    type: String,
    trim: true,
  },
  status: {
    type: Boolean,
    default: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Admin",
  },
}, { timestamps: true });

const Category = mongoose.model("Category", categorySchema);

export default Category;