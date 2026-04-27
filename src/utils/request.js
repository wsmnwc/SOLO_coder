import axios from 'axios'

let userStoreInstance = null
let routerInstance = null
let ElMessageBoxInstance = null

export const setDependencies = (userStore, router, ElMessageBox) => {
  userStoreInstance = userStore
  routerInstance = router
  ElMessageBoxInstance = ElMessageBox
}

const request = axios.create({
  baseURL: 'https://ncmapi.btwoa.com',
  timeout: 15000,
  withCredentials: true
})

const AUTH_REQUIRED_CODES = [-301, 301, 401]

request.interceptors.request.use(
  (config) => {
    if (userStoreInstance && userStoreInstance.cookie) {
      config.params = config.params || {}
      config.params.cookie = encodeURIComponent(userStoreInstance.cookie)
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
      
      if (AUTH_REQUIRED_CODES.includes(res.code) && 
          userStoreInstance && 
          !userStoreInstance.isLoggedIn &&
          ElMessageBoxInstance &&
          routerInstance) {
        ElMessageBoxInstance.confirm(
          `${res.message || '此功能需要登录后才能使用'}，是否立即登录？`,
          '登录提示',
          {
            confirmButtonText: '去登录',
            cancelButtonText: '稍后再说',
            type: 'warning'
          }
        ).then(() => {
          userStoreInstance.setLoginRedirect(routerInstance.currentRoute.value.fullPath)
          routerInstance.push('/login')
        }).catch(() => {})
      }
      
      return Promise.reject(error)
    }
  },
  (error) => {
    if (error.response) {
      const data = error.response.data
      if (data && data.code && AUTH_REQUIRED_CODES.includes(data.code) &&
          userStoreInstance && 
          !userStoreInstance.isLoggedIn &&
          ElMessageBoxInstance &&
          routerInstance) {
        ElMessageBoxInstance.confirm(
          `${data.message || '此功能需要登录后才能使用'}，是否立即登录？`,
          '登录提示',
          {
            confirmButtonText: '去登录',
            cancelButtonText: '稍后再说',
            type: 'warning'
          }
        ).then(() => {
          userStoreInstance.setLoginRedirect(routerInstance.currentRoute.value.fullPath)
          routerInstance.push('/login')
        }).catch(() => {})
      }
    }
    return Promise.reject(error)
  }
)

export default request
