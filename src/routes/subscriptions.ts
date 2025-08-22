import { Router } from "express";
import { requireAuth } from "../middleware/auth";
import { listSubscriptions, getSubscription, createSubscription, updateSubscription, deleteSubscription } from "../controllers/subscriptionController";

const router = Router();

router.use(requireAuth);

router.get("/", listSubscriptions);
router.get("/:id", getSubscription);
router.post("/", createSubscription);
router.put("/:id", updateSubscription);
router.delete("/:id", deleteSubscription);

export default router;
