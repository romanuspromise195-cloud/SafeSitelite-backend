import multer, { FileFilterCallback } from 'multer';
import { Request } from 'express';
import path from 'path';

// Configure storage - we use memory storage since we're uploading to Cloudinary
// Files are stored in memory as Buffer objects, not saved to disk
const storage = multer.memoryStorage();

// File filter - validates file types before processing
const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
) => {
  // Allowed file extensions
  const allowedExtensions = /jpeg|jpg|png|gif|pdf|doc|docx/;
  const extname = allowedExtensions.test(
    path.extname(file.originalname).toLowerCase()
  );
  const mimetype = allowedExtensions.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true); // Accept file
  } else {
    cb(new Error('Invalid file type. Only images and documents allowed.' + file.mimetype));
  }
};

// Multer configuration
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});