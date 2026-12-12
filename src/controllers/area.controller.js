import path from "path";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { uploadToR2, deleteFromR2 } from "../utils/r2Uploader.js";
import { Area, AreaPlace } from "../models/area.model.js";

const officeOf = (req) => req.office?._id || req.office || req.user?.office;
const ok = (res, data) => res.json(new ApiResponse(200, data, "Success"));
const fail = (res, code, msg) => res.status(code).json(new ApiError(code, msg, msg));
const codeOf = (e) => (["ValidationError", "CastError"].includes(e.name) ? 400 : 500);

export const getArea = asyncHandler(async (req, res) => {
  const office = officeOf(req);
  const [area, places] = await Promise.all([
    Area.findOne({ office }).select("-office -__v").lean(),
    AreaPlace.find({ office }).select("-office -__v").sort({ createdAt: 1 }).lean(),
  ]);
  return ok(res, { ...area, places });
});

export const saveArea = asyncHandler(async (req, res) => {
  try {
    const office = officeOf(req);
    const doc = (await Area.findOne({ office })) || new Area({ office });
    const { population, healthStats, groups } = req.body;
    doc.set({ population, healthStats, groups });
    const ids = doc.groups.map((g) => String(g._id));
    if (await AreaPlace.exists({ office, section: { $ne: "school" }, group: { $nin: ids } })) {
      return fail(res, 400, "Age oi category r place gulo delete koro");
    }
    await doc.save();
    return ok(res, doc);
  } catch (e) {
    return fail(res, codeOf(e), e.message);
  }
});

export const savePlace = asyncHandler(async (req, res) => {
  let uploaded;
  try {
    const office = officeOf(req);
    const { id } = req.params;
    const doc = id ? await AreaPlace.findOne({ _id: id, office }) : new AreaPlace({ office });
    if (!doc) return fail(res, 404, "Not found");

    const keys = ["section", "group", "name", "location", "hours", "phone", "map", "students", "teachers"];
    keys.forEach((k) => req.body[k] !== undefined && doc.set(k, req.body[k]));

    const old = doc.image;
    if (req.file) {
      const name = `office-management/area-${Date.now()}${path.extname(req.file.originalname)}`;
      uploaded = await uploadToR2(req.file.buffer, name, req.file.mimetype);
      doc.image = uploaded;
    }
    await doc.save();
    uploaded && old && deleteFromR2(old);
    return ok(res, doc);
  } catch (e) {
    uploaded && deleteFromR2(uploaded);
    return fail(res, codeOf(e), e.message);
  }
});

export const deletePlace = asyncHandler(async (req, res) => {
  const doc = await AreaPlace.findOneAndDelete({ _id: req.params.id, office: officeOf(req) });
  if (!doc) return fail(res, 404, "Not found");
  doc.image && deleteFromR2(doc.image);
  return ok(res, {});
});