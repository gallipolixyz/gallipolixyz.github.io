import { getApplicationEndpoint } from './applicationEndpoint';

export const applicationEndpoint = getApplicationEndpoint(import.meta.env.VITE_APPLICATION_ENDPOINT);
