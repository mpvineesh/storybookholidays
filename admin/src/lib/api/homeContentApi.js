import { apiGet, apiPut } from '../apiClient';

export const getHomeContent = () => apiGet('/api/home-content');

export const updateHomeContent = (payload) => apiPut('/api/home-content', payload);
