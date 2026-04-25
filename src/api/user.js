import { mockUser, mockSongs, mockPlaylists, mockUserPlaylists } from '@/utils/mockData'

export const getCaptcha = (phone) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log('发送验证码到:', phone)
      resolve({
        code: 200,
        data: true,
        message: '验证码已发送'
      })
    }, 500)
  })
}

export const loginByCaptcha = (phone, captcha) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (captcha === '1234' || captcha.length === 4) {
        resolve({
          code: 200,
          message: '登录成功',
          cookie: 'mock_cookie_' + Date.now()
        })
      } else {
        reject({
          code: 502,
          message: '验证码错误'
        })
      }
    }, 500)
  })
}

export const loginByPhone = (phone, password) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        message: '登录成功',
        cookie: 'mock_cookie_' + Date.now(),
        profile: mockUser
      })
    }, 500)
  })
}

export const loginByEmail = (email, password) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        message: '登录成功',
        cookie: 'mock_cookie_' + Date.now(),
        profile: mockUser
      })
    }, 500)
  })
}

export const getLoginStatus = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        data: {
          profile: mockUser
        }
      })
    }, 100)
  })
}

export const logout = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200
      })
    }, 100)
  })
}

export const getUserDetail = (uid) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        data: {
          ...mockUser,
          level: 8,
          listenSongs: 2580,
          createDays: 365,
          userPoint: {
            userId: uid,
            balance: 1250,
            updateTime: Date.now(),
            version: 1,
            status: 1
          },
          mobileSign: true,
          pcSign: false
        }
      })
    }, 100)
  })
}

export const getUserPlaylist = (uid) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        playlist: [
          ...mockUserPlaylists,
          ...mockPlaylists.slice(0, 3).map((p, i) => ({
            ...p,
            id: 1000 + i,
            subscribed: false
          }))
        ]
      })
    }, 100)
  })
}

export const getUserLevel = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        data: {
          level: 8,
          levelInfo: {
            nowPlayCount: 2580,
            nextPlayCount: 5000,
            nowLevel: 8,
            nextLevel: 9
          },
          listenSongs: 2580,
          userPoint: {
            userId: mockUser.userId,
            balance: 1250,
            updateTime: Date.now(),
            version: 1,
            status: 1
          },
          mobileSign: true,
          pcSign: false
        }
      })
    }, 100)
  })
}

export const getDailyRecommend = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        data: {
          dailySongs: mockSongs.map((s, i) => ({
            ...s,
            id: s.id + 100 * i,
            reason: i % 2 === 0 ? '根据你的音乐口味生成' : '因为你听了周杰伦'
          })),
          recommendReasons: mockSongs.map((s, i) => ({
            songId: s.id,
            reason: i % 2 === 0 ? '根据你的音乐口味生成' : '因为你听了周杰伦'
          }))
        }
      })
    }, 100)
  })
}
