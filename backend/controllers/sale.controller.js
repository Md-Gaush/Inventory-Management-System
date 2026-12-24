import Product from "../model/product.model.js";
import Sale from "../model/sale.model.js";
import mongoose from "mongoose";

// create Sale
export const createSale = async (req, res) => {

  try {
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
    const {
      categoryId,
      choosePrice,
      productId,
      buyPrice,
      salePrice,
      method,
      quantity,
    } = req.body;

    if (
      !categoryId ||
      !productId ||
      !method ||
      quantity == null ||
      buyPrice == null ||
      salePrice == null ||
      choosePrice == null
    ) {
      return res.status(400).json({
        message: "All fields are required",
        success: false,
      });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        message: "Product Not Found",
        success: false,
      });
    }
    if (product.stock < quantity) {
      return res.status(400).json({
        message: "Insufficient stock",
        success: false,
      });
    }

    const sale = await Sale.create({
      categoryId,
      choosePrice,
      productId,
      buyPrice,
      salePrice,
      method,
      quantity,
      createdBy:userId
    });

    await Product.findByIdAndUpdate(productId, {
      $inc: { stock: -quantity },
    });

    return res.status(201).json({
      message: "Sale created successfully",
      success: true,
      sale,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// get All Sale
export const getAllSale = async (req, res) => {
  try {
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
    const sales = await Sale.find({createdBy:userId}).sort({ createdAt: -1 })
      .populate("productId")
      .populate("categoryId") ;

    return res.status(200).json({
      success: true,
      data: sales,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// get today sale Quantity
export const getTodaySale = async (req, res) => {
  try {
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
   console.log("id dekhna hai",userId)
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const result = await Sale.aggregate([
      {
        $match: {
          createdBy: new mongoose.Types.ObjectId(userId),
          createdAt: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: null,
          totalQuantity: { $sum: "$quantity" },
        },
      },
    ]);

    return res.json({
      success: true,
      totalQuantity: result[0]?.totalQuantity || 0,
    });
  } catch (error) {
    console.error("Today Sale Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// weakly report
export const getWeeklySaleReport = async (req, res) => {
  try {
    const now = new Date();
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
    // 🔹 Monday as start of week
    const day = now.getDay(); // Sun=0, Mon=1
    const diffToMonday = day === 0 ? -6 : 1 - day;

    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() + diffToMonday);
    startOfWeek.setHours(0, 0, 0, 0);

    // 🔹 Sunday end
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    const report = await Sale.aggregate([
      {
        $match: {
          createdBy:userId,
          createdAt: {
            $gte: startOfWeek,
            $lte: endOfWeek,
          },
        },
      },
      {
        $group: {
          _id: { $dayOfWeek: "$createdAt" },
          totalQuantity: { $sum: "$quantity" },
          totalSaleAmount: { $sum: "$totalAmount" },
          totalProfit: { $sum: "$profitAmount" },
          totalTransactions: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const daysMap = {
      1: "Sunday",
      2: "Monday",
      3: "Tuesday",
      4: "Wednesday",
      5: "Thursday",
      6: "Friday",
      7: "Saturday",
    };

    let weeklySummary = {
      totalQuantity: 0,
      totalSaleAmount: 0,
      totalProfit: 0,
      totalTransactions: 0,
      days: [],
    };

    report.forEach((item) => {
      weeklySummary.totalQuantity += item.totalQuantity;
      weeklySummary.totalSaleAmount += item.totalSaleAmount;
      weeklySummary.totalProfit += item.totalProfit;
      weeklySummary.totalTransactions += item.totalTransactions; // ✅ FIX

      weeklySummary.days.push({
        day: daysMap[item._id],
        quantity: item.totalQuantity,
        saleAmount: item.totalSaleAmount,
        profit: item.totalProfit,
      });
    });

    return res.status(200).json({
      success: true,
      week: {
        start: startOfWeek,
        end: endOfWeek,
      },
      data: weeklySummary,
    });
  } catch (error) {
    console.error("Weekly Sale Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// monthly Report
export const getMonthlySaleReport = async (req, res) => {
  try {
    const now = new Date();
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
    // 🔹 Start of month
    const startOfMonth = new Date(
      now.getFullYear(),
      now.getMonth(),
      1,
      0,
      0,
      0,
      0
    );

    // 🔹 End of month
    const endOfMonth = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
      23,
      59,
      59,
      999
    );

    const report = await Sale.aggregate([
      {
        $match: {
          createdBy:userId,
          createdAt: {
            $gte: startOfMonth,
            $lte: endOfMonth,
          },
        },
      },
      {
        $group: {
          _id: null,
          totalQuantity: { $sum: "$quantity" },
          totalSaleAmount: { $sum: "$totalAmount" },
          totalProfit: { $sum: "$profitAmount" },
          totalTransactions: { $sum: 1 },
        },
      },
    ]);

    const summary = report[0] || {
      totalQuantity: 0,
      totalSaleAmount: 0,
      totalProfit: 0,
      totalTransactions: 0,
    };

    return res.status(200).json({
      success: true,
      month: {
        name: now.toLocaleString("en-IN", { month: "long" }),
        year: now.getFullYear(),
        start: startOfMonth,
        end: endOfMonth,
      },
      data: summary,
    });
  } catch (error) {
    console.error("Monthly Sale Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// Filter Data with year and month
export const getSalesByYearMonth = async (req, res) => {
  try {
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
    const { year, month } = req.query;
   
    if (!year || !month) {
      return res.status(400).json({
        success: false,
        message: "Year and month are required",
      });
    }

    // 🔹 Convert to Number
    const y = Number(year);
    const m = Number(month) - 1; // JS month (0-based)

    // 🔹 Start date (1st day of month)
    const startDate = new Date(y, m, 1, 0, 0, 0);

    // 🔹 End date (last day of month)
    const endDate = new Date(y, m + 1, 0, 23, 59, 59);

    const sales = await Sale.find({
      createdBy:userId,
      createdAt: {
        $gte: startDate,
        $lte: endDate,
      },
    })
      .populate("productId")
      .populate("categoryId")
      .sort({ createdAt: -1 });


    res.status(200).json({
      success: true,
    
      sales,
    });
  } catch (error) {
    console.error("Sales filter error:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// get Single Sale
export const getSingleSale = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
    console.log("id",id)
    const sale = await Sale.findOne({
      _id:id,
      createdBy:userId
    })
      .populate("productId")
      .populate("categoryId");
    if (!sale) {
      return res.status(404).json({
        message: "Sale Not Founded",
        success: false,
      });
    }
    return res.status(200).json({
      success: true,
      data: sale,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

//update Sale
export const updateSale = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;

    const {
      categoryId,
      choosePrice,
      productId,
      buyPrice,
      salePrice,
      method,
      quantity,
    } = req.body;

    // 🔒 Sale ownership check
    const oldSale = await Sale.findOne({ _id: id, createdBy: userId });
    if (!oldSale) {
      return res.status(404).json({
        message: "Sale not found",
        success: false,
      });
    }

    const oldProduct = await Product.findById(oldSale.productId);
    if (!oldProduct) {
      return res.status(404).json({
        message: "Old product not found",
        success: false,
      });
    }

    const newProduct = await Product.findById(productId);
    if (!newProduct) {
      return res.status(404).json({
        message: "Product not found",
        success: false,
      });
    }

    // 🧮 STOCK MANAGEMENT
    if (oldSale.productId.equals(productId)) {
      // SAME PRODUCT
      const diff = Number(quantity) - Number(oldSale.quantity);

      if (diff > 0 && newProduct.stock < diff) {
        return res.status(400).json({
          message: "Insufficient stock",
          success: false,
        });
      }

      newProduct.stock -= diff;
      await newProduct.save();
    } else {
      // PRODUCT CHANGED

      // restore old product stock
      oldProduct.stock += oldSale.quantity;
      await oldProduct.save();

      // reduce new product stock
      if (newProduct.stock < quantity) {
        return res.status(400).json({
          message: "Insufficient stock for new product",
          success: false,
        });
      }

      newProduct.stock -= quantity;
      await newProduct.save();
    }

    // 🔄 Update sale fields (safe partial update)
    if (categoryId) oldSale.categoryId = categoryId;
    if (choosePrice !== undefined) oldSale.choosePrice = choosePrice;
    if (productId) oldSale.productId = productId;
    if (buyPrice !== undefined) oldSale.buyPrice = buyPrice;
    if (salePrice !== undefined) oldSale.salePrice = salePrice;
    if (method) oldSale.method = method;
    if (quantity !== undefined) oldSale.quantity = quantity;

    await oldSale.save();

    return res.status(200).json({
      message: "Sale updated successfully",
      success: true,
      sale: oldSale,
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// delete Sale
export const deleteSale = async (req, res) => {
  try {
    const { id } = req.params; 
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
    const sale = await Sale.findOne({
      _id:id,
      createdBy:userId
    });
    
    if (!sale) {
      return res.status(404).json({
        message: "Sale not found",
        success: false,
      });
    }

    const product = await Product.findOne({_id:sale.productId,createdBy:userId});
    if (!product) {
      return res.status(404).json({
        message: "Product not found",
        success: false,
      });
    }

 
    product.stock = Number(product.stock) + Number(sale.quantity);
    await product.save();

    await Sale.findByIdAndDelete({
      _id:id,
      createdBy:userId
    });

    return res.status(200).json({
      message: "Sale deleted successfully",
      success: true,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};