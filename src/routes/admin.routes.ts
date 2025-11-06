// src/routes/admin.routes.ts
import { Router } from "express";
import * as adminCtrl from "../controllers/admin.controller";
import { authenticate } from "../middlewares/auth.middleware";
import { permit } from "../middlewares/rbac.middleware";

const router = Router();
router.use(authenticate, permit(["admin"]));

router.get("/users", adminCtrl.getUsers);
router.post("/users", adminCtrl.createUserByAdmin);
router.put("/users/:userId", adminCtrl.updateUserByAdmin);
router.delete("/users/:userId", adminCtrl.deleteUserByAdmin);
router.post("/users/:userId/reset-password", adminCtrl.resetPasswordByAdmin);

router.get("/settings", adminCtrl.getSettings);
router.put("/settings", adminCtrl.updateSettings);

router.get("/events/logins", adminCtrl.getLoginEvents);
router.get("/events/registrations", adminCtrl.getRegistrationEvents);

export default router;
