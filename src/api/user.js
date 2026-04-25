import request from '@/utils/request'

export const getCaptcha = (phone) => {
  return request({
    url: '/captcha/sent',
    method: 'get',
    params: { phone }
  })
}

export const loginByCaptcha = (phone, captcha) => {
  return request({
    url: '/captcha/verify',
    method: 'get',
    params: { phone, captcha }
  })
}

export const loginByPhone = (phone, password) => {
  return request({
    url: '/login/cellphone',
    method: 'get',
    params: { phone, password }
  })
}

export const loginByEmail = (email, password) => {
  return request({
    url: '/login',
    method: 'get',
    params: { email, password }
  })
}

export const getLoginStatus = () => {
  return request({
    url: '/login/status',
    method: 'get'
  })
}

export const logout = () => {
  return request({
    url: '/logout',
    method: 'get'
  })
}

export const getUserDetail = (uid) => {
  return request({
    url: '/user/detail',
    method: 'get',
    params: { uid }
  })
}

export const getUserPlaylist = (uid) => {
  return request({
    url: '/user/playlist',
    method: 'get',
    params: { uid }
  })
}

export const getUserLevel = () => {
  return request({
    url: '/user/level',
    method: 'get'
  })
}

export const getDailyRecommend = () => {
  return request({
    url: '/recommend/songs',
    method: 'get'
  })
}
