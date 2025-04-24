import { B2B } from "../../../models/B2B.js";
import { Product } from "../../../models/Product.js";

// inser product
export const insetProduct = async (req, res) => {
    try {
        const { pname, quantity } = req.body;
        const userId = req.params.id

        if (!pname) return res.status(200).json({ success: false,message: "Product name is required" })

        // find product 
        const product = await Product.findOne({ pname })
        if (!product) return res.status(200).json({success: false, message: "Product not found" })

        if (product.stock == 0) return res.status(200).json({ success: false,message: "Product out of quantity" })

        let stock = quantity == undefined ? product.stock - 1 : product.stock - quantity

        // update product stock
        await Product.findByIdAndUpdate(product._id, { stock: stock }, { new: true, runValidators: true })

        let price = quantity === undefined ? product.selling_price : product.selling_price * quantity
        const newB2B = new B2B({
            userId,
            prodcuct_id: product._id,
            quantity,
            price
        })
        await newB2B.save()
        res.status(201).json({success: true,message:newB2B})

    } catch (error) {
        console.error("Error in insert product");
        res.status(500).json({ error: "Server Error" })
    }
}