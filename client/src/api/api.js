import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5010/api'
const apiClient = axios.create({ baseURL: API_URL, timeout: 8000 })

function authHeader(user) {
  return user?.token ? { Authorization: 'Bearer ' + user.token } : {}
}

function formHeaders(user) {
  return { ...authHeader(user), 'Content-Type': 'multipart/form-data' }
}

async function request(config) {
  try {
    const { data } = await apiClient.request(config)
    return data
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message || 'Request failed')
  }
}

export const api = {
  health: () => request({ url: '/health', method: 'GET' }),
  login: (payload) => request({ url: '/auth/login', method: 'POST', data: payload }),
  register: (payload) => request({ url: '/auth/register', method: 'POST', data: payload }),
  profile: (user) => request({ url: '/auth/profile', method: 'GET', headers: authHeader(user) }),
  courses: (params) => request({ url: '/courses', method: 'GET', params }),
  course: (id) => request({ url: '/courses/' + id, method: 'GET' }),
  createCourse: (payload, user) => request({ url: '/courses', method: 'POST', data: payload, headers: formHeaders(user) }),
  updateCourse: (id, payload, user) => request({ url: '/courses/' + id, method: 'PUT', data: payload, headers: formHeaders(user) }),
  deleteCourse: (id, user) => request({ url: '/courses/' + id, method: 'DELETE', headers: authHeader(user) }),
  addLecture: (id, payload, user) => request({ url: '/courses/' + id + '/lectures', method: 'POST', data: payload, headers: formHeaders(user) }),
  deleteLecture: (courseId, lectureId, user) => request({ url: '/courses/' + courseId + '/lectures/' + lectureId, method: 'DELETE', headers: authHeader(user) }),
  enroll: (courseId, user, payload = {}) => request({ url: '/enrollments/' + courseId, method: 'POST', data: payload, headers: authHeader(user) }),
  createStripeCheckout: (payload, user) => request({ url: '/enrollments/stripe/session', method: 'POST', data: payload, headers: authHeader(user) }),
  confirmStripeCheckout: (sessionId, user) => request({ url: '/enrollments/stripe/confirm', method: 'POST', data: { sessionId }, headers: authHeader(user) }),
  myEnrollments: (user) => request({ url: '/enrollments/my', method: 'GET', headers: authHeader(user) }),
  enrollments: (user) => request({ url: '/enrollments', method: 'GET', headers: authHeader(user) }),
  updateProgress: (id, progress, user) => request({ url: '/enrollments/' + id + '/progress', method: 'PATCH', data: { progress }, headers: authHeader(user) }),
  users: (user) => request({ url: '/users', method: 'GET', headers: authHeader(user) }),
  updateUser: (id, payload, user) => request({ url: '/users/' + id, method: 'PATCH', data: payload, headers: authHeader(user) }),
  deleteUser: (id, user) => request({ url: '/users/' + id, method: 'DELETE', headers: authHeader(user) }),
  dashboard: (user) => request({ url: '/dashboard', method: 'GET', headers: authHeader(user) }),
}

export const fileUrl = (value) => {
  if (!value) return ''
  if (value.startsWith('http')) return value
  return API_URL.replace('/api', '') + value
}
