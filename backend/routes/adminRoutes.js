import express from "express";
import { listMembers, updateMember } from "../controllers/adminController.js";
import { loadAccount, requireAdmin } from "../middleware/accountMiddleware.js";
import { protectRoute } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protectRoute, loadAccount, requireAdmin);
router.get("/members", listMembers);
router.patch("/members/:id", updateMember);

export default router;
