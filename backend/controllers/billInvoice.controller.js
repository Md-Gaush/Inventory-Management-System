import BillInvoiceModel from "../model/BillInvoice.model.js";
import Product from "../model/product.model.js";
import Sale from "../model/sale.model.js";
import cloudinary from "../utilities/Cloudinary.js";
import getDataUri from "../utilities/getDataUri.js";

// create Invoive
export const createBillInvoice = async (req, res) => {
  try {
    /* ================= PARSE ITEMS ================= */
    if (typeof req.body.items === "string") {
      req.body.items = JSON.parse(req.body.items);
    }
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
    const {
      invoiceNumber,
      invoiceTitle,
      companyName,
      companyAddress,
      gstIn,
      companyPhone,
      webName,
      email,
      date,
      billed,
      customerAddress,
      customerPhone,
      gst,
      placeSupply,
      cgstPercentage,
      cgstPrice,
      sgstPercentage,
      sgstPrice,
      amountWord,
      term,
      payment,
    } = req.body;

    /* ================= VALIDATION ================= */
    if (!invoiceNumber) {
      return res.status(400).json({
        message: "Invoice number is required",
        success: false,
      });
    }

    if (!req.body.items?.length) {
      return res.status(400).json({
        message: "At least one item is required",
        success: false,
      });
    }

    /* ================= LOGO UPLOAD ================= */
    let companyLogo = null;
    if (req.files?.companyLogo?.[0]) {
      const logoUri = getDataUri(req.files.companyLogo[0]);
      const upload = await cloudinary.uploader.upload(logoUri.content, {
        folder: "inventory",
      });

      companyLogo = {
        url: upload.secure_url,
        public_id: upload.public_id,
      };
    }

    /* ================= SIGNATURE UPLOAD ================= */
    let signature = null;
    if (req.files?.signature?.[0]) {
      const signUri = getDataUri(req.files.signature[0]);
      const upload = await cloudinary.uploader.upload(signUri.content, {
        folder: "inventory",
      });

      signature = {
        url: upload.secure_url,
        public_id: upload.public_id,
      };
    }

    /* ================= CREATE INVOICE ================= */
    const invoice = await BillInvoiceModel.create({
      invoiceNumber,
      invoiceTitle,
      companyLogo,
      signature,
      companyName,
      companyAddress,
      gstIn,
      companyPhone,
      webName,
      email,
      date,
      billed,
      customerAddress,
      customerPhone,
      gst,
      placeSupply,
      items: req.body.items,
      cgstPercentage: Number(cgstPercentage) || 0,
      cgstPrice: Number(cgstPrice) || 0,
      sgstPercentage: Number(sgstPercentage) || 0,
      sgstPrice: Number(sgstPrice) || 0,
      amountWord,
      term,
      payment,
      createdBy:userId
    });

    /* ================= PROCESS ITEMS (SALE + STOCK) ================= */
    for (const item of req.body.items) {
      const product = await Product.findById(item.productId);

      if (!product) {
        console.log("Product not found:", item.productId);
        continue;
      }

      if (product.stock < item.quantity) {
        console.log("Insufficient stock:", product.productname);
        continue;
      }

      /* -------- CREATE SALE -------- */
      await Sale.create({
        categoryId: item.categoryId || product.category,
        choosePrice: item.unitPrice,
        productId: product._id,
        buyPrice: product.price,
        salePrice: item.unitPrice,
        method: payment || "invoice",
        quantity: item.quantity,
        createdBy: req.user.userId,   
      });

      /* -------- REDUCE STOCK -------- */
      product.stock = Number(product.stock) - Number(item.quantity);
      await product.save();
    }

    /* ================= RESPONSE ================= */
    return res.status(201).json({
      success: true,
      message: "Bill Invoice created successfully",
      data: invoice,
    });

  } catch (error) {
    console.error("Create Bill Invoice Error:", error);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

// get All Invoice
export const getAllBILLInvoice = async (req, res) => {
  try {
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
    const billinvoice = await BillInvoiceModel.find({createdBy:userId}).sort({ createdAt: -1 });
    return res.status(200).json({
      message: "Invoices fetched successfully",
      success: true,
      data: billinvoice,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// update Invoice
export const updateBillInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;

    if (typeof req.body.items === "string") {
      req.body.items = JSON.parse(req.body.items);
    }

    const existingInvoice = await BillInvoiceModel.findOne({
      _id: id,
      createdBy: userId,
    });

    if (!existingInvoice) {
      return res.status(404).json({
        message: "Invoice not found",
        success: false,
      });
    }

    // duplicate invoice number check
    if (
      req.body.invoiceNumber &&
      req.body.invoiceNumber !== existingInvoice.invoiceNumber
    ) {
      const duplicate = await BillInvoiceModel.findOne({
        invoiceNumber: req.body.invoiceNumber,
        _id: { $ne: id },
        createdBy: userId,
      });

      if (duplicate) {
        return res.status(409).json({
          message: "Invoice number already exists",
          success: false,
        });
      }
    }

    // rollback old stock + sales
    const oldItems = existingInvoice.items || [];

    for (const item of oldItems) {
      const product = await Product.findOne({
        _id: item.productId,
        createdBy: userId,
      });

      if (!product) continue;

      product.stock += Number(item.quantity);
      await product.save();

      // ✅ FIXED DELETE (VERY IMPORTANT)
      await Sale.deleteMany({
        productId: item.productId,
        createdBy: userId,
        salePrice: item.unitPrice,
        method: "invoice",
      });
    }

    // upload logo
    let companyLogo = existingInvoice.companyLogo;
    const newLogo = req.files?.companyLogo?.[0];

    if (newLogo) {
      if (existingInvoice.companyLogo?.public_id) {
        await cloudinary.uploader.destroy(
          existingInvoice.companyLogo.public_id
        );
      }

      const logoUri = getDataUri(newLogo);
      const upload = await cloudinary.uploader.upload(logoUri.content, {
        folder: "inventory",
      });

      companyLogo = {
        url: upload.secure_url,
        public_id: upload.public_id,
      };
    }

    // upload signature
    let signature = existingInvoice.signature;
    const newSignature = req.files?.signature?.[0];

    if (newSignature) {
      if (existingInvoice.signature?.public_id) {
        await cloudinary.uploader.destroy(
          existingInvoice.signature.public_id
        );
      }

      const signUri = getDataUri(newSignature);
      const upload = await cloudinary.uploader.upload(signUri.content, {
        folder: "inventory",
      });

      signature = {
        url: upload.secure_url,
        public_id: upload.public_id,
      };
    }

    // update invoice (SAFE WAY)
    const updatedInvoice = await BillInvoiceModel.findByIdAndUpdate(
      id,
      {
        invoiceNumber: req.body.invoiceNumber,
        invoiceTitle: req.body.invoiceTitle,
        companyName: req.body.companyName,
        companyAddress: req.body.companyAddress,
        gstIn: req.body.gstIn,
        companyPhone: req.body.companyPhone,
        webName: req.body.webName,
        email: req.body.email,
        date: req.body.date,
        billed: req.body.billed,
        customerAddress: req.body.customerAddress,
        customerPhone: req.body.customerPhone,
        gst: req.body.gst,
        placeSupply: req.body.placeSupply,
        items: req.body.items,
        cgstPercentage: Number(req.body.cgstPercentage) || 0,
        cgstPrice: Number(req.body.cgstPrice) || 0,
        sgstPercentage: Number(req.body.sgstPercentage) || 0,
        sgstPrice: Number(req.body.sgstPrice) || 0,
        amountWord: req.body.amountWord,
        term: req.body.term,
        payment: req.body.payment,
        companyLogo,
        signature,
      },
      { new: true, runValidators: true }
    );

    // create new sales + reduce stock
    for (const item of req.body.items) {
      const product = await Product.findById(item.productId);

      if (!product) continue;

      if (product.stock < item.quantity) continue;

      await Sale.create({
        categoryId: item.categoryId || product.category,
        choosePrice: item.unitPrice,
        productId: product._id,
        buyPrice: product.price,
        salePrice: item.unitPrice,
        method: req.body.payment || "invoice",
        quantity: item.quantity,

        // ✅ CRITICAL FIX
        createdBy: userId,
      });

      product.stock -= Number(item.quantity);
      await product.save();
    }

    return res.status(200).json({
      message: "Invoice updated successfully",
      success: true,
      data: updatedInvoice,
    });
  } catch (error) {
    console.error("Update Invoice Error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// get Single Invoice
export const getSingleBillInvoice = async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
      const invoice = await BillInvoiceModel.findOne({
        _id:id,
        createdBy:userId
      });
      if (!invoice) {
        return res.status(404).json({
          message: "BillInvoice not found",
          success: false,
        });
      }
      return res.status(200).json({
        message: "BillInvoice fetched successfully",
        success: true,
        data: invoice,
      });
    } catch (error) {
      return res.status(500).json({
        message: "BillInternal Server Error",
        success: false,
      });
    }
  };

// deleted Invoice
export const deleteBillInvoice = async (req, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
      const invoice = await BillInvoiceModel.findOne({
        _id:id,
        createdBy:userId
      });
      if (!invoice) {
        return res.status(404).json({
          message: "Invoice not found",
          success: false,
        });
      }
  
      /* ============ DELETE COMPANY LOGO ============ */
      if (invoice.companyLogo?.public_id) {
        await cloudinary.uploader.destroy(
          invoice.companyLogo.public_id
        );
      }
  
      /* ============ DELETE SIGNATURE ============ */
      if (invoice.signature?.public_id) {
        await cloudinary.uploader.destroy(
          invoice.signature.public_id
        );
      }
  
      /* ============ DELETE INVOICE ============ */
      await BillInvoiceModel.findByIdAndDelete({
        _id:id,
        createdBy:userId
      });
  
      return res.status(200).json({
        message: "Invoice deleted successfully",
        success: true,
      });
    } catch (error) {
      console.error("Delete Invoice Error:", error);
      return res.status(500).json({
        message: "Internal Server Error",
        success: false,
      });
    }
  };

  // copy invoice
export const copyBillInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
    const invoice = await BillInvoiceModel.findOne({
      _id:id,
      createdBy:userId
    });
    if (!invoice) {
      return res.status(404).json({
        message: "Invoice not found",
        success: false,
      });
    }

    const invoiceObj = invoice.toObject();

    delete invoiceObj._id;

    invoiceObj.createdAt = new Date();
    invoiceObj.invoiceNumber = `${invoice.invoiceNumber}-COPY`; // optional

    const newInvoice = await BillInvoiceModel.create(invoiceObj);

    return res.status(201).json({
      message: "Invoice copied successfully",
      success: true,
      data: newInvoice,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Invoice copy failed",
      success: false,
    });
  }
};
