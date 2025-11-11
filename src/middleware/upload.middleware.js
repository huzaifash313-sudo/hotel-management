// src/middleware/upload.middleware.js
import multer from "multer";
import { S3Client } from "@aws-sdk/client-s3";
import { Upload } from "@aws-sdk/lib-storage";
import ApiError from "../utils/ApiError.js";

const { AWS_ACCESS_KEY, AWS_SECRET_KEY, AWS_BUCKET_NAME, AWS_REGION } = process.env;

const s3 = new S3Client({
  region: AWS_REGION,
  credentials: {
    accessKeyId: AWS_ACCESS_KEY,
    secretAccessKey: AWS_SECRET_KEY,
  },
});

const storage = multer.memoryStorage();

export const uploadSingle = (folder, fieldName) => {
  const upload = multer({
    storage,
    fileFilter: (req, file, cb) => {
      if (!file.mimetype.startsWith("image/")) {
        return cb(new ApiError(400, "Only image files are allowed"));
      }
      cb(null, true);
    },
    limits: { fileSize: 5 * 1024 * 1024 },
  }).single(fieldName);

  return async (req, res, next) => {
    upload(req, res, async (err) => {
      if (err) return next(err);
      if (!req.file) return next();

      const fileKey = `${folder}/${Date.now()}-${req.file.originalname}`;

      try {
        const parallelUpload = new Upload({
          client: s3,
          params: {
            Bucket: AWS_BUCKET_NAME,
            Key: fileKey,
            Body: req.file.buffer,
            ACL: "public-read",
            ContentType: req.file.mimetype,
          },
        });

        await parallelUpload.done();
        req.file.location = `https://${AWS_BUCKET_NAME}.s3.${AWS_REGION}.amazonaws.com/${fileKey}`;
        next();
      } catch {
        return next(new ApiError(500, "Failed to upload file to S3"));
      }
    });
  };
};
