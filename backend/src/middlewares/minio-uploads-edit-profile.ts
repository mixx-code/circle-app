import { NextFunction, Request, Response } from "express";
import { minioClient } from "../config/minioClient";

export const uploadEditProfileToMinIO = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const files = (req as any).files;
        
        console.log('🚀 MinIO Middleware - Files received:', files ? Object.keys(files) : 'No files');
        
        if (!files || Object.keys(files).length === 0) {
            console.log('📭 No files to upload to MinIO');
            return next();
        }

        const uploadPromises = [];

        // Upload avatar jika ada
        if (files.avatar && files.avatar[0]) {
            const avatarFile = files.avatar[0];
            const avatarKey = `avatars/${Date.now()}-${avatarFile.originalname}`;
            
            console.log(`📤 Uploading avatar to MinIO: ${avatarKey}`);
            
            const avatarUpload = minioClient.putObject(
                'circle-app',
                avatarKey,
                avatarFile.buffer,
                avatarFile.size,
                { 'Content-Type': avatarFile.mimetype }
            ).then(() => {
                console.log(`✅ Avatar uploaded to MinIO: ${avatarKey}`);
                // 🔥 GUNAKAN PUBLIC URL, BUKAN PRESIGNED URL
                return `http://localhost:9000/circle-app/${avatarKey}`;
            });
            
            uploadPromises.push(avatarUpload.then(url => ({ type: 'avatar', url })));
        }

        // Upload cover_photo jika ada
        if (files.cover_photo && files.cover_photo[0]) {
            const coverFile = files.cover_photo[0];
            const coverKey = `covers/${Date.now()}-${coverFile.originalname}`;
            
            console.log(`📤 Uploading cover to MinIO: ${coverKey}`);
            
            const coverUpload = minioClient.putObject(
                'circle-app',
                coverKey,
                coverFile.buffer,
                coverFile.size,
                { 'Content-Type': coverFile.mimetype }
            ).then(() => {
                console.log(`✅ Cover uploaded to MinIO: ${coverKey}`);
                // 🔥 GUNAKAN PUBLIC URL, BUKAN PRESIGNED URL
                return `http://localhost:9000/circle-app/${coverKey}`;
            });
            
            uploadPromises.push(coverUpload.then(url => ({ type: 'cover', url })));
        }

        // Tunggu semua upload selesai
        if (uploadPromises.length > 0) {
            const results = await Promise.all(uploadPromises);
            
            // Simpan URL ke request object
            (req as any).minioUrls = {};
            results.forEach(result => {
                if (result.type === 'avatar') {
                    (req as any).minioUrls.avatar = result.url;
                } else if (result.type === 'cover') {
                    (req as any).minioUrls.cover = result.url;
                }
            });
            
            console.log('🎯 MinIO URLs generated:', (req as any).minioUrls);
        } else {
            console.log('📭 No files processed by MinIO');
        }

        next();
    } catch (error) {
        console.error('❌ MinIO upload error:', error);
        next(); // Continue even if MinIO fails
    }
};