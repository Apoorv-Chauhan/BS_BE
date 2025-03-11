import Vendor from "../../models/Vendor.js"


// create vendor 
export const createVendor = async (req, res) => {
    try {
        const {
            name,
            phone,
            gstno,
            email,
            billNo,
            totalSpend,
            status,
        } = req.body

        // check if the user is already exists
        const existingCustomer = await Vendor.findOne({ phone });
        if (existingCustomer) return res.status(400).json({ message: "Customer with this mobile number already exists" })

        const newVendor = new Vendor({
            name,
            phone,
            gstno,
            email,
            billNo,
            totalSpend,
            status,
        })

        await newVendor.save()

        res.status(201).json({ message: "Vendor created successfully", newVendor })
    } catch (error) {
        console.error("Error in createVendor:", error)
        res.status(500).json({ message: "Server Error", error: error.message })
    }
}

// Get all Vendors
export const getAllVendors = async (req, res) => {
    try {
        const vendors = await Vendor.find();
        res.status(200).json(vendors)
    } catch (error) {
        console.error("Error in getAllVendors:", error)
        res.status(500).json({ message: "Server Error", error: error.message })
    }
}
// Update vendor
export const updateVendor = async (req, res) => {
    try {
        const { name,
            phone,
            gstno,
            email,
            billNo,
            totalSpend,
            status } = req.body
        
        if (!name || !phone || !gstno || !email || !billNo || !totalSpend || !status ) return res.status(400).json({ message: "Please fill fields"})
        const id = req.params.id

        const updateVendor = await Vendor.findByIdAndUpdate(id, req.body, { new: true, runValidators: true })
        if (!updateVendor) {
            return res.status(400).json({ message: "Vendor not found" })
        }
        return res.status(200).json({ message: "Vendor updated successfully", updateVendor })
    } catch (error) {
        console.error("Error in updateVendor: ", error)
        res.status(500).json({ message: "Server Error", error: error.message })
    }
}

// get vendor by id
export const getVendorById = async (req, res) =>{
    try {
        const vendor = await Vendor.findById(req.params.id)
        if(!vendor) return res.status(404).json({ message: "Vendor not found"})
        
        res.status(200).json(vendor)
    } catch (error) {
        console.error("Error in getVendorById", error)
        res.status(400).json({ message: "Server Error", error: error.message})
    }
}
// delete vendor
export const deleteVendor = async (req, res) =>{
    try {
        const delVendor = await Vendor.findByIdAndDelete(req.params.id)
        if(!delVendor) return res.status(400).json({message: "Vendor not found"})

        res.status(200).json({message: "Vendor deleted successfully"})
    } catch (error) {
        console.error("Error in deleteVendor", error)
        res.status(400).json({ message: "Server Error", error: error.message})
    }
}