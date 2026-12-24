import Invoice from "../model/invoice.model.js";
import cloudinary from "../utilities/Cloudinary.js";
import getDataUri from "../utilities/getDataUri.js";

// create Invoive
export const createInvoice = async (req, res) => {
  try {
    // ✅ FIX FIRST (FormData case)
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
      bankName,
      name,
      branchName,
      accountNumber,
      ifscCode,
      accountType,
      cgstPercentage,
      cgstPrice,
      sgstPercentage,
      sgstPrice,
      amountWord,
      term,
    } = req.body;

    if (!invoiceNumber) {
      return res.status(400).json({
        message: "Invoice number is required",
        success: false,
      });
    }

    if (!req.body.items || req.body.items.length === 0) {
      return res.status(400).json({
        message: "At least one item is required",
        success: false,
      });
    }

    // logo upload
    let companyLogo = req.files?.companyLogo?.[0];
    if (companyLogo) {
      const imageUri = getDataUri(companyLogo);
      const logoUpload = await cloudinary.uploader.upload(imageUri.content, {
        folder: "inventory",
      });

      companyLogo = {
        url: logoUpload.secure_url,
        public_id: logoUpload.public_id,
      };
    }

    let signature;
    if (req.files?.signature?.[0]) {
      const signUri = getDataUri(req.files.signature[0]);
      const signUpload = await cloudinary.uploader.upload(signUri.content, {
        folder: "inventory",
      });

      signature = {
        url: signUpload.secure_url,
        public_id: signUpload.public_id,
      };
    }

    const invoice = await Invoice.create({
      invoiceNumber,
      companyLogo,
      signature,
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
      bankName,
      name,
      branchName,
      accountNumber,
      ifscCode,
      accountType,
      items: req.body.items, // ✅ PARSED ARRAY
      cgstPercentage,
      cgstPrice,
      sgstPercentage,
      sgstPrice,
      amountWord,
      term,
      createdBy:userId
    });

    return res.status(201).json({
      message: "Invoice created successfully",
      success: true,
      data: invoice,
    });
  } catch (error) {
    console.error("Create Invoice Error:", error);
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// update Invoice
export const updateInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
    if (typeof req.body.items === "string") {
      req.body.items = JSON.parse(req.body.items);
    }

    const existingInvoice = await Invoice.findOne({
      _id:id,
      createdBy:userId
    });
    if (!existingInvoice) {
      return res.status(404).json({
        message: "Invoice not found",
        success: false,
      });
    }

    // 🔁 Prevent duplicate invoice number
    if (
      req.body.invoiceNumber &&
      req.body.invoiceNumber !== existingInvoice.invoiceNumber
    ) {
      const duplicate = await Invoice.findOne({
        invoiceNumber: req.body.invoiceNumber,
        _id: { $ne: id },
        createdBy:userId
      });

      if (duplicate) {
        return res.status(409).json({
          message: "Invoice number already exists",
          success: false,
        });
      }
    }

    /* ================= COMPANY LOGO ================= */
    let companyLogo = existingInvoice.companyLogo;
    const newLogo = req.files?.companyLogo?.[0];

    if (newLogo) {
      if (existingInvoice.companyLogo?.public_id) {
        await cloudinary.uploader.destroy(
          existingInvoice.companyLogo.public_id
        );
      }

      const logoUri = getDataUri(newLogo);
      const logoUpload = await cloudinary.uploader.upload(logoUri.content, {
        folder: "inventory",
      });

      companyLogo = {
        url: logoUpload.secure_url,
        public_id: logoUpload.public_id,
      };
    }

    /* ================= SIGNATURE ================= */
    let signature = existingInvoice.signature;
    const newSignature = req.files?.signature?.[0];

    if (newSignature) {
      if (existingInvoice.signature?.public_id) {
        await cloudinary.uploader.destroy(existingInvoice.signature.public_id);
      }

      const signUri = getDataUri(newSignature);
      const signUpload = await cloudinary.uploader.upload(signUri.content, {
        folder: "inventory",
      });

      signature = {
        url: signUpload.secure_url,
        public_id: signUpload.public_id,
      };
    }

    /* ================= UPDATE ================= */
    const updatedInvoice = await Invoice.findByIdAndUpdate(
      id,
      {
        ...req.body,
        companyLogo,
        signature, // ✅ important
      },
      { new: true, runValidators: true }
    );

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
export const getSingleInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
    const invoice = await Invoice.findOne({
      _id:id,
      createdBy:userId
    });
    if (!invoice) {
      return res.status(404).json({
        message: "Invoice not found",
        success: false,
      });
    }
    return res.status(200).json({
      message: "Invoice fetched successfully",
      success: true,
      data: invoice,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// get All Invoice
export const getAllInvoice = async (req, res) => {
  try {
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
    const invoice = await Invoice.find({createdBy:userId}).sort({ createdAt: -1 });
    return res.status(200).json({
      message: "Invoices fetched successfully",
      success: true,
      data: invoice,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal Server Error",
      success: false,
    });
  }
};

// deleted Invoice
export const deleteInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
    const invoice = await Invoice.findOne({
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
      await cloudinary.uploader.destroy(invoice.companyLogo.public_id);
    }

    /* ============ DELETE SIGNATURE ============ */
    if (invoice.signature?.public_id) {
      await cloudinary.uploader.destroy(invoice.signature.public_id);
    }

    /* ============ DELETE INVOICE ============ */
    await Invoice.findByIdAndDelete({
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
export const copyInvoice = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
    const invoice = await Invoice.findOne({_id:id,
      createdBy:userId});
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

    const newInvoice = await Invoice.create(invoiceObj);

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

// upload pdf
export const uploadInvoicePdf1 = async (req, res) => {
  try {
    const file = req.file;
    const fileUri = getDataUri(file);
    const upload = await cloudinary.uploader.upload(
      fileUri.content,
      {
        folder: "invoice-pdf",
        resource_type: "raw",
        public_id: `invoice-${Date.now()}.pdf`,
      }
    );
    
    res.status(200).json({
      success: true,
      pdfUrl: upload.secure_url,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "PDF upload failed",
    });
  }
};
