import express from 'express';
import { Request, Response } from 'express';
import { BroadcastRequest, SubscriptionRequest } from '../../types';
import admin, { ServiceAccount } from 'firebase-admin';

class AppController {
  private app: express.Application;

  constructor() {
    this.app = express();

    // Initialize Firebase Admin SDK
    const serviceAccount: ServiceAccount = JSON.parse(
      process.env.FIREBASE_SERVICE_ACCOUNT_KEY || '{}'
    );

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount as admin.ServiceAccount)
    });

  }

  public getApp() {
    return this.app;
  }



  public async broadcastNotification(req: Request<{}, {}, BroadcastRequest>, res: Response): Promise<Response> {
    try {
      const { title, description, imageUrl, apiKey } = req.body;

      // Validate API key
      if (apiKey !== process.env.API_SECRET_KEY) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized'
        });
      }

      // Validate required fields
      if (!title || !description) {
        return res.status(400).json({
          success: false,
          message: 'Title and description are required'
        });
      }

      // Build notification message
      const message: admin.messaging.Message = {
        notification: {
          title,
          body: description,
        },
        topic: 'broadcast',
      };

      // Add image if provided
      if (imageUrl) {
        message.notification!.imageUrl = imageUrl;
        message.android = {
          notification: {
            imageUrl
          }
        };
        message.apns = {
          payload: {
            aps: {
              'mutable-content': 1
            }
          },
          fcmOptions: {
            imageUrl
          }
        };
      }

      // Send notification
      const response = await admin.messaging().send(message);

      return res.json({
        success: true,
        message: 'Broadcast notification sent successfully',
        messageId: response
      });

    } catch (error) {
      console.error('Error sending broadcast notification:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return res.status(500).json({
        success: false,
        message: 'Failed to send notification',
        error: errorMessage
      });
    }
  }


  public async subscribeToTopic(req: Request<{}, {}, SubscriptionRequest>, res: Response) {
    try {
      const { token, apiKey } = req.body;


      if (apiKey !== process.env.API_SECRET_KEY) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized'
        });
      }

      if (!token) {
        return res.status(400).json({
          success: false,
          message: 'FCM token is required'
        });
      }

      // Subscribe token to topic
      const response = await admin.messaging().subscribeToTopic(token, 'broadcast');

      return res.json({
        success: true,
        message: 'Successfully subscribed to broadcast notifications',
        successCount: response.successCount,
        failureCount: response.failureCount
      });

    } catch (error) {
      console.error('Error subscribing to topic:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return res.status(500).json({
        success: false,
        message: 'Failed to subscribe',
        error: errorMessage
      });
    }
  }

  public async unsubscribeFromTopic(req: Request<{}, {}, SubscriptionRequest>, res: Response) {
    try {
      const { token, apiKey } = req.body;

      if (apiKey !== process.env.API_SECRET_KEY) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized'
        });
      }

      if (!token) {
        return res.status(400).json({
          success: false,
          message: 'FCM token is required'
        });
      }

      const response = await admin.messaging().unsubscribeFromTopic(token, 'broadcast');

      return res.json({
        success: true,
        message: 'Successfully unsubscribed from broadcast notifications',
        successCount: response.successCount,
        failureCount: response.failureCount
      });

    } catch (error) {
      console.error('Error unsubscribing from topic:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return res.status(500).json({
        success: false,
        message: 'Failed to unsubscribe',
        error: errorMessage
      });
    }
  }

  public async sendNotificationToTokens(req: Request, res: Response) {
    try {
      const { title, description, imageUrl, tokens, apiKey } = req.body;

      if (apiKey !== process.env.API_SECRET_KEY) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized'
        });
      }

      if (!title || !description || !tokens || !Array.isArray(tokens)) {
        return res.status(400).json({
          success: false,
          message: 'Title, description, and tokens array are required'
        });
      }

      const message: admin.messaging.MulticastMessage = {
        notification: {
          title,
          body: description,
          ...(imageUrl && { imageUrl })
        },
        tokens,
      };

      const response = await admin.messaging().sendEachForMulticast(message);

      return res.json({
        success: true,
        message: 'Notifications sent',
        successCount: response.successCount,
        failureCount: response.failureCount
      });

    } catch (error) {
      console.error('Error sending to tokens:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return res.status(500).json({
        success: false,
        message: 'Failed to send notifications',
        error: errorMessage
      });
    }
  }
}

export default AppController;