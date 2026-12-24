import multer from "multer";

const storage = multer.memoryStorage();

const uploadProductImage = multer({ storage }).fields([
  { name: "productImage", maxCount: 1 },

]);
const uploadCategoryImage = multer({ storage }).fields([
  { name: "categoryImage", maxCount: 1 },

]);
const uploadInvoiceImage = multer({ storage }).fields([
  { name: "companyLogo", maxCount: 1 },
  { name: "signature", maxCount: 1 },
]);

// const uploadInvoicePdf = multer({ storage }).single("invoicePdf");
 const uploadInvoicePdf = multer({
  storage,
  limits: {
    fileSize: 25 * 1024 * 1024, // 25MB
  },
}).single("invoicePdf");

export { uploadInvoicePdf };

export {uploadInvoiceImage};
export {uploadCategoryImage};
export {uploadProductImage};


