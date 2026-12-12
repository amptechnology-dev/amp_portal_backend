import path from "path";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { uploadToR2, deleteFromR2 } from "../utils/r2Uploader.js";
import { Development, DevelopmentPlan } from "../models/development.model.js";

const officeOf = (req) => req.office?._id || req.office || req.user?.office;
const ok = (res, data, message = "Success") => res.json(new ApiResponse(200, data, message));
const fail = (res, code, message) => res.status(code).json(new ApiError(code, message, message));
const codeOf = (e) => (["ValidationError", "CastError"].includes(e.name) ? 400 : 500);

export const listDevelopments = asyncHandler(async (req, res) => {
  const rows = await Development.find({ office: officeOf(req) }).sort({ createdAt: -1 }).lean();
  return ok(res, rows);
});

export const saveDevelopment = asyncHandler(async (req, res) => {
  let uploaded;
  try {
    const office = officeOf(req);
    const { id } = req.params;
    const doc = id ? await Development.findOne({ _id: id, office }) : new Development({ office });
    if (!doc) return fail(res, 404, "Not found");
    if (!id && !req.file) return fail(res, 400, "Image is required");

    const { name, place, icon, cost, progress } = req.body;
    doc.set({ name, place, icon, cost, progress });

    const oldImage = doc.image;
    if (req.file) {
      const fileName = `office-management/development-${Date.now()}${path.extname(req.file.originalname)}`;
      uploaded = await uploadToR2(req.file.buffer, fileName, req.file.mimetype);
      doc.image = uploaded;
    }
    await doc.save();
    uploaded && oldImage && deleteFromR2(oldImage);
    return ok(res, doc, "Saved");
  } catch (error) {
    uploaded && deleteFromR2(uploaded);
    return fail(res, codeOf(error), error.message);
  }
});

export const deleteDevelopment = asyncHandler(async (req, res) => {
  const doc = await Development.findOneAndDelete({ _id: req.params.id, office: officeOf(req) });
  if (!doc) return fail(res, 404, "Not found");
  deleteFromR2(doc.image);
  return ok(res, {}, "Deleted");
});

export const getPlan = asyncHandler(async (req, res) => {
  const plan = await DevelopmentPlan.findOne({ office: officeOf(req) }).lean();
  return ok(res, plan);
});

export const savePlan = asyncHandler(async (req, res) => {
  try {
    const { year, note, sectors } = req.body;
    const plan = await DevelopmentPlan.findOneAndUpdate(
      { office: officeOf(req) },
      { year, note, sectors },
      { new: true, upsert: true, runValidators: true }
    );
    return ok(res, plan, "Saved");
  } catch (error) {
    return fail(res, codeOf(error), error.message);
  }
});