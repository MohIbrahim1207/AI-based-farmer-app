import api from './api';

const NotificationsService = {
  getNotifications: async () => {
    const response = await api.get('/notifications');
    return response.data;
  },
};

export default NotificationsService;

