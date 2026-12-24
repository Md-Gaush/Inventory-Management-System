import mongoose from "mongoose";
import dotenv from "dotenv"
dotenv.config()

 const url = process.env.MONGO_URI 


 export const dbConn = async()=>{
    try {
        if(!url){
            console.error("❌ MONGO_URI is missing in environment variables");
           process.exit(1); // stop server
        }
        await mongoose.connect(url,{autoIndex: false,})
        
        console.log("Db Connected Successfully...")
    } catch (error) {
        console.log("db Error",error.message)
        process.exit(1); // stop server
    }
 }



