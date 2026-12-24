import Category from "../model/category.model.js";
import cloudinary from "../utilities/Cloudinary.js";
import getDataUri from "../utilities/getDataUri.js";

// create category
export const createCategory = async (req, res) => {
  try {
    const adminId = req.user.role === "ADMIN"
    ? req.user.userId
    : req.user.createdBy;
    const { name, status, parentCategory, description } = req.body;
    
    if (!name || status === undefined){
      return res.status(409).json({
        message: "Somthing is Missing",
        success: false,
      });
    }
    const exitsting = await Category.findOne({ name });
    if (exitsting) {
      return res.status(400).json({
        success: false,
        message: "Already register with this name",
      });
    }

    let categoryImage = req.files?.categoryImage?.[0];

    if (categoryImage) {
      const imageUri = getDataUri(categoryImage);

      const imageUpload = await cloudinary.uploader.upload(imageUri.content, {
        folder: "inventory",
      });

      categoryImage = {
        url: imageUpload.secure_url,
        public_id: imageUpload.public_id,
      };
    }
    
    

    const category = await Category.create({
      name,
      status,
      parentCategory,
      description,
      categoryImage,
      createdBy:adminId
    });
    return res.status(200).json({
      success: true,
      message: "Category Created Successfully",
      data: category,
    });
  } catch (error) {
    console.error("CREATE CATEGORY ERROR 👉", error);
    return res.status(500).json({
      success: false,
    });
  }
};

// get single category
export const getSingleCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const adminId = req.user.role === "ADMIN"
    ? req.user.userId
    : req.user.createdBy;
    const category = await Category.findOne({
      _id: id,
      createdBy: adminId, 
    });
    return res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
    });
  }
};

// get all category
export const getAllCategory = async (req, res) => {
  try {
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;

    const category = await Category.find({ createdBy: userId }).sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      data: category,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal server Error",
    });
  }
};

// delete Category
export const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
    let category = await Category.findById({
      _id : id,
      createdBy:userId
    });
    if (!category) {
      return res.status(400).json({
        message: "category not founded",
        success: false,
      });
    }
    if (category.categoryImage.public_id) {
      cloudinary.uploader.destroy(category.categoryImage.public_id);
    }
    await Category.findByIdAndDelete({
      _id : id,
      createdBy:userId
    });

    return res.status(200).json({
      success: true,
      message: "Category deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
    });
  }
};

// update category
export const updatedCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
    const { name, status,description,parentCategory } = req.body;

    const category = await Category.findById({
      _id : id,
      createdBy:userId
    });
    // Check existence
    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      });
    }

    if (name !== undefined) category.name = name;
    if (status !== undefined) category.status = status;
    if(description !== undefined) category.description = description
    if(parentCategory !== undefined) category.parentCategory = parentCategory
    
    const categoryImage = req.files?.categoryImage?.[0]
    if(categoryImage){
        if(category.categoryImage.public_id){
           await cloudinary.uploader.destroy(category.categoryImage.public_id)
        }
        const imageUri = getDataUri(categoryImage)
        const upload = await cloudinary.uploader.upload(imageUri.content,
            { folder: "inventory" })
         category.categoryImage = {
            url:upload.secure_url,
            public_id:upload.public_id
         }   
    }

    await category.save();

    return res.status(200).json({
      message: "Category Updated Successfully...",
      success: true,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
    });
  }
};
