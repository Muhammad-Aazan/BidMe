import { Notification } from '../models/Notification.js';
import { catchAsync } from '../utils/catchAsync.js';
import { sendSuccess, sendPaginated } from '../utils/apiResponse.js';

export const getMyNotifications = catchAsync(async (req, res) => {
  const page = parseInt(req.query.page || '1', 10);
  const limit = parseInt(req.query.limit || '20', 10);
  const skip = (page - 1) * limit;

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find({ user: req.user._id })
      .populate('relatedAuction', 'title slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Notification.countDocuments({ user: req.user._id }),
    Notification.countDocuments({ user: req.user._id, isRead: false })
  ]);

  return sendPaginated(
    res,
    'Notifications retrieved',
    { notifications, unreadCount },
    page,
    limit,
    total
  );
});

export const markAsRead = catchAsync(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { isRead: true },
    { new: true }
  );

  return sendSuccess(res, 'Notification marked as read', notification);
});

export const markAllAsRead = catchAsync(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  return sendSuccess(res, 'All notifications marked as read');
});
