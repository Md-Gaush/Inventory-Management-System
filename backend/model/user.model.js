
import mongoose, {Schema} from 'mongoose'

const userSchema = new Schema({
    name:{
        type:String,
        trim:true,
        required: true, 
    },
    email: {
        type: String,
        required: true,          // email mandatory
        unique: true,           // duplicate email allowed nahi
        lowercase: true,        // auto lowercase
        trim: true,             // spaces remove
        match: [
          /^\S+@\S+\.\S+$/,
          "Please use a valid email address",
        ],
      },
      phone:{
        type: String,
        // required: true,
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
        invoice1: { type: Boolean, default: false }, 
      },
      password:{
        type:String,
        unique:true,
        trim:true,
        select: false ,
        required:true
      },
      
},{timestamps:true})

const User = mongoose.model("User",userSchema)

export default User;
