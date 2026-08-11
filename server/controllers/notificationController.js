const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/apiError');
const { sendSuccess } = require('../utils/apiResponse');
const { Notification } = require('../models');

// @desc  List notifications for logged-in user
// @route GET /api/notifications
const listNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(100);
  const unreadCount = await Notification.countDocuments({ user: req.user._id, isRead: false });
  sendSuccess(res, 200, 'Notifications fetched.', { notifications, unreadCount });
});

// @desc  Mark one notification as read
// @route PUT /api/notifications/:id/read
const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { isRead: true },
    { new: true }
  );
  if (!notification) throw new ApiError(404, 'Notification not found.');
  sendSuccess(res, 200, 'Notification marked as read.', { notification });
});

// @desc  Mark all notifications as read
// @route PUT /api/notifications/read-all
const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  sendSuccess(res, 200, 'All notifications marked as read.');
});

// @desc  Delete a notification
// @route DELETE /api/notifications/:id
const deleteNotification = asyncHandler(async (req, res) => {
  const result = await Notification.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!result) throw new ApiError(404, 'Notification not found.');
  sendSuccess(res, 200, 'Notification deleted.');
});

module.exports = { listNotifications, markAsRead, markAllAsRead, deleteNotification };
