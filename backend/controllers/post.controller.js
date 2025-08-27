import User from '../models/user.model.js';
import Post from '../models/post.model.js';
import Notification from '../models/notification.model.js';


import { v2 as cloudinary } from 'cloudinary';

export const getAllPosts = async (req, res) => {
    try {
        const posts = await Post.find()
        .sort({ createdAt: -1 })
        .populate({
            path: "user",
            select: "-password"
        })
        .populate({
            path: "comments.user",
            select: "-password"
        });

        if (posts.length === 0) return res.status(200).json([]);

        return res.status(200).json(posts);
        
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}

export const createPost = async (req, res) => {
    let { text, img } = req.body;
    
    try {
        if (!text && !img) {
            return res.status(400).json({ message: "Post must have text or image" });
        }

        if (img) {
            const uploadedResponse = await cloudinary.uploader.upload(img)

            img = uploadedResponse.secure_url;
        }

        const newPost = new Post({
            text,
            img,
            user: req.user._id.toString()
        })

        await newPost.save();

        return res.status(201).json({ message: "Post created successfully", data: newPost });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}

export const deletePost = async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);

        if (!post) {
            return res.status(404).json({ error: "Post not found" });
        }        

        if (post.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ error: "You are not authorized to delete this post" });
        }

        if (post.img) {
            const imgId = post.img.split("/").pop().split(".")[0];

            await cloudinary.uploader.destroy(imgId);
        }

        await Post.findByIdAndDelete(req.params.id);

        return res.status(200).json({ message: " Post deleted successfully" });

    } catch (error) {
        return res.status(500).json({ errors: "Internal server error" });
    }
}

export const commentOnPost = async (req, res) => {
    try {
        const { text } = req.body;

        const postId = req.params.id;

        const userId = req.user._id;

        if (!text) return res.status(400).json({ error: "Text field is required" });

        const post = await Post.findById(postId);

        if (!post) return res.status(404).json({ error: "Post not found" });

        const comment = { user: userId, text };

        post.comments.push(comment);

        await post.save();

        return res.status(200).json(post);

    } catch (error) {
        return res.status(500).json({ error: error.message });
        
    }
}

export const likeAnUnlikePost = async (req, res) => {
    try {
        const postId = req.params.id;

        const userId = req.user._id;

        const post = await Post.findById(postId);

        if (!post) return res.status(404).json({ error: "Post not found" });

        const userLikePost = post.likes.includes(userId);

        if (userLikePost) {
            await Post.updateOne({ _id: postId }, { $pull: { likes: userId } });

            await User.updateOne({ _id: userId }, { $pull: { likedPosts: postId } });

            const updatedLikes = post.likes.filter((id) => id.toString() !== userId.toString());
            
            return res.status(200).json(updatedLikes);

        } else {
            post.likes.push(userId);

            await  User.updateOne({ _id: userId }, { $push: { likedPosts: postId } })

            await post.save();

            const notification = new Notification({
                type: 'like',
                from: userId,
                to: post.user

            });

            await notification.save();

            const updatedLikes = post.likes;

            return res.status(200).json(updatedLikes);   
        }
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}

export const getLikedPosts = async (req, res) => {
    try {
        const userId = req.params.id;

        const user = await User.findById(userId);

        if (!user) return res.status(404).json({ error: 'User not found' });

        const likedPosts = await Post.find({ _id: { $in: user.likedPosts } })
        .populate({
            path: "user",
            select: "-password"
        })
        .populate({
            path: "comments.user",
            select: "-password"
        });

        return res.status(200).json(likedPosts);

    } catch (error) {
        return res.status(500).json({ error: error.message})
    }
}

export const getFollowingPosts = async (req, res) => {
    try {
        const userId = req.user._id;

        const user = await User.findById(userId);

        if (!user) return res.status(404).json({ error: "User not found" });

        const following = user.followings;

        const feedPosts = await Post.find({ user: { $in: following } })
        .sort({ createdAt: -1 })
        .populate({
            path: 'user',
            select: '-password'
        })
        .populate({
            path: 'comments.user',
            select: '-password'
        });
        
        return res.status(200).json(feedPosts);
    } catch (error) {
        return res.status(500).json({ error: error.message });

    }
}

export const getUserPosts = async (req, res) => {
    try {
        const username = req.params.username;

        const user = await User.findOne({ username });

        if (!user) return res.status(404).json({ error: "User not found" });

        const posts = await Post.find({ user: user._id })
        .sort({ createdAt: -1 })
        .populate({
            path: 'user',
            select: '-password'
        })
        .populate({
            path: 'comments.user',
            select: '-password'
        });
        
        return res.status(200).json(posts);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}