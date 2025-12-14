import AppController from "../controller/controller";
import express from 'express';
import { upload } from "../middleware/upload";
import { deleteFile, uploadMultiple, uploadSingle } from "../controller/file_controller";



export const createRoutes = (appController: AppController,) => {

  const routes = express.Router();// Send broadcast notification to all users using topic
  routes.post('/broadcast/send', appController.broadcastNotification);

  // Subscribe a user token to broadcast topic
  routes.post('/broadcast/subscribe', appController.subscribeToTopic);

  // Unsubscribe a user token from broadcast topic
  routes.post('/broadcast/unsubscribe', appController.unsubscribeFromTopic);

  // Send notification to specific tokens (optional - for targeted notifications)
  routes.post('/broadcast/send-to-tokens', appController.sendNotificationToTokens);

  // Single file upload - field name must be 'file' in form-data
  routes.post('/storage/upload', upload.single('file'), uploadSingle);

  // Multiple files upload - field name must be 'files' in form-data, max 10 files
  routes.post('/multiple', upload.array('files', 10), uploadMultiple);

  // Delete file
  routes.delete('/storage/delete', deleteFile);

  // Delete a file from Cloudinary
  // routes.delete('/file/delete/:publicId', fileController.deleteFile);

  return routes;
}