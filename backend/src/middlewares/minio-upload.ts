import { Request, Response, NextFunction } from 'express';
import { minioClient } from '../config/minioClient';
import fs from 'fs';
import path from 'path';

/**
 * Middleware untuk upload file local ke MinIO
 */
export const uploadToMinIO = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Cek apakah ada file yang diupload
    if (!req.file) {
      return next();
    }

    console.log('🔄 Uploading to MinIO...');

    const file = req.file;
    const localFilePath = file.path;
    const fileName = `uploads/${file.filename}`; // Simpan di folder uploads di MinIO

    // Baca file dari local
    const fileBuffer = fs.readFileSync(localFilePath);

    // Upload ke MinIO
    await minioClient.putObject(
      'circle-app',
      fileName,
      fileBuffer,
      file.size,
      {
        'Content-Type': file.mimetype,
      }
    );

    // Generate MinIO URL
    const minioUrl = `http://localhost:9000/circle-app/${fileName}`;
    
    // Simpan MinIO URL ke request object
    (req as any).minioFileUrl = minioUrl;
    
    console.log('✅ File uploaded to MinIO:', fileName);
    
    // OPSIONAL: Hapus file local setelah berhasil upload ke MinIO
    // fs.unlinkSync(localFilePath);
    // console.log('🗑️ Local file deleted');

    next();

  } catch (error) {
    console.error('❌ MinIO upload error:', error);
    // Tetap lanjut meski error, biar tetap pake local file
    next();
  }
};