import path from "path";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { uploadToR2, deleteFromR2 } from "../utils/r2Uploader.js";
import { PanchayatService } from "../models/panchayatService.model.js";

const officeOf = (req) => req.office?._id || req.office || req.user?.office;
const fail = (res, code, msg) => res.status(code).json(new ApiError(code, msg, msg));

export const listPanchayatServices = asyncHandler(async (req, res) => {
  const rows = await PanchayatService.find({ office: officeOf(req) })
    .select("-office -__v")
    .sort({ createdAt: 1 })
    .lean();
  return res.json(new ApiResponse(200, rows, "Services fetched."));
});

export const savePanchayatService = asyncHandler(async (req, res) => {
  let uploaded;
  try {
    const office = officeOf(req);
    const { id } = req.params;
    const doc = id ? await PanchayatService.findOne({ _id: id, office }) : new PanchayatService({ office });
    if (!doc) return fail(res, 404, "Service not found");
    if (!id && !req.file) return fail(res, 400, "Image is required");

    ["title", "desc", "icon", "timing", "phone", "tag"].forEach((k) => {
      if (req.body[k] !== undefined) doc.set(k, req.body[k]);
    });

    const oldImage = doc.image;
    if (req.file) {
      const name = `office-management/panchayat-service-${Date.now()}${path.extname(req.file.originalname)}`;
      uploaded = await uploadToR2(req.file.buffer, name, req.file.mimetype);
      doc.image = uploaded;
    }

    await doc.save();
    uploaded && oldImage && deleteFromR2(oldImage);
    return res.json(new ApiResponse(200, doc, "Service saved!"));
  } catch (error) {
    uploaded && deleteFromR2(uploaded);
    if (error.code === 11000) return fail(res, 400, "Ei name er service age thekei ache");
    return fail(res, error.name === "ValidationError" ? 400 : 500, error.message);
  }
});

export const deletePanchayatService = asyncHandler(async (req, res) => {
  const doc = await PanchayatService.findOneAndDelete({ _id: req.params.id, office: officeOf(req) });
  if (!doc) return fail(res, 404, "Service not found");
  deleteFromR2(doc.image);
  return res.json(new ApiResponse(200, {}, "Service deleted!"));
});