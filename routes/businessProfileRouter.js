import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

import { requireAuth } from '../middleware/requireAuth.js';
import { createBusinessProfile, getMyBusinessProfile, updateBusinessProfile } from '../controllers/businessProfileController.js';

const businessProfileRouter = express.Router();

businessProfileRouter.use(requireAuth);

// On Vercel serverless, filesystem is read-only — use memoryStorage and store base64 data URLs.
const storage = process.env.VERCEL
    ? multer.memoryStorage()
    : multer.diskStorage({
        destination: (req, file, cb) => {
            const uploadDir = path.join(process.cwd(), "uploads");
            if (!fs.existsSync(uploadDir)) {
                fs.mkdirSync(uploadDir, { recursive: true });
            }
            cb(null, uploadDir);
        },
        filename: (req, file, cb) => {
            const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
            const ext = path.extname(file.originalname);
            cb(null, `business-${unique}${ext}`);
        },
    });

const upload = multer({ storage });

const profileUploadFields = upload.fields([
    { name: "logoName", maxCount: 1 },
    { name: "logo", maxCount: 1 },
    { name: "stampName", maxCount: 1 },
    { name: "stamp", maxCount: 1 },
    { name: "signatureNameMeta", maxCount: 1 },
    { name: "signature", maxCount: 1 },
]);

// create
businessProfileRouter.post("/", profileUploadFields, createBusinessProfile);

// to update
businessProfileRouter.put("/:id", profileUploadFields, updateBusinessProfile);

businessProfileRouter.get("/me", getMyBusinessProfile);

export default businessProfileRouter;