import cloudinary from "../../../config/cloudinaryConfig.js";

const uploadBrandImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }

    const { buffer, originalname } = req.file;

    cloudinary.uploader
      .upload_stream(
        {
          resource_type: "image",
          public_id: `${Date.now()}-${originalname}`,
          folder: "brand_images",
        },
        async (error, result) => {
          if (error) {
            return res.status(500).json({
              error: "Error uploading image to Cloudinary",
              details: error.message,
            });
          }

          req.body.b_image = result.secure_url;
          next();
        }
      )
      .end(buffer);
  } catch (error) {
    console.error("Error uploading brand image:", error);
    res.status(500).json({
      error: "Server error",
      details: error.message || error,
    });
  }
};

export default uploadBrandImage;
