import request from '@/utils/request'

export const getPlaylistDetail = (id) => {
  return request({
    url: '/playlist/detail',
    method: 'get',
    params: {
      id
    }
  })
}

export const getPlaylistTracks = (id, limit = 50, offset = 0) => {
  return request({
    url: '/playlist/track/all',
    method: 'get',
    params: {
      id,
      limit,
      offset
    }
  })
}

export const getHotPlaylist = (limit = 30, offset = 0) => {
  return request({
    url: '/top/playlist',
    method: 'get',
    params: {
      limit,
      offset
    }
  })
}

export const getPlaylistCategories = () => {
  return request({
    url: '/playlist/catlist',
    method: 'get'
  })
}

export const getPlaylistByCategory = (cat = '全部', limit = 30, offset = 0, order = 'hot') => {
  return request({
    url: '/top/playlist',
    method: 'get',
    params: {
      cat,
      limit,
      offset,
      order
    }
  })
}

export const getRecommendPlaylist = () => {
  return request({
    url: '/personalized',
    method: 'get',
    params: {
      limit: 12
    }
  })
}

export const getNewestPlaylist = (limit = 10) => {
  return request({
    url: '/personalized/newsong',
    method: 'get',
    params: {
      limit
    }
  })
}

export const getTopPlaylist = (limit = 30) => {
  return request({
    url: '/top/playlist/highquality',
    method: 'get',
    params: {
      limit
    }
  })
}
