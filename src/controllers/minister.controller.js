import path from "path";
import mongoose from "mongoose";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { Minister } from "../models/minister.model.js";
import { uploadToR2, deleteFromR2 } from "../utils/r2Uploader.js";

const fail = (res, code, message) => res.status(code).json(new ApiError(code, message, message));

const getOfficeId = (req) => req.user?.office?._id || req.user?.office;

const parseFacts = (raw) => {
  try {
    const list = JSON.parse(raw || "[]");
    if (!Array.isArray(list)) return [];
    return list
      .map((f) => ({ label: String(f.label || "").trim(), value: String(f.value || "").trim() }))
      .filter((f) => f.label && f.value)
      .slice(0, 6);
  } catch {
    return [];
  }
};

const uploadImage = (file) =>
  uploadToR2(
    file.buffer,
    `office-management/minister/${Date.now()}${path.extname(file.originalname)}`,
    file.mimetype
  );

const removeImage = async (url) => {
  try {
    if (url) await deleteFromR2(url);
  } catch (error) {
    console.error("Minister image delete failed:", error.message);
  }
};

export const listMinisters = asyncHandler(async (req, res) => {
  const ministers = await Minister.find({ office: getOfficeId(req) })
    .sort({ order: 1, createdAt: 1 })
    .lean();
  return res.json(new ApiResponse(200, ministers, "Ministers fetched."));
});

export const createMinister = asyncHandler(async (req, res) => {
  const { name, role, order, facts, is_active } = req.body;
  if (!name?.trim()) return fail(res, 400, "Name is required.");
  if (!req.file) return fail(res, 400, "Photo is required.");

  const image = await uploadImage(req.file);
  try {
    const minister = await Minister.create({
      office: getOfficeId(req),
      name,
      role,
      image,
      facts: parseFacts(facts),
      order: Number(order) || 1,
      is_active: is_active !== "false",
      edited_by: req.user._id,
    });
    return res.status(201).json(new ApiResponse(201, minister, "Minister added."));
  } catch (error) {
    await removeImage(image);
    return fail(res, 500, error.message);
  }
});

export const updateMinister = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return fail(res, 400, "Invalid id.");

  const minister = await Minister.findOne({ _id: id, office: getOfficeId(req) });
  if (!minister) return fail(res, 404, "Minister not found.");

  const { name, role, order, facts, is_active } = req.body;
  if (name !== undefined) minister.name = name;
  if (role !== undefined) minister.role = role;
  if (order !== undefined) minister.order = Number(order) || 1;
  if (facts !== undefined) minister.facts = parseFacts(facts);
  if (is_active !== undefined) minister.is_active = is_active !== "false";
  minister.edited_by = req.user._id;

  const oldImage = minister.image;
  if (req.file) minister.image = await uploadImage(req.file);

  await minister.save();
  if (req.file) await removeImage(oldImage);

  return res.json(new ApiResponse(200, minister, "Minister updated."));
});

export const deleteMinister = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return fail(res, 400, "Invalid id.");

  const minister = await Minister.findOneAndDelete({ _id: id, office: getOfficeId(req) });
  if (!minister) return fail(res, 404, "Minister not found.");

  await removeImage(minister.image);
  return res.json(new ApiResponse(200, null, "Minister deleted."));
});