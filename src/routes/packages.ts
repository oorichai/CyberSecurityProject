import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { listPackages, getPackage, createPackage, updatePackage, deletePackage } from "../controllers/packageController";

const router = Router();

router.use(requireAuth);

router.get("/", listPackages);
router.get("/:id", getPackage);
router.post("/", createPackage);
router.put("/:id", updatePackage);
router.delete("/:id", deletePackage);

export default router;
