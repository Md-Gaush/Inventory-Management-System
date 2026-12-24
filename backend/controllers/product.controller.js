import Product from "../model/product.model.js"
import cloudinary from "../utilities/Cloudinary.js";
import getDataUri from "../utilities/getDataUri.js";

// create product
export const createProduct = async(req,res)=>{
    try {
        const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
        const {productname,sku,price,sale,stock,category,description,brand,size,color} 
           = req.body
        
        if(!productname || price === undefined || sale === undefined || stock === undefined || !category  ){
         return res.status(400).json({
            message:"Something Is Missing",
            success:false
         })
        };
        const existingProduct = await Product.findOne({
            $or: [{ productname }, { sku }],
          });
        if(existingProduct){
            return res.status(409).json({
                message:`Product Already Exist with this name ${productname}  `,
                success:false
             })
        }
        const productImage = req.files?.productImage?.[0]
        let image = {};
        if(productImage){
            const imageUri = getDataUri(productImage)
            const imageUpload = await cloudinary.uploader.upload(imageUri.content,
                {folder:"inventory"})
             image = {
               url : imageUpload.secure_url,
               public_id:imageUpload.public_id
             }   
        }


        const product = await Product.create({
            productname,
            sku,
            price,
            sale,
            stock,
            category,
            description,
            productImage:image,
            brand,
            size,
            color,
            createdBy:userId
        });

        return res.status(200).json({
            message:"Product Craeted Successfully",
            success:true,
            data:product 
        })
    } catch (error) {
        console.log(error.message)
       return res.status(500).json({
            message:"Internal Server Error",
            success:false
        })
    }
}

// delete product
export const deleteProduct = async(req,res)=>{
    try {
        const {id} = req.params;
        const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
        const product = await Product.findOne({
            _id:id,
            createdBy:userId
        })
        if(!product){
            return res.status(400).json({
                message:"Product not found",
                success:false
            })
        }
        if(product.productImage.public_id){
            await cloudinary.uploader.destroy(product.productImage.public_id)
        }
        await Product.findByIdAndDelete({
            _id:id,
            createdBy:userId
        })
        return res.status(200).json({
            success: true,
            message: "Product deleted successfully",
          });
    } catch (error) {
        return res.status(500).json({
            message:"Internal server error",
            success:false
        })
    }
}

// update product 
export const updateProduct = async(req,res)=>{
    try {
        const {id} = req.params;
        const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
        const product = await Product.findOne({
            _id:id,
            createdBy:userId
        })
        if(!product){
            return res.status(400).json({
                message:"Product not founded",
                success:false
            })
        }
      
        const {productname,sku,price,sale,stock,category,description,brand,size,color} = req.body

        if(productname !== undefined) product.productname = productname;
        if(sku !== undefined) product.sku = sku;
        if(price !== undefined) product.price = price;
        if(sale !== undefined) product.sale = sale;
        if(stock !== undefined) product.stock = stock;
        if(category !== undefined) product.category = category;
        if(description !== undefined) product.description = description
        if(brand !== undefined) product.brand = brand
        if(size !== undefined) product.size = size
        if(color !== undefined) product.color = color

        const productImage = req.files?.productImage?.[0];
        if(productImage){
            if (product.productImage?.public_id) {
                await cloudinary.uploader.destroy(product.productImage.public_id);
              }
            const imageUri = getDataUri(productImage) 
            const upload = await cloudinary.uploader.upload(imageUri.content,
                { folder: "inventory" }
           )
           product.productImage = {
            url : upload.secure_url,
            public_id : upload.public_id
           }
        }
        await product.save()
        return res.status(200).json({
            message: "Product updated successfully",
            success: true,
            product,
          });
        
    } catch (error) {
        console.log(error)
        return res.status(500).json({
            message:"Internal server error",
            success:false
        })
    }
}

// get single product
export const getSingleProduct = async(req,res)=>{
    try {
        const {id} = req.params;
        const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
        const product = await Product.findOne({
            _id:id,
            createdBy:userId
        }).populate("category")
        return res.status(200).json({
            success:true,
            data:product
        })
    } catch (error) {
        return res.status(500).json({
            message:"Internal server error",
            success:false
        })
    }
}

// get All Products
export const getAllProducts = async(req,res)=>{
    try {
        const userId = req.user.role === "ADMIN" ? req.user.userId : req.user.createdBy;
        const product = await Product.find({ createdBy: userId }).sort({ createdAt: -1 }).populate("category");
        return res.status(200).json({
            success:true,
            data:product
        })
    } catch (error) {
        return res.status(500).json({
            message:"Internal server error",
            success:false
        })
    }
}


