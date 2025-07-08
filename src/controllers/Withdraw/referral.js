import User from "../../models/User.js";

const referralBonus = async(req,res)=>{
    try{
        const { userID, referralCode }= req.body;

        const referrer = await User.findOne({ referralCode});
        if(!referrer){
            res.status(400).json({message:"Invalid referralCode"});
        }
        
        const referredUser =await User.findById(userID);
        if(!referredUser){
            return res.status(404).json({message:"referredUser not found"});
        }
        if(referredUser.referredBy){
            return res.status(400).json({message:"Referral already applied"})
        }
        referredUser.referredBy =referralCode;
        referredUser.isProMember =true;
        await referredUser.save();

        referrer.balance +=50;
        referrer.referralCount +=1;
        await referrer.save();

        res.status(200).json({message:"Referral Bonus applied sucessfully"});

    }catch(error){
        console.log(error);
        res.status(500).json({message:"Internal Server Error"});
    }
}
export default referralBonus;