const { Notification } = require('../models');

const notify = async ({ user, title, message, type = 'info', link = '' }) => {
  return Notification.create({ user, title, message, type, link });
};

const notifyMany = async (userIds, payload) => {
  const docs = userIds.map((user) => ({ ...payload, user }));
  return Notification.insertMany(docs);
};

module.exports = { notify, notifyMany };
