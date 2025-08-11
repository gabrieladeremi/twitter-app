import express from 'express';

import { protectRoute } from '../middleware/protectRoute.js';
import { followAndUnfollowUser, getSuggestedUsers, getUserProfile, updateUserProfile } from '../controllers/user.controller.js';

const router = express.Router();

router.get("/profile/:username", protectRoute, getUserProfile);

router.get("/suggested", protectRoute, getSuggestedUsers);

router.post("/follow/:id", protectRoute, followAndUnfollowUser);

router.put("/update", protectRoute, updateUserProfile);

export default router;