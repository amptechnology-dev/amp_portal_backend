import { Router } from "express";
import multer from "multer";
import { verifyJWT } from "../middlewares/auth.middleware.js"; // founder route er moto same auth
import * as c from "../controllers/minister.controller.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    cb(null, ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)),
});

const router = Router();
router.use(verifyJWT);

router.get("/list", c.listMinisters);
router.post("/insert", upload.single("image"), c.createMinister);
router.put("/update/:id", upload.single("image"), c.updateMinister);
router.delete("/delete/:id", c.deleteMinister);

export default router;