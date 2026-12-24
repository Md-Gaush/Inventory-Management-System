import Variant from "../model/variant.model.js";

// create variant
export const createVariant = async (req, res) => {
  try {
    const { size, status } = req.body;
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
    if (!size) {
      return res.status(400).json({
        message: "Please select size",
        success: false,
      });
    }

    // 🔥 case-insensitive duplicate check
    const existing = await Variant.findOne({
      size: { $regex: new RegExp(`^${size}$`, "i") },
    });

    if (existing) {
      return res.status(409).json({
        message: "Variant already exists",
        success: false,
      });
    }

    await Variant.create({
      size: size.trim(),
      status: status ?? true,
      createdBy: userId,
    });

    return res.status(201).json({
      message: "Variant created successfully",
      success: true,
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// update Variant
export const updateVariant = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
    const { size, status } = req.body;

    const variant = await Variant.findOne({
      _id:id,
      createdBy:userId
    });
    if (!variant) {
      return res.status(404).json({
        message: "Variant not found",
        success: false,
      });
    }

    // 🔒 Duplicate check only by size (excluding current id)
    if (size) {
      const duplicate = await Variant.findOne({
        size,
        _id: { $ne: id },
        createdBy: userId,
      });

      if (duplicate) {
        return res.status(409).json({
          message: "Variant already exists with this size",
          success: false,
        });
      }
    }

    const updatedVariant = await Variant.findByIdAndUpdate(
      { _id: id, createdBy: userId },
      {
        ...(size && { size }),
        ...(status !== undefined && { status }),
      },
      { new: true }
    );

    return res.status(200).json({
      message: "Variant updated successfully",
      success: true,
      data: updatedVariant,
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// delete variant
export const deleteVariant = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
    const variant = await Variant.findOne({
      _id:id,
      createdBy:userId
    });

    if (!variant) {
      return res.status(404).json({
        message: "Variant not found",
        success: false,
      });
    }

    await Variant.findByIdAndDelete({
      _id:id,
      createdBy:userId
    });

    return res.status(200).json({
      message: "Variant deleted successfully",
      success: true,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal server error",
      success: false,
    });
  }
};

// get All Variant
export const allVariant = async (req, res) => {
  try {
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
    const variants = await Variant.find({ createdBy: userId }).sort({ createdAt: -1 });

    return res.status(200).json({
      data: variants,
      total: variants.length,
      success: true,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal server error",
      success: false,
    });
  }
};

// get Single Variant
export const getSingleVariant = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
   

    const variant = await Variant.findOne({
      _id:id,
      createdBy:userId
    });

    if (!variant) {
      return res.status(404).json({
        message: "Variant not found",
        success: false,
      });
    }

    return res.status(200).json({
      data: variant,
      success: true,
    });
  } catch (error) {
    console.error(error);

    // invalid ObjectId error handle
    if (error.name === "CastError") {
      return res.status(400).json({
        message: "Invalid Variant ID",
        success: false,
      });
    }

    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};
