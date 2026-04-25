import request from '@/utils/request'

export const search = (keywords, type = 1, limit = 30, offset = 0) => {
  return request({
    url: '/cloudsearch',
    method: 'get',
    params: { keywords, type, limit, offset }
  })
}

export const searchByType = (keywords, type, limit = 30, offset = 0) => {
  return request({
    url: '/cloudsearch',
    method: 'get',
    params: { keywords, type, limit, offset }
  })
}

export const getHotSearch = () => {
  return request({
    url: '/search/hot',
    method: 'get'
  })
}

export const getHotSearchDetail = () => {
  return request({
    url: '/search/hot/detail',
    method: 'get'
  })
}

export const getSearchSuggest = (keywords) => {
  return request({
    url: '/search/suggest',
    method: 'get',
    params: { keywords }
  })
}
