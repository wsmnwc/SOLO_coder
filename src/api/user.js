import request from '@/utils/request'

export const getCaptcha = (phone) => {
  return request({
    url: '/captcha/sent',
    method: 'get',
    params: {
      phone,
      timestamp: Date.now()
    }
  })
}

export const verifyCaptcha = (phone, captcha) => {
  return request({
    url: '/captcha/verify',
    method: 'get',
    params: {
      phone,
      captcha,
      timestamp: Date.now()
    }
  })
}

export const loginByCaptcha = (phone, captcha) => {
  return request({
    url: '/login/cellphone',
    method: 'get',
    params: {
      phone,
      captcha,
      timestamp: Date.now()
    }
  })
}

export const loginByPhone = (phone, password) => {
  return request({
    url: '/login/cellphone',
    method: 'get',
    params: {
      phone,
      password,
      timestamp: Date.now()
    }
  })
}

export const loginByEmail = (email, password) => {
  return request({
    url: '/login',
    method: 'get',
    params: {
      email,
      password,
      timestamp: Date.now()
    }
  })
}

export const checkPhoneRegistered = (phone) => {
  return request({
    url: '/cellphone/existence/check',
    method: 'get',
    params: {
      phone,
      timestamp: Date.now()
    }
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
    params: {
      uid
    }
  })
}

export const getUserPlaylist = (uid) => {
  return request({
    url: '/user/playlist',
    method: 'get',
    params: {
      uid
    }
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

export const getQRKey = () => {
  return request({
    url: '/login/qr/key',
    method: 'get',
    params: {
      timestamp: Date.now()
    }
  })
}

export const getQRCode = (key) => {
  return request({
    url: '/login/qr/create',
    method: 'get',
    params: {
      key,
      qrimg: true,
      timestamp: Date.now()
    }
  })
}

export const checkQRStatus = (key) => {
  return request({
    url: '/login/qr/check',
    method: 'get',
    params: {
      key,
      timestamp: Date.now()
    }
  })
}
