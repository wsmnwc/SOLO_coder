import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getLoginStatus, getUserDetail, logout } from '@/api/user'

export const useUserStore = defineStore('user', () => {
  const userInfo = ref(null)
  const isLoggedIn = ref(false)
  const cookie = ref(localStorage.getItem('cookie') || '')
  const loginRedirectUrl = ref('')

  const userId = computed(() => userInfo.value?.userId || null)
  const avatarUrl = computed(() => userInfo.value?.avatarUrl || '')
  const nickname = computed(() => userInfo.value?.nickname || '')

  const setCookie = (newCookie) => {
    cookie.value = newCookie
    localStorage.setItem('cookie', newCookie)
    isLoggedIn.value = true
  }

  const setLoginRedirect = (url) => {
    loginRedirectUrl.value = url
    localStorage.setItem('loginRedirectUrl', url)
  }

  const getLoginRedirect = () => {
    if (!loginRedirectUrl.value) {
      loginRedirectUrl.value = localStorage.getItem('loginRedirectUrl') || '/'
    }
    return loginRedirectUrl.value
  }

  const clearLoginRedirect = () => {
    loginRedirectUrl.value = ''
    localStorage.removeItem('loginRedirectUrl')
  }

  const clearUser = () => {
    userInfo.value = null
    isLoggedIn.value = false
    cookie.value = ''
    localStorage.removeItem('cookie')
  }

  const handleLoginSuccess = async (loginRes) => {
    if (loginRes?.data?.cookie) {
      setCookie(loginRes.data.cookie)
    }
    
    try {
      const res = await getLoginStatus()
      if (res.data?.profile) {
        userInfo.value = res.data.profile
        isLoggedIn.value = true
        return true
      }
    } catch (e) {
      console.error('检查登录状态失败:', e)
    }
    
    if (loginRes?.data?.profile) {
      userInfo.value = loginRes.data.profile
      isLoggedIn.value = true
      return true
    }
    
    return false
  }

  const checkLoginStatus = async () => {
    try {
      const res = await getLoginStatus()
      if (res.data?.profile) {
        userInfo.value = res.data.profile
        isLoggedIn.value = true
        return true
      } else {
        clearUser()
        return false
      }
    } catch (error) {
      console.error('检查登录状态失败:', error)
      clearUser()
      return false
    }
  }

  const getUserInfo = async () => {
    if (!userId.value) return
    try {
      const res = await getUserDetail(userId.value)
      if (res.data) {
        userInfo.value = res.data
      }
    } catch (error) {
      console.error('获取用户信息失败:', error)
    }
  }

  const doLogout = async () => {
    try {
      await logout()
    } catch (error) {
      console.error('退出登录失败:', error)
    } finally {
      clearUser()
    }
  }

  return {
    userInfo,
    isLoggedIn,
    cookie,
    loginRedirectUrl,
    userId,
    avatarUrl,
    nickname,
    setCookie,
    setLoginRedirect,
    getLoginRedirect,
    clearLoginRedirect,
    clearUser,
    handleLoginSuccess,
    checkLoginStatus,
    getUserInfo,
    doLogout
  }
})
