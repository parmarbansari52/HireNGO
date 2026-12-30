import axios from 'axios';

const api = axios.create({
  baseURL: '/api'
});

export async function fetchJobs(params) {
  const { data } = await api.get('/jobs', { params });
  return data;
}

export async function fetchJob(id) {
  const { data } = await api.get(`/jobs/${id}`);
  return data;
}

export async function fetchJobFilters() {
  const { data } = await api.get('/jobs/filters');
  return data;
}
