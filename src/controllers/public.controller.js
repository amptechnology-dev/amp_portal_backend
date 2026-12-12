import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ApiError } from "../utils/ApiError.js";
import { Gallery } from "../models/gallery.model.js";
import { AboutUs } from "../models/about_us.model.js";
import { Service } from "../models/service.model.js";
import { Staff } from "../models/staff.model.js";
import { Office } from "../models/office.model.js";
import { Notice } from "../models/notice.model.js";
import { Faq } from "../models/faq.model.js";
import { CantactUs } from "../models/contact_us.model.js";
import { Ads } from "../models/ads.model.js";
import { Social } from "../models/social.model.js";
import { Grievance } from "../models/grievance.model.js";
import { Activity } from "../models/activity.model.js";
import { People } from "../models/people.model.js";
import { VideoGallery } from "../models/video_gallery.model.js";
import { Enquiry } from "../models/enquiry.model.js";
import { Package } from "../models/package.model.js";
import { Bank } from "../models/bank.model.js";
import { Heading } from "../models/heading.model.js";
import { UsefulLink } from "../models/usefullink.model.js";
import { Counter } from "../models/counter.model.js";
import { Job } from "../models/job.model.js";
import { Recruitment } from "../models/recruitment.model.js";
import deleteFile from "../utils/DeleteFile.js";
import { uploadToR2, deleteFromR2 } from "../utils/r2Uploader.js";
import path from "path";
import { Founder } from "../models/founder.model.js";
import { StoryVideo } from "../models/storyVideo.model.js";
import mongoose from "mongoose";
import { Departure } from "../models/departure.model.js";
import { Minister } from "../models/minister.model.js";

export const getGallery = async (req, res) => {
  try {
    const office = req.office?._id ?? req.headers["office-id"]; // CHECK
    if (!mongoose.isValidObjectId(office)) {
      return res.status(400).json({ success: false, message: "Invalid office" });
    }
    const data = await Gallery.find({ office, is_active: true })
      .select("category description image createdAt")
      .sort({ createdAt: -1 })
      .lean();
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("getGallery:", error);
    return res.status(500).json({ success: false, message: "Failed to fetch gallery" });
  }
};

export const getAbout = asyncHandler(async (req, res) => {
  try {
    const about = await AboutUs.findOne({ office: req.office._id, is_active: true });
    return res.json(new ApiResponse(200, about, "About data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const getSocials = asyncHandler(async (req, res) => {
  try {
    const service = await Social.find({ office: req.office._id });
    return res.json(new ApiResponse(200, service, "Socials Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const getService = asyncHandler(async (req, res) => {
  const { id } = req.query;

  try {
    if (id) {
      const service = await Service.find({ _id: id, office: req.office._id, is_active: true });
      return res.json(new ApiResponse(200, service, "Service Data fetched."));
    }

    const service = await Service.find({ office: req.office._id, is_active: true }).sort({ createdAt: -1 });
    return res.json(new ApiResponse(200, service, "Service Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const getStaff = asyncHandler(async (req, res) => {
  const { id } = req.query;

  try {
    if (id) {
      const staff = await Staff.find({ _id: id, office: req.office._id }).populate("category");
      return res.json(new ApiResponse(200, staff, "Staff Data fetched."));
    }
    const staff = await Staff.find({ office: req.office._id }).populate("category", "name -_id").lean();
    return res.json(new ApiResponse(200, staff, "Staff Data fetched."));
  } catch (error) {
    return res.json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const getOfficeDetails = asyncHandler(async (req, res) => {
  const officeId = req.office;

  try {
    const office = await Office.findById(officeId).select("-_id -is_active -edited_by -__v -createdAt -updatedAt");
    return res.json(new ApiResponse(200, office, "Office Data fetched."));
  } catch (error) {
    return res.json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const getNotice = asyncHandler(async (req, res) => {
  const { id, type } = req.query;

  try {
    const officeId = req.office?._id || req.office;

    if (id) {
      if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json(new ApiError(400, "Bad Request", "Invalid notice id."));
      }
      const notice = await Notice.find({ _id: id, office: officeId })
        .select("-office -edited_by -__v")
        .lean();
      return res.json(new ApiResponse(200, notice, "Notice Data fetched."));
    }

    const now = new Date();
    const filter = {
      office: officeId,
      start_date: { $lte: now },
      expiry_date: { $gte: now },
    };

    if (type) {
      if (!Notice.schema.path("type").enumValues.includes(type)) {
        return res.status(400).json(new ApiError(400, "Bad Request", "Invalid notice type."));
      }
      filter.type = type;
    }

    const notice = await Notice.find(filter)
      .select("-office -edited_by -__v")
      .sort({ start_date: -1 })
      .lean();

    return res.json(new ApiResponse(200, notice, "Notice Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const getFaq = asyncHandler(async (req, res) => {
  try {
    const faq = await Faq.find({ office: req.office });
    return res.json(new ApiResponse(200, faq, "Faq Data fetched."));
  } catch (error) {
    return res.json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const postContactUs = asyncHandler(async (req, res) => {
  const { name, email, phone, message } = req.body;

  try {
    const contactUs = await CantactUs.create({ office: req.office, name, email, phone, message });
    return res.status(201).json(new ApiResponse(201, contactUs, "Contact Us Data Added Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const getAds = asyncHandler(async (req, res) => {
  try {
    const ads = await Ads.find({ office: req.office }).select("-office").sort("-createdAt").lean();
    return res.json(new ApiResponse(200, ads, "Ads Data fetched."));
  } catch (error) {
    return res.json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const postGrievance = asyncHandler(async (req, res) => {
  const { name, email, phone, location, message } = req.body;

  try {
    const grievance = await Grievance.create({ office: req.office, name, email, phone, location, message, file: req.file?.path });
    return res.status(201).json(new ApiResponse(201, grievance, "Grievance Data Added Successfully!"));
  } catch (error) {
    req.file && deleteFile(req.file?.path);
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const getActivity = asyncHandler(async (req, res) => {
  try {
    const activity = await Activity.find({ office: req.office }).select("-office").sort("-createdAt").lean();
    return res.json(new ApiResponse(200, activity, "Activity Data fetched."));
  } catch (error) {
    return res.json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const getPeople = asyncHandler(async (req, res) => {
  try {
    const people = await People.find({ office: req.office }).select("-office").sort("-createdAt").lean();
    return res.json(new ApiResponse(200, people, "People Data fetched."));
  } catch (error) {
    return res.json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const getVideos = asyncHandler(async (req, res) => {
  try {
    const videos = await VideoGallery.find({ office: req.office }).select("-office").sort("-createdAt").lean();
    return res.json(new ApiResponse(200, videos, "Videos Data fetched."));
  } catch (error) {
    return res.json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const postEnquiry = asyncHandler(async (req, res) => {
  try {
    const { office, status, remarks, estimated_total, offered_price, ...body } = req.body;

    const person = Math.max(1, Math.min(12, Number(body.person) || 1));

    if (body.departDate && isNaN(new Date(body.departDate).getTime())) {
      return res.status(400).json(new ApiError(400, "Invalid date", "Travel date is not valid."));
    }

    let pkg = null;
    let dep = null;

    if (mongoose.isValidObjectId(body.package)) {
      pkg = await Package.findOne({ _id: body.package, office: req.office }).select("price").lean();
    }
    if (mongoose.isValidObjectId(body.departure)) {
      dep = await Departure.findOne({ _id: body.departure, office: req.office, is_active: true })
        .select("price package seats_total seats_booked")
        .lean();
      if (!dep || (pkg && String(dep.package) !== String(body.package))) {
        return res.status(400).json(new ApiError(400, "Invalid departure", "Departure does not belong to this package."));
      }
      if (dep.seats_total - dep.seats_booked < person) {
        return res.status(400).json(new ApiError(400, "Seats unavailable", "Not enough seats left on this departure."));
      }
    }

    const unit = dep?.price ?? pkg?.price;
    const offered = Number(offered_price);

    const enquiry = await Enquiry.create({
      ...body,
      person,
      departure: dep?._id, 
      estimated_total: unit != null ? unit * person : undefined,
      ...(offered > 0 ? { offered_price: offered } : {}),
      office: req.office,
    });
    return res.status(201).json(new ApiResponse(201, enquiry, "Enquiry Data Added Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const getPackage = asyncHandler(async (req, res) => {
  try {
    const { id, region, country } = req.query;
    const filter = { office: req.office };
    if (id && mongoose.isValidObjectId(id)) filter._id = id;
    if (region) filter.region = region;
    if (country) filter.country = country;

    const packageData = await Package.find(filter).select("-office -negotiation.floor_percent").sort("-createdAt").lean();
    return res.json(new ApiResponse(200, packageData, "Package Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiResponse(500, "Internal Server Error", error.message));
  }
});

export const getBank = asyncHandler(async (req, res) => {
  try {
    const banks = await Bank.find({ office: req.office }).select("-office").sort("-createdAt").lean();
    return res.json(new ApiResponse(200, banks, "Bank Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiResponse(500, "Internal Server Error", error.message));
  }
});

export const getHeadings = asyncHandler(async (req, res) => {
  try {
    const headings = await Heading.findOne({ office: req.office }).select("-office").lean();
    return res.json(new ApiResponse(200, headings, "Headings Data fetched."));
  } catch (error) {}
});

export const getUsefulLinks = asyncHandler(async (req, res) => {
  try {
    const usefulLinks = await UsefulLink.find({ office: req.office }).select("-office").sort("-createdAt").lean();
    return res.json(new ApiResponse(200, usefulLinks, "Useful Links Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiResponse(500, "Internal Server Error", error.message));
  }
});

export const getCounter = asyncHandler(async (req, res) => {
  try {
    const counter = await Counter.findOne({ office: req.office }).select("-office").lean();
    return res.json(new ApiResponse(200, counter, "Counter Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiResponse(500, "Internal Server Error", error.message));
  }
});

export const jobList = asyncHandler(async (req, res) => {
  try {
    const jobs = await Job.find({ isActive: true }).sort({ createdAt: -1 });
    return res.json(new ApiResponse(200, jobs, "Job List Fetched Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const postRecruitment = asyncHandler(async (req, res) => {
  const { jobId, name, dob, contactNo, gender, religion, address, experienceInYears, previousCompanyName, education, previousSalary } = req.body;

  try {
    let imageUrl = null;
    let cvUrl = null;

    // IMAGE UPLOAD
    if (req.files?.image?.[0]) {
      const image = req.files.image[0];

      const fileName = `office-management/recruitment/image-${Date.now()}${path.extname(image.originalname)}`;

      imageUrl = await uploadToR2(image.buffer, fileName, image.mimetype);
    }

    // CV UPLOAD
    if (req.files?.cv?.[0]) {
      const cv = req.files.cv[0];

      const fileName = `office-management/recruitment/cv-${Date.now()}${path.extname(cv.originalname)}`;

      cvUrl = await uploadToR2(cv.buffer, fileName, cv.mimetype);
    }

    const recruitment = await Recruitment.create({
      office: req.office,
      jobId,
      name,
      dob,
      contactNo,
      gender,
      religion,
      address,
      experienceInYears,
      previousCompanyName,
      education,
      previousSalary,
      image: imageUrl,
      cv: cvUrl,
    });

    return res.status(201).json(new ApiResponse(201, recruitment, "Recruitment Data Added Successfully!"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const getFounder = asyncHandler(async (req, res) => {
  try {
    const officeId = req.office?._id || req.office;
    const founder = await Founder.findOne({ office: officeId, is_active: true }).select("-office -edited_by -__v").lean();
    return res.json(new ApiResponse(200, founder, "Founder Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const getStoryVideo = asyncHandler(async (req, res) => {
  try {
    const officeId = req.office?._id || req.office;
    const story = await StoryVideo.findOne({ office: officeId, is_active: true }).select("-office -edited_by -__v").lean();
    return res.json(new ApiResponse(200, story, "Story Video Data fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const getDepartures = asyncHandler(async (req, res) => {
  try {
    const officeId = req.office?._id || req.office;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const filter = { office: officeId, is_active: true, date: { $gte: today } };
    if (req.query.package && mongoose.isValidObjectId(req.query.package)) {
      filter.package = req.query.package;
    }

    const rows = await Departure.find(filter).sort({ date: 1 }).populate("package", "name place country duration price region").lean();

    const data = rows
      .filter((d) => d.package)
      .map(({ seats_total, seats_booked, price, office, edited_by, __v, ...d }) => ({
        ...d,
        seats_left: Math.max(0, seats_total - seats_booked),
        price: price ?? d.package.price,
      }));

    return res.json(new ApiResponse(200, data, "Departures fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const negotiate = asyncHandler(async (req, res) => {
  try {
    const { packageId, travellers = 1, addons = [], offer, round = 1 } = req.body;
    if (!mongoose.isValidObjectId(packageId)) {
      return res.status(400).json(new ApiError(400, "Bad Request", "Invalid package."));
    }
    const pkg = await Package.findOne({ _id: packageId, office: req.office }).lean();
    if (!pkg?.negotiation?.enabled) {
      return res.status(400).json(new ApiError(400, "Not Available", "Negotiation is not enabled."));
    }

    const pax = Math.max(1, Number(travellers) || 1);
    const addonSum = (pkg.addons || []).filter((a) => addons.includes(a.name)).reduce((sum, a) => sum + a.amount, 0);
    const list = (pkg.price + addonSum) * pax;
    const floor = Math.round((list * (pkg.negotiation.floor_percent || 100)) / 100);

    const r = Math.min(3, Math.max(1, Number(round) || 1));
    const gap = list - floor;
    const threshold = (n) => Math.round(floor + gap * [0.6, 0.3, 0][n - 1]); // round joto barbe, kom charge
    const ask = Math.ceil(threshold(r) / 100) * 100;

    if (Number(offer) >= threshold(r)) {
      return res.json(new ApiResponse(200, { status: "accepted", price: Number(offer) }, "Deal!"));
    }
    if (r < 3) {
      return res.json(new ApiResponse(200, { status: "counter", price: ask, round: r + 1 }, "Counter offer"));
    }
    return res.json(new ApiResponse(200, { status: "rejected", price: floor }, "Final offer"));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});

export const getMinisters = asyncHandler(async (req, res) => {
  try {
    const officeId = req.office?._id || req.office;
    const ministers = await Minister.find({ office: officeId, is_active: true })
      .select("name role image facts order")
      .sort({ order: 1, createdAt: 1 })
      .lean();
    return res.json(new ApiResponse(200, ministers, "Ministers fetched."));
  } catch (error) {
    return res.status(500).json(new ApiError(500, "Internal Server Error", error.message));
  }
});
