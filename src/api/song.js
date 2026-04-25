import request from '@/utils/request'

export const getSongUrl = (id, level = 'exhigh') => {
  return request({
    url: '/song/url/v1',
    method: 'get',
    params: { id, level }
  })
}

export const getSongDetail = (ids) => {
  return request({
    url: '/song/detail',
    method: 'get',
    params: { ids }
  })
}

export const getLyric = (id) => {
  return request({
    url: '/lyric',
    method: 'get',
    params: { id }
  })
}

export const checkSong = (id) => {
  return request({
    url: '/check/music',
    method: 'get',
    params: { id }
  })
}

export const getSongComment = (id, limit = 20, offset = 0) => {
  return request({
    url: '/comment/music',
    method: 'get',
    params: { id, limit, offset }
  })
}

export const getSimilarSong = (id) => {
  return request({
    url: '/simi/song',
    method: 'get',
    params: { id }
  })
}
