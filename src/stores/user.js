import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getLoginStatus, getUserDetail, logout } from '@/api/user'

export const useUserStore = defineStore('user', () => {
  const userInfo = ref(null)
  const isLoggedIn = ref(false)
  const cookie = ref(localStorage.getItem('cookie') || '')

  const userId = computed(() => userInfo.value?.userId || null)
  const avatarUrl = computed(() => userInfo.value?.avatarUrl || '')
  const nickname = computed(() => userInfo.value?.nickname || '')

  const setCookie = (newCookie) => {
    cookie.value = newCookie
    localStorage.setItem('cookie', newCookie)
    isLoggedIn.value = true
  }

  const clearUser = () => {
    userInfo.value = null
    isLoggedIn.value = false
    cookie.value = ''
    localStorage.removeItem('cookie')
  }

  const checkLoginStatus = async () => {
    if (!cookie.value) {
      clearUser()
      return false
    }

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
    userId,
    avatarUrl,
    nickname,
    setCookie,
    clearUser,
    checkLoginStatus,
    getUserInfo,
    doLogout
  }
})
