import { v2 as cloudinary } from 'cloudinary';


import Notification from '../models/notification.model.js';
import User from '../models/user.model.js';

export const getUserProfile = async (req, res) => {
    const { username } = req.params;
    
    try {
        const user = await User.findOne({ username }).select("-password");

        if (!user) return res.status(404).json({ error: "User not found" });

        res.status(200).json(user);

    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}

export const followAndUnfollowUser = async (req, res) => {
    try {
        const { id } = req.params;        

        if (id === req.user._id.toString()) {
            return res.status(400).json({ error: "You cannot follow or unfollow yourself" });
        }

        const userToModify = await User.findById(id);
        const currentUser = await User.findById(req.user._id);        

        if (!userToModify || !currentUser) {
            return res.status(400).json({ error: "User not found" });
        }

        if (currentUser.following.includes(id)) {
            await User.findByIdAndUpdate(id, { $pull: { followers: req.user._id } });

            await User.findByIdAndUpdate(req.user._id, { $pull: { following: id } });

            return res.status(200).json({ message: "User unfollowed successfully" });
        } else {
            await User.findByIdAndUpdate(id, { $push: { followers: req.user._id } });

            await User.findByIdAndUpdate(req.user._id, { $push: { following: id } });

            const notification = new Notification({
                type: 'follow',
                from: req.user._id,
                to: userToModify._id
            });

            await notification.save();

            return res.status(200).json({ message: "User followed successfully" });
        }

        
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}

export const getSuggestedUsers = async (req, res) => {
    const currentUserId = req.user._id;

    try {
        const usersFollowedByMe = await User.findById(currentUserId).select('following');

        const users = await User.aggregate([
            {
                $match: {
                    _id: { $ne: currentUserId },
                },
            },
            { $sample: { size: 10 } },
        ]);

        const filterFollowedUser = users.filter((user) => !usersFollowedByMe.following.includes(user._id));

        const suggestedUsers = filterFollowedUser.slice(0, 4);

        suggestedUsers.forEach((user) => user.password = null);

        return res.status(200).json(suggestedUsers);
        
    } catch (error) {
        console.log("Error in getSuggestedUser: ", error.message);
        res.status(500).json({ error: error.message });
        
    }
};

export const updateUserProfile = async (req, res) => {
    let { fullName, email, username, bio, link } = req.body;

    let { profileImg, coverImg } = req.body;

    const userId = req.user._id;

    try {
        const user = await User.findById(userId);

        if (!user) return res.status(404).json({ message: "User not found" });

        if (profileImg) {
            if (user.profileImg) {
                await cloudinary.uploader.destroy(user.profileImg.split("/").pop().split(".")[0]);
            }

            const response = await cloudinary.uploader.upload(profileImg);

            profileImg = response.secure_url;
        }

        if (coverImg) {
            if (user.coverImg) {
                await cloudinary.uploader.destroy(user.coverImg.split("/").pop().split(".")[0]);
            }

            const response = await cloudinary.uploader.upload(coverImg);

            coverImg = response.secure_url;
        }

        user.fullName = fullName || user.fullName;
        user.email = email || user.email;
        user.username = username || user.username;
        user.bio = bio || user.bio;
        user.link = link || user.link;
        user.profileImg = profileImg || user.profileImg;
        user.coverImg = coverImg || user.profileImg;

        await user.save();

        user.password = null;

        return res.status(200).json(user);

    } catch (error) {
        console.log("Error in updateUser: ", error.message);
        return res.status(500).json({ error: error.message });
    }
}