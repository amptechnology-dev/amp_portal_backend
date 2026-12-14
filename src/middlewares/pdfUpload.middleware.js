import multer from "multer";
import path from "path";
import { ApiError } from "../utils/ApiError.js";

const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "./public/uploads/pdf"),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${Date.now()}${Math.round(Math.random() * 1e9)}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype === "application/pdf") return cb(null, true);
  cb(new ApiError(400, "Only file with pdf extensions are allowed."), false);
};

// Disk e save hoy (grievance)
export const upload = multer({ storage: diskStorage, fileFilter });

// Memory te thake, R2 upload er jonno (notice / news)
export const memoryUpload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});