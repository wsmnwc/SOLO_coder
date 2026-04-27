import request from '@/utils/request'

export const getSongUrl = (id, level = 'exhigh') => {
  return request({
    url: '/song/url/v1',
    method: 'get',
    params: {
      id,
      level
    }
  })
}

export const getSongUrlV1 = (id) => {
  return request({
    url: '/song/url',
    method: 'get',
    params: {
      id
    }
  })
}

export const getSongDetail = (ids) => {
  return request({
    url: '/song/detail',
    method: 'get',
    params: {
      ids
    }
  })
}

export const getLyric = (id) => {
  return request({
    url: '/lyric',
    method: 'get',
    params: {
      id
    }
  })
}

export const checkSong = (id) => {
  return request({
    url: '/check/music',
    method: 'get',
    params: {
      id
    }
  })
}

export const getSongComment = (id, limit = 20, offset = 0) => {
  return request({
    url: '/comment/new',
    method: 'get',
    params: {
      id,
      type: 0,
      limit,
      offset
    }
  })
}

export const getSimilarSong = (id) => {
  return request({
    url: '/simi/song',
    method: 'get',
    params: {
      id
    }
  })
}

export const getPlayableUrl = async (id) => {
  try {
    const res = await getSongUrl(id)
    if (res.data && res.data.length > 0 && res.data[0].url) {
      return res.data[0].url
    }
  } catch (e) {
    console.log('getSongUrl v1 failed, trying v2')
  }

  try {
    const res = await getSongUrlV1(id)
    if (res.data && res.data.length > 0 && res.data[0].url) {
      return res.data[0].url
    }
  } catch (e) {
    console.log('getSongUrl v2 failed, trying fallback')
  }

  return `https://music.163.com/song/media/outer/url?id=${id}.mp3`
}
