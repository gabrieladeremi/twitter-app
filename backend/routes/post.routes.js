import express from 'express';

import { protectRoute } from '../middleware/protectRoute.js';
import {
    commentOnPost,
    createPost,
    deletePost,
    getAllPosts,
    getFollowingPosts,
    getLikedPosts,
    getUserPosts,
    likeAnUnlikePost
} from '../controllers/post.controller.js';

const router = express.Router();

router.get("/", protectRoute, getAllPosts);

router.post("/", protectRoute, createPost);

router.delete("/:id", protectRoute, deletePost);

router.post("/comment/:id", protectRoute, commentOnPost);

router.post("/like/:id", protectRoute, likeAnUnlikePost);

router.get("/likes/:id", protectRoute, getLikedPosts);

router.get("/followings", protectRoute, getFollowingPosts);

router.get("/user/:username", protectRoute, getUserPosts)

export default router;