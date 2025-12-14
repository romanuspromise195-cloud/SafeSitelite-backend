import { v2 as cloudinary } from 'cloudinary';



export class CloudinaryService {

  public static initCloudinary(): typeof cloudinary {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    return cloudinary;
  }
  // static async uploadFile(file: Express.Multer.File, folderName: string): Promise<string> {
  //   this.initCloudinary();
  //   console.log(`file: ${file.path}, folder: ${folderName}`);
  //   const result = await cloudinary.uploader.upload(file.path, {
  //     folder: folderName,
  //     resource_type: 'auto'
  //   });
  //   return result.secure_url;
  // }

}