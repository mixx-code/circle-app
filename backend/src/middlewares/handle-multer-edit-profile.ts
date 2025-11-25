import { Request, Response, NextFunction } from "express";
import { uploadEditProfile } from "../utils/multer-edit-profile";
import multer from "multer";

export const handleMulterEditProfile = (req: Request, res: Response, next: NextFunction) => {
    // Handle multiple fields: avatar dan cover_photo
    uploadEditProfile.fields([
        { name: 'avatar', maxCount: 1 },
        { name: 'cover_photo', maxCount: 1 }
    ])(req, res, (err: any) => {
        if (err) {
            if (err instanceof multer.MulterError) {
                if (err.code === 'LIMIT_FILE_SIZE') {
                    return res.status(400).json({
                        message: 'File terlalu besar. Maksimal 5 MB'
                    });
                }
                if (err.code === 'LIMIT_FILE_COUNT') {
                    return res.status(400).json({
                        message: 'Terlalu banyak file diupload'
                    });
                }
            }
            return res.status(400).json({
                message: err.message
            });
        }
        next();
    });
};