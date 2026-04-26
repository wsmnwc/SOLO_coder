import axios from 'axios'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'

const request = axios.create({
  baseURL: 'https://ncmapi.btwoa.com',
  timeout: 15000,
  withCredentials: true
})

request.interceptors.request.use(
  (config) => {
    const userStore = useUserStore()
    if (userStore.cookie) {
      config.params = config.params || {}
      config.params.cookie = encodeURIComponent(userStore.cookie)
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

request.interceptors.response.use(
  (response) => {
    const res = response.data
    if (res.code === 200 || res.code === 800 || res.code === 801 || res.code === 802 || res.code === 803) {
      return res
    } else {
      const error = new Error(res.message || '请求失败')
      error.code = res.code
      error.message = res.message || '请求失败'
      return Promise.reject(error)
    }
  },
  (error) => {
    return Promise.reject(error)
  }
)

export default request
