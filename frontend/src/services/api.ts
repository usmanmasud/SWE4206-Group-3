import axios from 'axios'

export const DEFAULT_API_BASE_URL = 'http://localhost:3000'

const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim()

export const API_BASE_URL = (
  configuredBaseUrl || DEFAULT_API_BASE_URL
).replace(/\/+$/, '')

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 130_000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})
