import connectDB from '../lib/mongodb';
import mongoose from 'mongoose';

export interface ImageMetadata {
  filename: string;
  originalName: string;
  contentType: string;
  size: number;
  uploadDate: Date;
  userId?: string;
  imageUrl: string;
}

export interface ImageDocument extends mongoose.Document {
  filename: string;
  originalName: string;
  contentType: string;
  size: number;
  uploadDate: Date;
  userId?: string;
  imageUrl: string;
  data: Buffer;
}

const ImageSchema = new mongoose.Schema({
  filename: { type: String, required: true },
  originalName: { type: String, required: true },
  contentType: { type: String, required: true },
  size: { type: Number, required: true },
  uploadDate: { type: Date, default: Date.now },
  userId: { type: String },
  imageUrl: { type: String, required: true },
  data: { type: Buffer, required: true }
});

const ImageModel = mongoose.models.Image || mongoose.model<ImageDocument>('Image', ImageSchema);

export const uploadImage = async (file: Buffer, filename: string, metadata: Omit<ImageMetadata, 'uploadDate' | 'size' | 'imageUrl'>): Promise<string> => {
  await connectDB();

  const imageUrl = `/api/images/${Date.now()}-${filename}`;
  
  const image = new ImageModel({
    filename,
    originalName: metadata.originalName,
    contentType: metadata.contentType,
    size: file.length,
    uploadDate: new Date(),
    userId: metadata.userId,
    imageUrl,
    data: file
  });

  await image.save();
  return imageUrl;
};

export const getImage = async (imageUrl: string): Promise<{ data: Buffer; metadata: ImageMetadata }> => {
  await connectDB();

  const image = await ImageModel.findOne({ imageUrl });
  if (!image) {
    throw new Error('Image not found');
  }

  const metadata: ImageMetadata = {
    filename: image.filename,
    originalName: image.originalName,
    contentType: image.contentType,
    size: image.size,
    uploadDate: image.uploadDate,
    userId: image.userId,
    imageUrl: image.imageUrl
  };

  return {
    data: image.data,
    metadata
  };
};

export const deleteImage = async (imageUrl: string): Promise<void> => {
  await connectDB();
  await ImageModel.deleteOne({ imageUrl });
};
