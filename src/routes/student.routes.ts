// src/routes/student.routes.ts
import { Router } from "express";
import { getData, putData, updatePassword } from "../controllers/student.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { permit } from "../middlewares/rbac.middleware";

const router = Router();

router.use(authenticate, permit(["student"]));
router.get("/data", getData);
router.put("/data", putData);
router.put("/password", updatePassword);

export default router;
