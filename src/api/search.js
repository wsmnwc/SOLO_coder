import { mockSongs, mockPlaylists, mockHotSearch } from '@/utils/mockData'

export const search = (keywords, type = 1, limit = 30, offset = 0) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const keyword = keywords.toLowerCase()
      
      if (type === 1) {
        const matchedSongs = mockSongs.filter(s => 
          s.name.toLowerCase().includes(keyword) || 
          s.ar.some(a => a.name.toLowerCase().includes(keyword))
        )
        
        const start = offset
        const end = offset + limit
        const songs = matchedSongs.length > 0 
          ? matchedSongs.slice(start, end) 
          : mockSongs.slice(start, end).map((s, i) => ({
              ...s,
              id: 6000 + offset * 100 + i,
              name: s.name.includes(keyword) ? s.name : `${keyword} - ${s.name}`
            }))
        
        resolve({
          code: 200,
          data: {
            songs: songs.map((s, i) => ({
              ...s,
              id: s.id + offset * 100 + i
            })),
            songCount: matchedSongs.length > 0 ? matchedSongs.length : 100,
            searchId: 'search_' + Date.now()
          }
        })
      } else if (type === 1000) {
        const matchedPlaylists = mockPlaylists.filter(p => 
          p.name.toLowerCase().includes(keyword)
        )
        
        const start = offset
        const end = offset + limit
        const playlists = matchedPlaylists.length > 0 
          ? matchedPlaylists.slice(start, end) 
          : mockPlaylists.slice(start, end).map((p, i) => ({
              ...p,
              id: 7000 + offset * 100 + i,
              name: p.name.includes(keyword) ? p.name : `${keyword}精选歌单 - ${p.name}`
            }))
        
        resolve({
          code: 200,
          data: {
            playlists: playlists.map((p, i) => ({
              ...p,
              id: p.id + offset * 100 + i,
              coverImgUrl: p.coverImgUrl || p.picUrl
            })),
            playlistCount: matchedPlaylists.length > 0 ? matchedPlaylists.length : 100,
            searchId: 'search_' + Date.now()
          }
        })
      } else {
        resolve({
          code: 200,
          data: {
            songs: mockSongs.slice(0, limit).map((s, i) => ({
              ...s,
              id: 8000 + offset * 100 + i
            })),
            songCount: 100
          }
        })
      }
    }, 100)
  })
}

export const searchByType = (keywords, type, limit = 30, offset = 0) => {
  return search(keywords, type, limit, offset)
}

export const getHotSearch = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        data: {
          hots: mockHotSearch.slice(0, 10).map((item, i) => ({
            first: item.searchWord,
            second: Math.floor(item.score / 1000).toString() + '万',
            third: i < 3 ? 1 : 0,
            iconUrl: i < 3 ? '' : null
          }))
        }
      })
    }, 100)
  })
}

export const getHotSearchDetail = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        data: mockHotSearch.map((item, i) => ({
          searchWord: item.searchWord,
          score: item.score,
          iconUrl: i < 3 ? '' : null,
          iconType: i < 3 ? (i === 0 ? 1 : i === 1 ? 2 : 3) : 0
        }))
      })
    }, 100)
  })
}

export const getSearchSuggest = (keywords) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const keyword = keywords.toLowerCase()
      
      const matchedSongs = mockSongs.filter(s => 
        s.name.toLowerCase().includes(keyword) || 
        s.ar.some(a => a.name.toLowerCase().includes(keyword))
      ).slice(0, 5)
      
      const matchedPlaylists = mockPlaylists.filter(p => 
        p.name.toLowerCase().includes(keyword)
      ).slice(0, 3)
      
      const matchedArtists = Array.from(new Set(
        mockSongs.flatMap(s => s.ar)
      )).filter(a => 
        a.name.toLowerCase().includes(keyword)
      ).slice(0, 3)
      
      resolve({
        code: 200,
        data: {
          songs: matchedSongs.length > 0 ? matchedSongs : mockSongs.slice(0, 3),
          playlists: matchedPlaylists.length > 0 ? matchedPlaylists : mockPlaylists.slice(0, 2),
          artists: matchedArtists.length > 0 ? matchedArtists : [
            { id: 1, name: keywords + '歌手', picUrl: '' }
          ],
          albums: [],
          videos: []
        }
      })
    }, 100)
  })
}
