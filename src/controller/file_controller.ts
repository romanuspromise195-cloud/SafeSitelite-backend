import { Request, Response } from 'express';
import { CloudinaryService } from '../utils/cloudinary';
import { UploadApiResponse } from 'cloudinary';

// Helper function to upload to Cloudinary
const uploadToCloudinary = (
  fileBuffer: Buffer,
  originalName: string,
  folder: string = 'uploads'
): Promise<UploadApiResponse> => {
  const cloudinary = CloudinaryService.initCloudinary();
  return new Promise((resolve, reject) => {
    // Create upload stream
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'auto', // Automatically detect file type
        public_id: `${Date.now()}-${originalName}`, // Unique filename
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result as UploadApiResponse);
      }
    );

    // Write buffer to stream
    uploadStream.end(fileBuffer);
  });
};

// Single file upload
export async function uploadSingle(req: Request, res: Response): Promise<Response> {
  try {

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded',
      });
    }

    // Upload to Cloudinary
    const result = await uploadToCloudinary(
      req.file.buffer,
      req.file.originalname,
      'single-uploads'
    );

    return res.status(200).json({
      success: true,
      message: 'File uploaded successfully',
      data: {
        url: result.secure_url,
        publicId: result.public_id,
        format: result.format,
        size: result.bytes,
      },
    });
  } catch (error) {
    console.error('Upload error:', error);
    return res.status(500).json({
      success: false,
      message: 'File upload failed',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

// Multiple files upload
export async function uploadMultiple(req: Request, res: Response): Promise<Response> {
  try {
    const files = req.files as Express.Multer.File[];

    if (!files || files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No files uploaded',
      });
    }

    // Upload all files to Cloudinary
    const uploadPromises = files.map((file) =>
      uploadToCloudinary(file.buffer, file.originalname, 'multiple-uploads')
    );

    const results = await Promise.all(uploadPromises);

    return res.status(200).json({
      success: true,
      message: `${results.length} files uploaded successfully`,
      data: results.map((result) => ({
        url: result.secure_url,
        publicId: result.public_id,
        format: result.format,
        size: result.bytes,
      })),
    });
  } catch (error) {
    console.error('Upload error:', error);
    return res.status(500).json({
      success: false,
      message: 'Files upload failed',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

// Delete file from Cloudinary
export async function deleteFile(req: Request, res: Response): Promise<Response> {
  try {
    const { publicId, apiKey } = req.body;

    if (apiKey !== process.env.API_SECRET_KEY) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized',
      });
    }

    if (!publicId) {
      return res.status(400).json({
        success: false,
        message: 'Public ID is required',
      });
    }

    await CloudinaryService.initCloudinary().uploader.destroy(publicId);

    return res.status(200).json({
      success: true,
      message: 'File deleted successfully',
    });
  } catch (error) {
    console.error('Delete error:', error);
    return res.status(500).json({
      success: false,
      message: 'File deletion failed',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

