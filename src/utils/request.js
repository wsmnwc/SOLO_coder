import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import router from '@/router'

const request = axios.create({
  baseURL: 'https://ncmapi.btwoa.com',
  timeout: 15000,
  withCredentials: true
})

const AUTH_REQUIRED_CODES = [-301, 301, 401]
const LOGIN_REMINDER_SHOWN = new Set()

const showLoginReminder = async (message = '此功能需要登录后才能使用') => {
  try {
    await ElMessageBox.confirm(
      `${message}，是否立即登录？`,
      '登录提示',
      {
        confirmButtonText: '去登录',
        cancelButtonText: '稍后再说',
        type: 'warning'
      }
    )
    
    const userStore = useUserStore()
    userStore.setLoginRedirect(router.currentRoute.value.fullPath)
    router.push('/login')
    return true
  } catch {
    return false
  }
}

const checkAuthRequired = async (error, url) => {
  const errorCode = error.code || error.response?.data?.code
  
  if (AUTH_REQUIRED_CODES.includes(errorCode)) {
    const cacheKey = `${url}-${Date.now()}`
    if (!LOGIN_REMINDER_SHOWN.has(cacheKey)) {
      LOGIN_REMINDER_SHOWN.add(cacheKey)
      setTimeout(() => LOGIN_REMINDER_SHOWN.delete(cacheKey), 5000)
      
      const userStore = useUserStore()
      if (!userStore.isLoggedIn) {
        await showLoginReminder(error.message || '此功能需要登录后才能使用')
      }
    }
  }
}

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
      
      if (AUTH_REQUIRED_CODES.includes(res.code)) {
        checkAuthRequired(error, response.config.url)
      }
      
      return Promise.reject(error)
    }
  },
  (error) => {
    if (error.response) {
      const data = error.response.data
      if (data && data.code) {
        if (AUTH_REQUIRED_CODES.includes(data.code)) {
          checkAuthRequired({ code: data.code, message: data.message }, error.config?.url)
        }
      }
    }
    return Promise.reject(error)
  }
)

export default request
