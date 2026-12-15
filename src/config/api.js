export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'https://marvellousbackend.blueheavenspa.com/api'
).replace(/\/+$/, '');

export const BASE_URL = API_BASE_URL.replace(/\/api$/, '');

