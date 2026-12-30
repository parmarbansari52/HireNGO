import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export async function fetchOpportunities(type, params) {
  const { data } = await api.get(`/${type}`, { params });
  return data;
}

export async function fetchOpportunity(type, id) {
  const { data } = await api.get(`/${type}/${id}`);
  return data;
}

export async function fetchOpportunityFilters(type) {
  const { data } = await api.get(`/${type}/filters`);
  return data;
}

export async function fetchOrganizations(params) {
  const { data } = await api.get('/ngos', { params });
  return data;
}

export async function fetchOrganizationFilters() {
  const { data } = await api.get('/ngos/filters');
  return data;
}

export async function fetchOrganization(id) {
  const { data } = await api.get(`/ngos/${id}`);
  return data;
}

export async function fetchFAQs() {
  const { data } = await api.get('/faqs');
  return data;
}

export async function sendContactMessage(payload) {
  const { data } = await api.post('/contact', payload);
  return data;
}
