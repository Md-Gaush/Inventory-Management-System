import jwt from 'jsonwebtoken'

export const isAuthenticate = async(req,res,next)=>{
 try {
    const token = req.cookies.token
    console.log("token",token)
    if(!token){
      return res.status(409).json({
        message:"User Not Authenticate",
        success:false
      })
    }
    const decode = await jwt.verify(token,process.env.SECRET_KEY)
     if(!decode){
        return res.status(409).json({
            message:"Token Not Valid...",
            success:false
        })
     }
    //  req.id = decode.userId
    req.user = {
      userId: decode.userId,
      role: decode.role,   // 🔥 MUST ADD
      permissions: decode.permissions || {},
      createdBy: decode.createdBy || null
    };
     next()
 } catch (error) {
  console.log("error",error)
    return res.status(500).json({
        message:" Authenticate Error",
        success:false
    })
 }

}