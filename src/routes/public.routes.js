import { Router } from "express";
import * as publicController from "../controllers/public.controller.js";
import { upload as pdfUpload } from "../middlewares/pdfUpload.middleware.js";
import { upload as shareupload } from "../middlewares/sharedMulter.js";
import { createPublicMasterDataController } from "../controllers/publicMasterData.controller.js";
import { Village } from "../models/village.model.js";
import { PostOfficeMaster } from "../models/postOfficeMaster.model.js";
import { PoliceStation } from "../models/policeStation.model.js";
import { SansadMaster } from "../models/sansadMaster.model.js";
import { DocumentType } from "../models/documentType.model.js";
import { MouzaMaster } from "../models/mouzaMaster.model.js";
import * as dev from "../controllers/development.controller.js";
import { getArea } from "../controllers/area.controller.js";
import { listPanchayatServices } from "../controllers/panchayatService.controller.js";
import { listSchemes } from "../controllers/scheme.controller.js";

const router = Router();
router.route("/ping").get((req, res) => {
  let start = Date.now();
  res.send("Pong " + (Date.now() - start) + "ms");
});
const registerPublicMaster = (path, Model, label) => {
  const c = createPublicMasterDataController(Model, label);
  router.route(`/${path}`).get(c.list);
};
router.route("/officeData").get(publicController.getOfficeDetails);
router.route("/social").get(publicController.getSocials);
router.route("/gallery").get(publicController.getGallery);
router.route("/about").get(publicController.getAbout);
router.route("/service").get(publicController.getService);
router.route("/staff").get(publicController.getStaff);
router.route("/notice").get(publicController.getNotice);
router.route("/faq").get(publicController.getFaq);
router.route("/contact-us").post(publicController.postContactUs);
router.route("/ads").get(publicController.getAds);
router.route("/grievance").post(pdfUpload.single("file"), publicController.postGrievance);
router.route("/activity").get(publicController.getActivity);
router.route("/people").get(publicController.getPeople);
router.route("/video-gallery").get(publicController.getVideos);
router.route("/enquiry").post(publicController.postEnquiry);
router.route("/package").get(publicController.getPackage);
router.route("/departures").get(publicController.getDepartures);
router.route("/negotiate").post(publicController.negotiate);
router.route("/bank").get(publicController.getBank);
router.route("/headings").get(publicController.getHeadings);
router.route("/useful_links").get(publicController.getUsefulLinks);
router.route("/counter").get(publicController.getCounter);
router.route("/jobs").get(publicController.jobList);
router.route("/recruitment").post(
  shareupload.fields([
    { name: "cv", maxCount: 1 },
    { name: "image", maxCount: 1 },
  ]),
  publicController.postRecruitment
);
router.route("/founder").get(publicController.getFounder);
router.route("/minister").get(publicController.getMinisters);
router.route("/development").get(dev.listDevelopments);
router.route("/plan").get(dev.getPlan);
router.route("/area").get(getArea);
router.route("/panchayat_service").get(listPanchayatServices);
router.route("/scheme").get(listSchemes);
router.route("/story_video").get(publicController.getStoryVideo);
registerPublicMaster("village", Village, "Village");
registerPublicMaster("post_office", PostOfficeMaster, "Post Office");
registerPublicMaster("police_station", PoliceStation, "Police Station");
registerPublicMaster("sansad", SansadMaster, "Sansad");
registerPublicMaster("id_type", DocumentType, "Document Type");
registerPublicMaster("mouza", MouzaMaster, "Mouza");

export default router;
