import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Office } from "../models/office.model.js";
import { AboutUs } from "../models/about_us.model.js";
import { ApiError } from "../utils/ApiError.js";
import { Service } from "../models/service.model.js";
import { Category } from "../models/category.model.js";
import { Staff } from "../models/staff.model.js";
import { Gallery } from "../models/gallery.model.js";
import { Notice } from "../models/notice.model.js";
import { Faq } from "../models/faq.model.js";
import { CantactUs } from "../models/contact_us.model.js";
import { Ads } from "../models/ads.model.js";
import { Social } from "../models/social.model.js";
import { Grievance } from "../models/grievance.model.js";
import { Activity } from "../models/activity.model.js";
import { People } from "../models/people.model.js";
import { VideoGallery } from "../models/video_gallery.model.js";
import { Package } from "../models/package.model.js";
import { Bank } from "../models/bank.model.js";
import { Enquiry } from "../models/enquiry.model.js";
import { UsefulLink } from "../models/usefullink.model.js";
import { Counter } from "../models/counter.model.js";
import { Job } from "../models/job.model.js";
import { Recruitment } from "../models/recruitment.model.js";
import { uploadToR2, deleteFromR2 } from "../utils/r2Uploader.js";
import deleteFile from "../utils/DeleteFile.js";
import path from "path";
import { Founder } from "../models/founder.model.js";
import { StoryVideo } from "../models/storyVideo.model.js";
import mongoose from "mongoose";
import { Departure } from "../models/departure.model.js";
import fs from "fs/promises";

export const index = asyncHandler((req, res) => {
  return res.json(new ApiResponse(200, { user: req.user }, "Welcome to Dashboard"));
});

export const listOffices = asyncHandler(async (req, res) => {
  try {
    const officeData = await Office.findOne({ _id: req.user?.office, is_active: true }).select("-_id -is_active").lean();
    return res.json(new ApiResponse(200, officeData, "Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const addOffice = asyncHandler((req, res) => {
  req.body.edited_by = req.user._id;

  Office.create(req.body)
    .then((newOffice) => {
      return res.status(201).json(new ApiResponse(201, newOffice, "Office Data Added Successfully!"));
    })
    .catch((error) => {
      return res.json(new ApiError(500, "Failed to Add Office into Database", error.message));
    });
});

//TODO: R2 implementation

export const updateOffice = asyncHandler(async (req, res) => {
  const oldOffice = await Office.findOne({
    _id: req.user?.office,
    is_active: true,
  });

  if (!oldOffice) {
    return res.status(404).json(new ApiError(404, "Office not Found", "Office not found or not Active."));
  }

  try {
    req.body.edited_by = req.user?._id;

    // Default old images
    req.body.logo = oldOffice.logo;
    req.body.logo_alt = oldOffice.logo_alt;
    req.body.notification_bg_iamge = oldOffice.notification_bg_iamge;
    req.body.activity_bg_iamge = oldOffice.activity_bg_iamge;

    // Upload Logo
    if (req.files?.logo?.[0]) {
      const file = req.files.logo[0];

      const filename = `office-management/logo-${oldOffice._id}-${Date.now()}${path.extname(file.originalname)}`;

      req.body.logo = await uploadToR2(file.buffer, filename, file.mimetype);
    }

    // Upload Logo Alt
    if (req.files?.logo_alt?.[0]) {
      const file = req.files.logo_alt[0];

      const filename = `office-management/logo-alt-${oldOffice._id}-${Date.now()}${path.extname(file.originalname)}`;

      req.body.logo_alt = await uploadToR2(file.buffer, filename, file.mimetype);
    }

    // Upload Notification BG
    if (req.files?.notification_bg_iamge?.[0]) {
      const file = req.files.notification_bg_iamge[0];

      const filename = `office-management/notification-bg-${oldOffice._id}-${Date.now()}${path.extname(file.originalname)}`;

      req.body.notification_bg_iamge = await uploadToR2(file.buffer, filename, file.mimetype);
    }

    // Upload Activity BG
    if (req.files?.activity_bg_iamge?.[0]) {
      const file = req.files.activity_bg_iamge[0];

      const filename = `office-management/activity-bg-${oldOffice._id}-${Date.now()}${path.extname(file.originalname)}`;

      req.body.activity_bg_iamge = await uploadToR2(file.buffer, filename, file.mimetype);
    }

    const updatedOffice = await Office.findByIdAndUpdate(
      req.user?.office,
      {
        landmark: req.body.landmark,
        mobile: req.body.mobile,
        mobile_alt: req.body.mobile_alt,
        whatsapp: req.body.whatsapp,
        landline: req.body.landline,
        email: req.body.email,

        logo: req.body.logo,
        logo_alt: req.body.logo_alt,
        notification_bg_iamge: req.body.notification_bg_iamge,
        activity_bg_iamge: req.body.activity_bg_iamge,

        edited_by: req.body.edited_by,
      },
      { new: true }
    );

    // Delete old files only when new file uploaded

    if (req.files?.logo?.[0] && oldOffice.logo) {
      await deleteFile(oldOffice.logo);
    }

    if (req.files?.logo_alt?.[0] && oldOffice.logo_alt) {
      await deleteFile(oldOffice.logo_alt);
    }

    if (req.files?.notification_bg_iamge?.[0] && oldOffice.notification_bg_iamge) {
      await deleteFile(oldOffice.notification_bg_iamge);
    }

    if (req.files?.activity_bg_iamge?.[0] && oldOffice.activity_bg_iamge) {
      await deleteFile(oldOffice.activity_bg_iamge);
    }

    return res.json(new ApiResponse(200, updatedOffice, "Office data updated successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const deleteOffice = asyncHandler((req, res) => {
  Office.findByIdAndDelete(req.params.id)
    .then(() => {
      return res.json(new ApiResponse(200, {}, "Office Deleted!"));
    })
    .catch((error) => {
      return res.json(new ApiError(500, "Can not Delete the Office", error.message));
    });
});

export const listAbouts = asyncHandler(async (req, res) => {
  const office = req.user?.office;

  try {
    const allAbouts = await AboutUs.find({ office });
    return res.json(new ApiResponse(200, allAbouts, "Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const updateAbout = asyncHandler(async (req, res) => {
  req.body.edited_by = req.user._id;
  req.body.office = req.user?.office;

  try {
    const oldAbout = await AboutUs.findOne({ office: req.body.office });
    if (req.file) {
      const fileName = `office-management/about-${Date.now()}${path.extname(req.file.originalname)}`;
      const fileUrl = await uploadToR2(req.file.buffer, fileName, req.file.mimetype);
      req.body.image = fileUrl;
    }
    if (oldAbout) {
      const newAbout = await AboutUs.findOneAndUpdate(oldAbout._id, req.body, { new: true });
      return res.json(new ApiResponse(200, newAbout, "About Us Updated!"));
    } else {
      const newAbout = await AboutUs.create(req.body);
      return res.status(201).json(new ApiResponse(201, newAbout, "About Us Added Successfully!"));
    }
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal server error", error.message));
  }
});

export const deleteAbout = asyncHandler((req, res) => {
  AboutUs.findByIdAndDelete(req.params.id)
    .then((about) => {
      about.image && deleteFromR2(about.image);
      return res.json(new ApiResponse(200, {}, "About Us Deleted!"));
    })
    .catch((error) => {
      return res.json(new ApiError(500, "Can not Delete the About Us", error.message));
    });
});

export const addBanner = asyncHandler(async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json(new ApiError(400, "Invalid File", "Please upload a valid file."));
    }
    const office = await Office.findById(req.user?.office).select("banner banner_text");
    const filename = `office-management/banner-${office._id}-${Date.now()}${path.extname(req.file.originalname)}`;
    const fileUrl = await uploadToR2(req.file.buffer, filename, req.file.mimetype);

    // purono banner gulo r text na thakle faka text diye align kore nao
    while (office.banner_text.length < office.banner.length) office.banner_text.push("");

    office.banner.push(fileUrl);
    office.banner_text.push(
      String(req.body.text || "")
        .trim()
        .slice(0, 120)
    );
    await office.save();

    return res.status(201).json(new ApiResponse(201, office, "Banner Added Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const deleteBanner = asyncHandler(async (req, res) => {
  try {
    const index = Number(req.params.index);
    const office = await Office.findById(req.user?.office).select("banner banner_text");

    if (!Number.isInteger(index) || index < 0 || index >= office.banner.length) {
      return res.status(400).json(new ApiError(400, "Invalid File Index", "Please provide a valid index."));
    }
    const filePath = office.banner[index];
    office.banner.splice(index, 1);
    if (index < office.banner_text.length) office.banner_text.splice(index, 1);
    await office.save();
    deleteFromR2(filePath); // R2 theke file delete

    return res.json(new ApiResponse(200, office, "Banner Deleted Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const addVideoBanner = asyncHandler(async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json(new ApiError(400, "Invalid File", "Please upload a valid file."));
    }
    const office = await Office.findById(req.user?.office);
    const oldVideo = office.video_banner;

    const fileName = `office-management/video-${office._id}-${Date.now()}${path.extname(req.file.originalname)}`;
    const fileUrl = await uploadToR2(req.file.buffer, fileName, req.file.mimetype);
    office.video_banner = fileUrl;
    await office.save();
    oldVideo && deleteFromR2(oldVideo);
    return res.status(201).json(new ApiResponse(201, office, "Video Banner Added Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const listSocials = asyncHandler(async (req, res) => {
  const office = req.user?.office;
  try {
    const links = await Social.findOne({ office }).lean();

    return res.json(new ApiResponse(200, links, "Social Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const addSocial = asyncHandler(async (req, res) => {
  const office = req.user?.office;
  req.body.edited_by = req.user._id;
  try {
    let social = await Social.findOne({ office });
    //creating a new doc or updating the old one
    if (!social) {
      social = await Social.create({ ...req.body, office });
    } else {
      social = await Social.findOneAndUpdate({ office: office }, req.body, { new: true });
    }

    return res.status(201).json(new ApiResponse(201, social, "Social Link Added Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const listServices = asyncHandler(async (req, res) => {
  const office = req.user?.office;

  try {
    const allServices = await Service.find({ office }).sort({ updatedAt: -1 }).lean();
    return res.json(new ApiResponse(200, allServices, "Service Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const addService = asyncHandler((req, res) => {
  req.body.edited_by = req.user._id;
  req.body.office = req.user?.office;

  Service.create(req.body)
    .then((newService) => {
      return res.status(201).json(new ApiResponse(201, newService, "Service Added Successfully!"));
    })
    .catch((error) => {
      return res.status(500).json(new ApiError(500, "Failed to Add Service into Database", error.message));
    });
});

export const updateService = asyncHandler((req, res) => {
  req.body.edited_by = req.user._id;
  req.body.office = req.user?.office;

  Service.findByIdAndUpdate(req.params.id, req.body, { new: true })
    .then((updatedService) => {
      return res.json(new ApiResponse(200, updatedService, "Service Data Updated!"));
    })
    .catch((error) => {
      return res.status(500).json(new ApiError(500, "Can not Update the Service", error.message));
    });
});

export const deleteService = asyncHandler((req, res) => {
  Service.findByIdAndDelete(req.params.id)
    .then(() => {
      return res.json(new ApiResponse(200, {}, "Service Deleted!"));
    })
    .catch((error) => {
      return res.status(500).json(new ApiError(500, "Can not Delete the Service", error.message));
    });
});

export const listCategory = asyncHandler(async (req, res) => {
  const office = req.user?.office;
  try {
    const allCategories = await Category.find({ office }).sort({ updatedAt: -1 }).lean();
    return res.json(new ApiResponse(200, allCategories, "Category Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const addCategory = asyncHandler(async (req, res) => {
  req.body.office = req.user?.office;
  try {
    const newCategory = await Category.create(req.body);
    return res.status(201).json(new ApiResponse(201, newCategory, "Category Added Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const updateCategory = asyncHandler(async (req, res) => {
  req.body.office = req.user?.office;
  try {
    const updatedCategory = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
    return res.json(new ApiResponse(200, updatedCategory, "Category Data Updated!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const deleteCategory = asyncHandler(async (req, res) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    return res.json(new ApiResponse(200, {}, "Category Deleted!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const listStaffs = asyncHandler(async (req, res) => {
  const office = req.user?.office;
  try {
    const allStaffs = await Staff.find({ office }).populate("category", "name").sort({ updatedAt: -1 }).lean();
    return res.json(new ApiResponse(200, allStaffs, "All Staff Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const addStaff = asyncHandler(async (req, res) => {
  let category = await Category.findOne({ _id: req.body.category });
  if (!category) {
    return res.status(404).json(new ApiError(404, "Not Found!", "Office or Category Not Found!"));
  }

  if (req.file) {
    const fileName = `office-management/avatar-${Date.now()}${path.extname(req.file.originalname)}`;
    const fileUrl = await uploadToR2(req.file.buffer, fileName, req.file.mimetype);
    req.body.avatar = fileUrl;
  }
  req.body.office = req.user?.office;
  req.body.edited_by = req.user._id;

  try {
    const newStaff = await Staff.create(req.body);
    return res.status(201).json(new ApiResponse(201, newStaff, "Staff Added Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Failed to Add Staff into Database", error.message));
  }
});

export const updateStaff = asyncHandler(async (req, res) => {
  let category = await Category.findById(req.body.category);
  if (!category) {
    return res.status(404).json(new ApiError(404, "Not Found!", "Office or Category Not Found!"));
  }
  const oldStaff = await Staff.findById(req.params.id);
  req.body.edited_by = req.user._id;
  req.body.office = req.user?.office;
  if (req.file) {
    const fileName = `office-management/avatar-${Date.now()}${path.extname(req.file.originalname)}`;
    const fileUrl = await uploadToR2(req.file.buffer, fileName, req.file.mimetype);
    req.body.avatar = fileUrl;
  }

  try {
    const updatedStaff = await Staff.findByIdAndUpdate(req.params.id, req.body, { new: true });
    req.file && deleteFromR2(oldStaff.avatar);
    return res.json(new ApiResponse(200, updatedStaff, "Staff Data Updated!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Can not Update the Staff Data", error.message));
  }
});

export const deleteStaff = asyncHandler((req, res) => {
  Staff.findByIdAndDelete(req.params.id)
    .then((staff) => {
      staff?.avatar && deleteFromR2(staff.avatar);
      return res.json(new ApiResponse(200, {}, "Staff Deleted!"));
    })
    .catch((error) => {
      return res.status(500).json(new ApiError(500, "Can not Delete the Staff", error.message));
    });
});

/* ================= GALLERY ================= */
const uploadGalleryImage = (file) => {
  const fileName = `office-management/gallery-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${path.extname(file.originalname)}`;
  return uploadToR2(file.buffer, fileName, file.mimetype);
};

export const listGallery = asyncHandler(async (req, res) => {
  try {
    const data = await Gallery.find({ office: req.user?.office }).sort({ createdAt: -1 }).lean();
    return res.json(new ApiResponse(200, data, "Gallery Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const addGallery = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json(new ApiError(400, "Image is required", "Image is required"));
  }

  let imageUrl;
  try {
    const { category, description } = req.body;
    imageUrl = await uploadGalleryImage(req.file);

    const data = await Gallery.create({
      office: req.user?.office,
      category,
      description,
      image: imageUrl,
      edited_by: req.user?._id,
    });
    return res.status(201).json(new ApiResponse(201, data, "Image Added Successfully!"));
  } catch (error) {
    console.error("addGallery:", error);
    imageUrl && deleteFromR2(imageUrl);
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const updateGallery = asyncHandler(async (req, res) => {
  let imageUrl;
  try {
    const { id } = req.params;
    const item = mongoose.isValidObjectId(id) && (await Gallery.findOne({ _id: id, office: req.user?.office }));
    if (!item) {
      return res.status(404).json(new ApiError(404, "Not Found", "Image not found"));
    }

    const oldImage = item.image;
    const { category, description } = req.body;
    if (category !== undefined) item.category = category;
    if (description !== undefined) item.description = description;
    item.edited_by = req.user?._id;

    if (req.file) {
      imageUrl = await uploadGalleryImage(req.file);
      item.image = imageUrl;
    }

    await item.save();
    imageUrl && oldImage && deleteFromR2(oldImage);
    return res.json(new ApiResponse(200, item, "Image Updated Successfully!"));
  } catch (error) {
    console.error("updateGallery:", error);
    imageUrl && deleteFromR2(imageUrl);
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const deleteGallery = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;
    const item = mongoose.isValidObjectId(id) && (await Gallery.findOneAndDelete({ _id: id, office: req.user?.office }));
    if (!item) {
      return res.status(404).json(new ApiError(404, "Not Found", "Image not found"));
    }
    item.image && deleteFromR2(item.image);
    return res.json(new ApiResponse(200, {}, "Image Deleted Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const listNotice = asyncHandler(async (req, res) => {
  const office = req.user?.office;

  try {
    const allNotices = await Notice.find({ office }).sort({ updatedAt: -1 }).lean();
    return res.json(new ApiResponse(200, allNotices, "Notices Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const addNotice = asyncHandler(async (req, res) => {
  req.body.edited_by = req.user?._id;
  req.body.office = req.user?.office;

  let office = await Office.findById(req.body.office);
  if (!office) {
    return res.status(404).json(new ApiError(404, "", "Office Not Found!"));
  }

  try {
    if (req.file) {
      const fileName = `office-management/notice-${Date.now()}${path.extname(req.file.originalname)}`;
      const fileurl = await uploadToR2(req.file.buffer, fileName, req.file.mimetype);
      req.body.link = fileurl;
    }
    const newNotice = await Notice.create(req.body);
    return res.status(201).json(new ApiResponse(201, newNotice, "Notice Added Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const updateNotice = asyncHandler(async (req, res) => {
  let office = await Office.findById(req.user?.office);
  let oldNotice = await Notice.findOne({ _id: req.params.id, office: req.user?.office });
  if (!office || !oldNotice) {
    return res.status(404).json(new ApiError(404, "Not Found", "Office or Notice Not Found!"));
  }

  req.body.edited_by = req.user?._id;
  req.body.office = req.user?.office;

  try {
    if (req.file) {
      const fileName = `office-management/notice-${Date.now()}${path.extname(req.file.originalname)}`;
      const fileurl = await uploadToR2(req.file.buffer, fileName, req.file.mimetype);
      req.body.link = fileurl;
    }
    const updatedNotice = await Notice.findByIdAndUpdate(req.params.id, req.body, { new: true });
    req.file && deleteFromR2(oldNotice.link);
    return res.json(new ApiResponse(200, updatedNotice, "Notice Data Updated!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Can not Update the Notice Data", error.message));
  }
});

export const deleteNotice = asyncHandler((req, res) => {
  Notice.findOneAndDelete({ _id: req.params.id, office: req.user?.office })
    .then((notice) => {
      notice?.link && deleteFromR2(notice.link);
      return res.json(new ApiResponse(200, {}, "Notice Deleted!"));
    })
    .catch((error) => {
      return res.status(500).json(new ApiError(500, "Can not Delete the Notice", error.message));
    });
});

export const listFaq = asyncHandler(async (req, res) => {
  const office = req.user?.office;

  try {
    const allFaq = await Faq.find({ office });
    return res.json(new ApiResponse(200, allFaq, "Faq Data fetched."));
  } catch (error) {
    return res.json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const addFaq = asyncHandler(async (req, res) => {
  req.body.edited_by = req.user?._id;
  req.body.office = req.user?.office;

  try {
    const newFaq = await Faq.create(req.body);
    return res.status(201).json(new ApiResponse(201, newFaq, "Faq Added Successfully!"));
  } catch (error) {
    return res.json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const updateFaq = asyncHandler(async (req, res) => {
  req.body.edited_by = req.user?._id;
  req.body.office = req.user?.office;

  try {
    const updatedFaq = await Faq.findByIdAndUpdate(req.params.id, req.body, { new: true });
    return res.json(new ApiResponse(200, updatedFaq, "Faq Updated Successfully!"));
  } catch (error) {
    return res.json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const deleteFaq = asyncHandler(async (req, res) => {
  try {
    await Faq.findByIdAndDelete(req.params.id);
    return res.json(new ApiResponse(200, {}, "Faq Deleted Successfully!"));
  } catch (error) {
    return res.json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const listContactUs = asyncHandler(async (req, res) => {
  const office = req.user?.office;

  try {
    const allContactUs = await CantactUs.find({ office }).lean();
    return res.json(new ApiResponse(200, allContactUs, "Contact Us Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const updateContactUs = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const contactUs = await CantactUs.findById(id);

  try {
    contactUs.status = req.body.status;
    contactUs.remarks = req.body.remarks;
    contactUs.save();
    return res.json(new ApiResponse(200, contactUs, "Contact Us Data Updated Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const deleteContactUs = asyncHandler(async (req, res) => {
  try {
    await CantactUs.findByIdAndDelete(req.params.id);
    return res.json(new ApiResponse(200, {}, "Contact Us Deleted Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const listAds = asyncHandler(async (req, res) => {
  try {
    const ads = await Ads.find({ office: req.user?.office }).select("-office").sort("-createdAt").lean();
    return res.json(new ApiResponse(200, ads, "Ads Data fetched."));
  } catch (error) {
    return res.json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const addAds = asyncHandler(async (req, res) => {
  req.body.edited_by = req.user?._id;
  req.body.office = req.user?.office;

  try {
    if (req.file) {
      const fileName = `office-management/ads-${Date.now()}${path.extname(req.file.originalname)}`;
      const fileurl = await uploadToR2(req.file.buffer, fileName, req.file.mimetype);
      req.body.image = fileurl;
    }
    const newAd = await Ads.create(req.body);
    return res.status(201).json(new ApiResponse(201, newAd, "Ads Added Successfully!"));
  } catch (error) {
    req.file && deleteFile(req.file?.path);
    return res.json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const deleteAds = asyncHandler(async (req, res) => {
  try {
    const ad = await Ads.findByIdAndDelete(req.params.id);
    ad?.image && deleteFromR2(ad.image);
    return res.json(new ApiResponse(200, {}, "Ads Deleted Successfully!"));
  } catch (error) {
    return res.json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const listGrievances = asyncHandler(async (req, res) => {
  const office = req.user?.office;

  try {
    const allGrievances = await Grievance.find({ office }).sort({ updatedAt: -1 }).lean();
    return res.json(new ApiResponse(200, allGrievances, "Grievances Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const upadateGrievance = asyncHandler(async (req, res) => {
  const grievance = await Grievance.findOne({ _id: req.params.id, office: req.user?.office });

  try {
    grievance.status = req.body.status;
    grievance.remarks = req.body.remarks;
    grievance.save();
    return res.json(new ApiResponse(200, grievance, "Grievance Data Updated Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const deleteGrievance = asyncHandler(async (req, res) => {
  const grievance = await Grievance.findOneAndDelete({ _id: req.params.id, office: req.user?.office });
  grievance.file && deleteFile(grievance.file);
  return res.json(new ApiResponse(200, {}, "Grievance Deleted Successfully!"));
});

export const listActivity = asyncHandler(async (req, res) => {
  const office = req.user?.office;
  try {
    const allActivity = await Activity.find({ office }).sort({ createdAt: -1 }).lean();
    return res.json(new ApiResponse(200, allActivity, "Activity Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const addActivity = asyncHandler(async (req, res) => {
  req.body.edited_by = req.user._id;
  req.body.office = req.user?.office;
  if (req.file) {
    const fileName = `office-management/activity-${Date.now()}${path.extname(req.file.originalname)}`;
    const fileurl = await uploadToR2(req.file.buffer, fileName, req.file.mimetype);
    req.body.image = fileurl;
  }

  try {
    const newActivity = await Activity.create(req.body);
    return res.status(201).json(new ApiResponse(201, newActivity, "Activity Added Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const editActivity = asyncHandler(async (req, res) => {
  req.body.edited_by = req.user._id;
  try {
    const oldActivity = await Activity.findOne({ _id: req.params.id, office: req.user?.office });
    if (!oldActivity) {
      return res.status(404).json(new ApiError(404, "Not Found", "Activity not found"));
    }
    if (req.file) {
      const fileName = `office-management/activity-${Date.now()}${path.extname(req.file.originalname)}`;
      const fileurl = await uploadToR2(req.file.buffer, fileName, req.file.mimetype);
      req.body.image = fileurl;
    }

    const newActivity = await Activity.findOneAndUpdate(oldActivity._id, req.body, { new: true });
    req.file && deleteFromR2(oldActivity.image);

    return res.json(new ApiResponse(200, newActivity, "Activity Updated Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const deleteActivity = asyncHandler(async (req, res) => {
  const activity = await Activity.findOneAndDelete({ _id: req.params.id, office: req.user?.office });
  activity?.image && deleteFromR2(activity.image);
  return res.json(new ApiResponse(200, {}, "Activity Deleted Successfully!"));
});

export const listPeoples = asyncHandler(async (req, res) => {
  const office = req.user?.office;
  try {
    const allPeoples = await People.find({ office }).lean();
    return res.json(new ApiResponse(200, allPeoples, "Peoples Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

//TODO: R2 implementation
const savePeople = asyncHandler(async (req, res) => {
  let uploaded;
  try {
    const office = req.user?.office;
    const { id } = req.params;
    const person = id ? await People.findOne({ _id: id, office }) : new People({ office });
    if (!person) return res.status(404).json(new ApiError(404, "Not Found", "Member not found"));

    ["name", "phone", "about", "designation", "link"].forEach((k) => {
      if (req.body[k] !== undefined) person.set(k, req.body[k]);
    });

    const oldImage = person.image;
    if (req.file) {
      const fileName = `office-management/member-${Date.now()}${path.extname(req.file.originalname)}`;
      uploaded = await uploadToR2(req.file.buffer, fileName, req.file.mimetype);
      person.image = uploaded;
    }

    await person.save();
    if (uploaded && /^https?:/i.test(oldImage)) deleteFromR2(oldImage);
    return res.json(new ApiResponse(200, person, "Member saved!"));
  } catch (error) {
    uploaded && deleteFromR2(uploaded);
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const addPeople = savePeople;
export const editPeople = savePeople;

export const deletePeople = asyncHandler(async (req, res) => {
  const person = await People.findOneAndDelete({ _id: req.params.id, office: req.user?.office });
  if (!person) return res.status(404).json(new ApiError(404, "Not Found", "Member not found"));
  if (/^https?:/i.test(person.image)) deleteFromR2(person.image);
  return res.json(new ApiResponse(200, {}, "Member deleted!"));
});

export const listVideos = asyncHandler(async (req, res) => {
  const office = req.user?.office;
  try {
    const allVideos = await VideoGallery.find({ office }).sort("-createdAt").lean();
    return res.json(new ApiResponse(200, allVideos, "Videos Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

//TODO: R2 implementation
export const addVideo = asyncHandler(async (req, res) => {
  req.body.office = req.user?.office;

  try {
    const newVideo = await VideoGallery.create(req.body);
    return res.status(201).json(new ApiResponse(201, newVideo, "Video Added Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const deleteVideo = asyncHandler(async (req, res) => {
  const video = await VideoGallery.findOneAndDelete({ _id: req.params.id, office: req.user?.office });
  return res.json(new ApiResponse(200, {}, "Video Deleted Successfully!"));
});

export const listBanks = asyncHandler(async (req, res) => {
  const office = req.user?.office;
  try {
    const allBanks = await Bank.find({ office }).sort("-createdAt").lean();
    return res.json(new ApiResponse(200, allBanks, "Bank Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

//TODO: R2 implementation
export const addBank = asyncHandler(async (req, res) => {
  try {
    req.body.edited_by = req.user._id;
    req.body.office = req.user?.office;

    // QR Upload
    if (req.file) {
      const filename = `office-management/bank-qr-${req.user.office}-${Date.now()}${path.extname(req.file.originalname)}`;

      const fileUrl = await uploadToR2(req.file.buffer, filename, req.file.mimetype);

      req.body.qr = fileUrl;
    }

    const newBank = await Bank.create(req.body);

    return res.status(201).json(new ApiResponse(201, newBank, "Bank Added Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

//TODO: R2 implementation
export const editBank = asyncHandler(async (req, res) => {
  try {
    req.body.edited_by = req.user._id;

    const oldBank = await Bank.findOne({
      _id: req.params.id,
      office: req.user?.office,
    });

    if (!oldBank) {
      return res.status(404).json(new ApiError(404, "Not Found", "Bank not found"));
    }

    let oldQrUrl = oldBank.qr;

    // New QR uploaded
    if (req.file) {
      const filename = `office-management/bank-qr-${req.user.office}-${Date.now()}${path.extname(req.file.originalname)}`;

      const fileUrl = await uploadToR2(req.file.buffer, filename, req.file.mimetype);

      req.body.qr = fileUrl;
    }

    const updatedBank = await Bank.findByIdAndUpdate(oldBank._id, req.body, { new: true });

    // Delete old QR only if a new QR was uploaded
    if (req.file && oldQrUrl) {
      await deleteFile(oldQrUrl);
    }

    return res.json(new ApiResponse(200, updatedBank, "Bank Updated Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const deleteBank = asyncHandler(async (req, res) => {
  const bank = await Bank.findOneAndDelete({ _id: req.params.id, office: req.user?.office });
  bank.qr && deleteFile(bank.qr);
  return res.json(new ApiResponse(200, {}, "Bank Deleted Successfully!"));
});

export const listPackages = asyncHandler(async (req, res) => {
  const office = req.user?.office;
  try {
    const allPackages = await Package.find({ office }).sort("-createdAt").lean();
    return res.json(new ApiResponse(200, allPackages, "Package Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

const uploadPackageFile = (file, prefix) =>
  uploadToR2(file.buffer, `office-management/${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${path.extname(file.originalname)}`, file.mimetype);

export const addPackage = asyncHandler(async (req, res) => {
  req.body.edited_by = req.user._id;
  req.body.office = req.user?.office;

  const mainFile = req.files?.image?.[0];
  if (!mainFile) {
    return res.status(400).json(new ApiError(400, "Image required", "Please upload the main image."));
  }

  const uploaded = [];
  try {
    req.body.image = await uploadPackageFile(mainFile, "package");
    uploaded.push(req.body.image);

    const gallery = await Promise.all((req.files?.gallery ?? []).map((f) => uploadPackageFile(f, "package-gallery")));
    uploaded.push(...gallery);

    const data = { ...req.body, ...buildPackageExtras(req.body) };
    if (gallery.length) data.gallery = gallery;

    const newPackage = await Package.create(data);
    return res.status(201).json(new ApiResponse(201, newPackage, "Package Added Successfully!"));
  } catch (error) {
    uploaded.forEach((u) => deleteFromR2(u)); // fail হলে R2-তে অকারণ ফাইল জমবে না
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const editPackage = asyncHandler(async (req, res) => {
  req.body.edited_by = req.user._id;
  req.body.office = req.user?.office;

  const uploaded = [];
  try {
    const oldPackage = await Package.findOne({ _id: req.params.id, office: req.user?.office });
    if (!oldPackage) {
      return res.status(404).json(new ApiError(404, "Not Found", "Package not found"));
    }

    const mainFile = req.files?.image?.[0];
    if (mainFile) {
      req.body.image = await uploadPackageFile(mainFile, "package");
      uploaded.push(req.body.image);
    }

    // form যে পুরনো ছবিগুলো রেখেছে শুধু সেগুলোই থাকবে (অন্য কোনো URL গ্রহণ করা হবে না)
    const oldGallery = oldPackage.gallery ?? [];
    const keep = req.body.existing_gallery !== undefined ? parseJSON(req.body.existing_gallery).filter((u) => oldGallery.includes(u)) : oldGallery;

    const added = await Promise.all((req.files?.gallery ?? []).map((f) => uploadPackageFile(f, "package-gallery")));
    uploaded.push(...added);

    const data = {
      ...req.body,
      ...buildPackageExtras(req.body),
      gallery: [...keep, ...added].slice(0, 12),
    };

    const updated = await Package.findOneAndUpdate({ _id: oldPackage._id, office: req.user?.office }, data, { new: true });

    oldGallery.filter((u) => !data.gallery.includes(u)).forEach((u) => deleteFromR2(u));
    if (mainFile && oldPackage.image) deleteFromR2(oldPackage.image);

    return res.json(new ApiResponse(200, updated, "Package Updated Successfully!"));
  } catch (error) {
    uploaded.forEach((u) => deleteFromR2(u));
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const deletePackage = asyncHandler(async (req, res) => {
  const dpackage = await Package.findOneAndDelete({ _id: req.params.id, office: req.user?.office });
  dpackage?.image && deleteFromR2(dpackage.image);
  return res.json(new ApiResponse(200, {}, "Package Deleted Successfully!"));
});

export const listEnquiries = asyncHandler(async (req, res) => {
  const office = req.user?.office;

  try {
    const allEnquiries = await Enquiry.find({ office }).populate("package", "name price duration").populate("departure", "date departure_time").sort("-updatedAt").lean();
    return res.json(new ApiResponse(200, allEnquiries, "Enquiry Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const updateEnquiry = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const enquiry = await Enquiry.findById(id);

  try {
    enquiry.status = req.body.status;
    enquiry.remarks = req.body.remarks;
    enquiry.save();
    return res.json(new ApiResponse(200, enquiry, "Enquiry Data Updated Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const deleteEnquiry = asyncHandler(async (req, res) => {
  try {
    await Enquiry.findByIdAndDelete(req.params.id);
    return res.json(new ApiResponse(200, {}, "Enquiry Deleted Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const listUseFulLinks = asyncHandler(async (req, res) => {
  try {
    const links = await UsefulLink.find({ office: req.user?.office }).sort("-createdAt").lean();
    return res.json(new ApiResponse(200, links, "Links Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const createUsefulLinks = asyncHandler(async (req, res) => {
  try {
    const newLinks = await UsefulLink.create({ ...req.body, office: req.user?.office });
    return res.status(201).json(new ApiResponse(201, newLinks, "Links Added Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const updateUsefulLinks = asyncHandler(async (req, res) => {
  try {
    const oldLinks = await UsefulLink.findOne({ _id: req.params.id, office: req.user?.office });
    if (!oldLinks) {
      return res.status(404).json(new ApiError(404, "Not Found", "Links not found"));
    }
    const newLinks = await UsefulLink.findOneAndUpdate(oldLinks._id, req.body, { new: true });
    return res.json(new ApiResponse(200, newLinks, "Links Updated Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const deleteUsefulLinks = asyncHandler(async (req, res) => {
  try {
    await UsefulLink.findByIdAndDelete(req.params.id);
    return res.json(new ApiResponse(200, {}, "Links Deleted Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const listCounter = asyncHandler(async (req, res) => {
  try {
    const counters = await Counter.findOne({ office: req.user?.office }).lean();
    return res.json(new ApiResponse(200, counters, "Counter Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const createCounter = asyncHandler(async (req, res) => {
  const { icon, text, value } = req.body;
  const office = req.user?.office;

  try {
    const counter = (await Counter.findOne({ office })) || new Counter({ office, counter: [] });
    counter.counter.push({ icon: icon || undefined, text, value });
    await counter.save();
    return res.status(201).json(new ApiResponse(201, counter, "Counter Created Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const updateCounter = asyncHandler(async (req, res) => {
  try {
    const { counterItemId } = req.params;
    const { icon, text, value } = req.body;

    const update = { "counter.$.text": text, "counter.$.value": value };
    if (icon) update["counter.$.icon"] = icon;

    const updatedCounter = await Counter.findOneAndUpdate({ office: req.user?.office, "counter._id": counterItemId }, { $set: update }, { new: true, runValidators: true });

    if (!updatedCounter) {
      return res.status(404).json(new ApiError(404, "Not Found", "Counter not found"));
    }
    return res.json(new ApiResponse(200, updatedCounter, "Counter Updated Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const deleteCounter = asyncHandler(async (req, res) => {
  try {
    const { counterItemId } = req.params;
    const updatedCounter = await Counter.findOneAndUpdate(
      { office: req.user?.office, "counter._id": counterItemId },
      { $pull: { counter: { _id: counterItemId } } },
      { new: true }
    );

    if (!updatedCounter) {
      return res.status(404).json(new ApiError(404, "Not Found", "Counter not found"));
    }
    return res.json(new ApiResponse(200, updatedCounter, "Counter Deleted Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const addJob = asyncHandler(async (req, res) => {
  try {
    const officeId = req.user?.office;

    if (!officeId) {
      return res.status(400).json(new ApiError(400, "Office not found", "Authenticated user does not have an office assigned."));
    }

    const { office, ...jobBody } = req.body;

    const job = await Job.create({
      ...jobBody,
      office: officeId,
    });

    return res.json(new ApiResponse(201, job, "Job Created Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const jobList = asyncHandler(async (req, res) => {
  try {
    const jobs = await Job.find({
      office: req.user?.office,
    }).sort({ createdAt: -1 });

    return res.json(new ApiResponse(200, jobs, "Job List Fetched Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const singleJob = asyncHandler(async (req, res) => {
  try {
    const { jobId } = req.params;

    const job = await Job.findOne({
      _id: jobId,
      office: req.user?.office,
    });

    if (!job) {
      return res.status(404).json(new ApiResponse(404, "Not Found", "Job not found"));
    }

    return res.json(new ApiResponse(200, job, "Job Details Fetched Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const updateJob = asyncHandler(async (req, res) => {
  try {
    const { jobId } = req.params;

    const updatedJob = await Job.findOneAndUpdate(
      {
        _id: jobId,
        office: req.user?.office,
      },
      req.body,
      { new: true }
    );

    if (!updatedJob) {
      return res.status(404).json(new ApiResponse(404, "Not Found", "Job not found"));
    }

    return res.json(new ApiResponse(200, updatedJob, "Job Updated Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const deleteJob = asyncHandler(async (req, res) => {
  try {
    const { jobId } = req.params;

    const deletedJob = await Job.findOneAndDelete({
      _id: jobId,
      office: req.user?.office,
    });

    if (!deletedJob) {
      return res.status(404).json(new ApiResponse(404, "Not Found", "Job not found"));
    }

    return res.json(new ApiResponse(200, deletedJob, "Job Deleted Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const getAllApplications = asyncHandler(async (req, res) => {
  try {
    const applications = await Recruitment.find({
      office: req.user?.office,
    })
      .populate("jobId", "jobTitle jobType")
      .sort({ createdAt: -1 });

    const formattedApplications = applications.map((app) => ({
      _id: app._id,
      name: app.name,
      contactNo: app.contactNo,
      gender: app.gender,
      experienceInYears: app.experienceInYears,
      education: app.education,
      status: app.status,
      appliedAt: app.createdAt,

      jobTitle: app.jobId?.jobTitle,
      jobType: app.jobId?.jobType,

      // Already full CDN URL saved in DB
      image: app.image || null,
      cv: app.cv || null,
    }));

    return res.json(new ApiResponse(200, formattedApplications, "Applications fetched successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const changeApplicationStatus = asyncHandler(async (req, res) => {
  try {
    const applicationId = req.params?.applicationId || req.params?.id;
    const { status } = req.body;

    if (!applicationId) {
      return res.status(400).json(new ApiError(400, "Bad Request", "Application id is required."));
    }

    const updatedApplication = await Recruitment.findOneAndUpdate(
      {
        _id: applicationId,
        office: req.user?.office,
      },
      { status },
      { new: true }
    );

    if (!updatedApplication) {
      return res.status(404).json(new ApiResponse(404, "Not Found", "Application not found"));
    }

    return res.json(new ApiResponse(200, updatedApplication, "Application status updated successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const deleteApplication = asyncHandler(async (req, res) => {
  try {
    const applicationId = req.params?.applicationId || req.params?.id;

    if (!applicationId) {
      return res.status(400).json(new ApiError(400, "Bad Request", "Application id is required."));
    }

    const deletedApplication = await Recruitment.findOneAndDelete({
      _id: applicationId,
      office: req.user?.office,
    });

    if (!deletedApplication) {
      return res.status(404).json(new ApiResponse(404, "Not Found", "Application not found"));
    }

    return res.json(new ApiResponse(200, deletedApplication, "Application deleted successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

/* ================= FOUNDER ================= */
// multipart form e array pathano jay na, tai JSON string hishebe ashe
const parseJSON = (value, fallback = []) => {
  if (Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

/* ============ PACKAGE EXTRAS ============ */
const buildPackageExtras = (b) => {
  const x = {};
  const has = (k) => b[k] !== undefined;
  const s = (v) => String(v ?? "").trim();
  const num = (v) => (v === "" || v == null || isNaN(Number(v)) ? null : Number(v));
  const strList = (k) => parseJSON(b[k]).map(s).filter(Boolean);
  const objList = (k, fn) => parseJSON(b[k]).map(fn).filter(Boolean);

  if (has("region")) x.region = s(b.region) || undefined;
  if (has("country")) x.country = s(b.country);
  if (has("rating")) x.rating = num(b.rating);
  if (has("reviews_count")) x.reviews_count = num(b.reviews_count) ?? 0;
  if (has("departure_airport")) x.departure_airport = s(b.departure_airport);
  if (has("report_before_hours")) x.report_before_hours = num(b.report_before_hours);

  if (has("highlights")) x.highlights = strList("highlights");
  if (has("inclusions")) x.inclusions = strList("inclusions");
  if (has("exclusions")) x.exclusions = strList("exclusions");

  if (has("itinerary")) x.itinerary = objList("itinerary", (i, idx) => (s(i?.text) ? { day: num(i.day) ?? idx + 1, text: s(i.text) } : null));
  if (has("stops")) x.stops = objList("stops", (p) => (s(p?.name) ? { name: s(p.name), days: s(p.days), lat: num(p.lat), lng: num(p.lng) } : null));
  if (has("addons")) x.addons = objList("addons", (a) => (s(a?.name) && num(a.amount) !== null ? { name: s(a.name), amount: num(a.amount) } : null));
  if (has("cancellation_policy"))
    x.cancellation_policy = objList("cancellation_policy", (c) => (s(c?.label) ? { label: s(c.label), days: s(c.days), percent: num(c.percent) } : null));
  if (has("good_to_know")) x.good_to_know = objList("good_to_know", (g) => (s(g?.title) ? { title: s(g.title), text: s(g.text) } : null));
  if (has("activities")) x.activities = objList("activities", (a) => (s(a?.title) ? { title: s(a.title), text: s(a.text) } : null));

  if (has("hotels"))
    x.hotels = objList("hotels", (h) =>
      s(h?.name)
        ? {
            name: s(h.name),
            stars: Math.min(5, Math.max(1, num(h.stars) ?? 3)),
            per_night: num(h.per_night) ?? 0,
            perks: Array.isArray(h.perks) ? h.perks.map(s).filter(Boolean) : [],
            blurb: s(h.blurb),
            map_url: /^https?:\/\//i.test(s(h.map_url)) ? s(h.map_url) : "", // শুধু http/https link
          }
        : null
    );

  if (has("negotiation")) {
    try {
      const n = typeof b.negotiation === "string" ? JSON.parse(b.negotiation) : b.negotiation;
      x.negotiation = { enabled: !!n?.enabled, floor_percent: num(n?.floor_percent) ?? 0 };
    } catch {}
  }
  return x;
};

export const listFounder = asyncHandler(async (req, res) => {
  try {
    const founder = await Founder.findOne({ office: req.user?.office }).lean();
    return res.json(new ApiResponse(200, founder, "Founder Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const saveFounder = asyncHandler(async (req, res) => {
  try {
    const office = req.user?.office;
    const { name, designation, quote } = req.body;

    if (!name?.trim() || !quote?.trim()) {
      return res.status(400).json(new ApiError(400, "Validation Error", "Name and message are required."));
    }

    const paragraphs = parseJSON(req.body.paragraphs)
      .map((p) => String(p).trim())
      .filter(Boolean);

    const accordions = parseJSON(req.body.accordions)
      .map((a) => ({ title: String(a?.title || "").trim(), text: String(a?.text || "").trim() }))
      .filter((a) => a.title);

    const oldFounder = await Founder.findOne({ office });

    const data = {
      office,
      name: name.trim(),
      designation: designation?.trim() || "Founder",
      quote: quote.trim(),
      paragraphs,
      accordions,
      edited_by: req.user._id,
    };

    if (req.file) {
      const fileName = `office-management/founder-${office}-${Date.now()}${path.extname(req.file.originalname)}`;
      data.image = await uploadToR2(req.file.buffer, fileName, req.file.mimetype);
    }

    let founder;
    if (oldFounder) {
      founder = await Founder.findByIdAndUpdate(oldFounder._id, data, { new: true });
      // notun image upload hole purono ta delete
      if (req.file && oldFounder.image) deleteFromR2(oldFounder.image);
    } else {
      founder = await Founder.create(data);
    }

    return res.status(oldFounder ? 200 : 201).json(new ApiResponse(oldFounder ? 200 : 201, founder, "Founder saved successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const deleteFounder = asyncHandler(async (req, res) => {
  try {
    const founder = await Founder.findOneAndDelete({ office: req.user?.office });
    founder?.image && deleteFromR2(founder.image);
    return res.json(new ApiResponse(200, {}, "Founder Deleted Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

/* ================= STORY VIDEO ================= */
const YOUTUBE_REGEX = /(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/;
const isHttpUrl = (v) => /^https?:\/\/\S+$/i.test(v);

export const listStoryVideo = asyncHandler(async (req, res) => {
  try {
    const story = await StoryVideo.findOne({ office: req.user?.office }).lean();
    return res.json(new ApiResponse(200, story, "Story Video Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const saveStoryVideo = asyncHandler(async (req, res) => {
  try {
    const office = req.user?.office;
    const { youtube_url, channel_url, kicker, title, text, points } = req.body;

    const ytUrl = String(youtube_url || "").trim();
    const chUrl = String(channel_url || "").trim();

    if (!YOUTUBE_REGEX.test(ytUrl)) {
      return res.status(400).json(new ApiError(400, "Validation Error", "Please enter a valid YouTube video URL."));
    }
    if (chUrl && !isHttpUrl(chUrl)) {
      return res.status(400).json(new ApiError(400, "Validation Error", "Channel URL must start with http:// or https://"));
    }

    const data = {
      office,
      youtube_url: ytUrl,
      channel_url: chUrl,
      kicker: kicker?.trim() || "Our Story",
      title: title?.trim() || "See our work in action",
      text: text?.trim() || "",
      points: (Array.isArray(points) ? points : []).map((p) => String(p).trim()).filter(Boolean),
      edited_by: req.user._id,
    };

    const old = await StoryVideo.findOne({ office });
    const story = old ? await StoryVideo.findByIdAndUpdate(old._id, data, { new: true }) : await StoryVideo.create(data);

    return res.status(old ? 200 : 201).json(new ApiResponse(old ? 200 : 201, story, "Story Video saved successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const deleteStoryVideo = asyncHandler(async (req, res) => {
  try {
    await StoryVideo.findOneAndDelete({ office: req.user?.office });
    return res.json(new ApiResponse(200, {}, "Story Video Deleted Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

/* ================= DEPARTURES ================= */
export const listDepartures = asyncHandler(async (req, res) => {
  try {
    const rows = await Departure.find({ office: req.user?.office }).populate("package", "name duration price").sort({ date: 1 }).lean();
    return res.json(new ApiResponse(200, rows, "Departure Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

const departureBody = (b) => ({
  package: b.package,
  date: b.date,
  departure_time: b.departure_time?.trim(),
  report_time: b.report_time?.trim(),
  seats_total: Number(b.seats_total),
  seats_booked: Number(b.seats_booked) || 0,
  season: b.season || "shoulder",
  price: b.price === "" || b.price == null ? undefined : Number(b.price),
  is_active: b.is_active ?? true,
});

export const addDeparture = asyncHandler(async (req, res) => {
  try {
    const data = departureBody(req.body);
    if (!mongoose.isValidObjectId(data.package) || !data.date || !(data.seats_total >= 0)) {
      return res.status(400).json(new ApiError(400, "Validation Error", "Package, date and seats are required."));
    }
    const pkg = await Package.exists({ _id: data.package, office: req.user?.office });
    if (!pkg) return res.status(404).json(new ApiError(404, "Not Found", "Package not found."));

    const dep = await Departure.create({ ...data, office: req.user?.office, edited_by: req.user._id });
    return res.status(201).json(new ApiResponse(201, dep, "Departure Added Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const updateDeparture = asyncHandler(async (req, res) => {
  try {
    const data = departureBody(req.body);
    const dep = await Departure.findOneAndUpdate({ _id: req.params.id, office: req.user?.office }, { ...data, edited_by: req.user._id }, { new: true });
    if (!dep) return res.status(404).json(new ApiError(404, "Not Found", "Departure not found"));
    return res.json(new ApiResponse(200, dep, "Departure Updated Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const deleteDeparture = asyncHandler(async (req, res) => {
  try {
    await Departure.findOneAndDelete({ _id: req.params.id, office: req.user?.office });
    return res.json(new ApiResponse(200, {}, "Departure Deleted Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

/* ================= PANCHAYAT DETAILS ================= */
const PANCHAYAT_FIELDS = [
  "address",
  "block",
  "district",
  "state",
  "pin_code",
  "gp_code",
  "total_area",
  "established",
  "main_occupation",
  "office_hours",
  "pradhan_name",
  "pradhan_mobile",
  "upa_pradhan_name",
  "upa_pradhan_mobile",
  "secretary_name",
  "secretary_mobile",
];
const PANCHAYAT_IMAGES = ["pradhan_image", "upa_pradhan_image", "secretary_image"];

export const updatePanchayatDetails = asyncHandler(async (req, res) => {
  const fail = (code, message) => res.status(code).json(new ApiError(code, message, message));
  const uploaded = [];

  try {
    const office = await Office.findOne({ _id: req.user?.office, is_active: true }).lean();
    if (!office) return fail(404, "Office not found.");

    const data = { edited_by: req.user._id };
    for (const key of PANCHAYAT_FIELDS) {
      if (req.body[key] !== undefined) data[key] = String(req.body[key]).trim();
    }
    if (!data.address) delete data.address; // address required, tai faka hole purono ta thakbe

    const badMobile = ["pradhan_mobile", "upa_pradhan_mobile", "secretary_mobile"].some((k) => data[k] && !/^\d{10}$/.test(data[k]));
    if (badMobile) return fail(400, "Mobile number must be 10 digits.");
    if (data.pin_code && !/^\d{6}$/.test(data.pin_code)) return fail(400, "PIN code must be 6 digits.");

    for (const key of PANCHAYAT_IMAGES) {
      const file = req.files?.[key]?.[0];
      if (!file) continue;
      const name = `office-management/${key}-${office._id}-${Date.now()}${path.extname(file.originalname)}`;
      data[key] = await uploadToR2(file.buffer, name, file.mimetype);
      uploaded.push(key);
    }

    const updated = await Office.findByIdAndUpdate(office._id, data, { new: true, runValidators: true });
    uploaded.forEach((key) => office[key] && deleteFromR2(office[key]));

    return res.json(new ApiResponse(200, updated, "Panchayat details updated!"));
  } catch (error) {
    return fail(500, error.message);
  }
});
