import Notification from "../models/notification.model.js";


export const getNotifications = async (req, res) => {
    try {
        const userId = req.user._id;

        const notification = await Notification.find({ to: userId })
            .sort({ createdAt: -1 })
            .populate({ path: "from", select: "username, profileImg" });

        await Notification.updateMany({ to: userId }, { read: true });

        return res.status(200).json(notification);

    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}

export const deleteNotification = async (req, res) => {
    try {
        const userId = req.user._id;

        await Notification.deleteMany({ to: userId });

        return res.status(200).json({ message: "Notification deleted successfully" });

    } catch (error) {
        return res.status(500).json({ error: error.message });

    }
}