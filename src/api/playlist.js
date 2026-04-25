import { mockPlaylists, mockSongs } from '@/utils/mockData'

export const getPlaylistDetail = (id) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const playlist = mockPlaylists.find(p => p.id === parseInt(id)) || mockPlaylists[0]
      resolve({
        code: 200,
        data: {
          playlist: {
            ...playlist,
            id: parseInt(id),
            trackCount: mockSongs.length,
            playCount: playlist.playCount,
            subscribedCount: 89600,
            commentCount: 12500,
            shareCount: 5600,
            createTime: Date.now() - 365 * 24 * 60 * 60 * 1000,
            tags: ['华语', '流行', '经典'],
            description: playlist.description,
            creator: {
              userId: 123456,
              nickname: '音乐推荐官',
              avatarUrl: '',
              userType: 0,
              authStatus: 0,
              expertTags: [],
              experts: null
            },
            subscribed: false
          },
          privileges: []
        }
      })
    }, 100)
  })
}

export const getPlaylistTracks = (id, limit = 50, offset = 0) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const start = offset
      const end = offset + limit
      const songs = mockSongs.slice(start, end).map((s, i) => ({
        ...s,
        id: s.id + offset * 10 + i
      }))
      
      resolve({
        code: 200,
        songs: songs,
        privileges: [],
        checkPoint: null
      })
    }, 100)
  })
}

export const getHotPlaylist = (limit = 30, offset = 0) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const start = offset
      const end = offset + limit
      const playlists = mockPlaylists.slice(start, end).map((p, i) => ({
        ...p,
        id: 2000 + offset * 100 + i,
        coverImgUrl: p.coverImgUrl || p.picUrl,
        playCount: p.playCount * (1 + i * 0.1)
      }))
      
      resolve({
        code: 200,
        playlists: playlists,
        total: 100,
        more: offset + limit < 100,
        cat: '全部'
      })
    }, 100)
  })
}

export const getPlaylistCategories = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        all: {
          name: '全部',
          resourceCount: 1000,
          type: 0,
          category: 0,
          categoryName: '语种',
          hot: true
        },
        sub: [
          { name: '华语', resourceCount: 500, type: 0, category: 0, categoryName: '语种', hot: true },
          { name: '欧美', resourceCount: 300, type: 0, category: 0, categoryName: '语种', hot: false },
          { name: '日语', resourceCount: 200, type: 0, category: 0, categoryName: '语种', hot: true },
          { name: '韩语', resourceCount: 150, type: 0, category: 0, categoryName: '语种', hot: false },
          { name: '流行', resourceCount: 800, type: 0, category: 1, categoryName: '风格', hot: true },
          { name: '摇滚', resourceCount: 400, type: 0, category: 1, categoryName: '风格', hot: false },
          { name: '民谣', resourceCount: 300, type: 0, category: 1, categoryName: '风格', hot: true },
          { name: '电子', resourceCount: 250, type: 0, category: 1, categoryName: '风格', hot: false },
          { name: '轻音乐', resourceCount: 350, type: 0, category: 2, categoryName: '场景', hot: true },
          { name: '学习', resourceCount: 200, type: 0, category: 2, categoryName: '场景', hot: false },
          { name: '工作', resourceCount: 180, type: 0, category: 2, categoryName: '场景', hot: false },
          { name: '睡眠', resourceCount: 150, type: 0, category: 2, categoryName: '场景', hot: true }
        ],
        categories: {
          '0': '语种',
          '1': '风格',
          '2': '场景',
          '3': '情感',
          '4': '主题'
        }
      })
    }, 100)
  })
}

export const getPlaylistByCategory = (cat = '全部', limit = 30, offset = 0, order = 'hot') => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const start = offset
      const end = offset + limit
      const playlists = mockPlaylists.slice(start, end).map((p, i) => ({
        ...p,
        id: 3000 + offset * 100 + i,
        coverImgUrl: p.coverImgUrl || p.picUrl,
        playCount: order === 'hot' ? p.playCount * (2 - i * 0.1) : p.playCount * (1 + i * 0.1),
        bookCount: Math.floor(p.playCount * 0.01)
      }))
      
      resolve({
        code: 200,
        playlists: playlists,
        total: 100,
        more: offset + limit < 100,
        cat: cat
      })
    }, 100)
  })
}

export const getRecommendPlaylist = () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        data: mockPlaylists.slice(0, 12).map((p, i) => ({
          ...p,
          id: 4000 + i,
          picUrl: p.coverImgUrl || p.picUrl,
          playCount: p.playCount * (1 + i * 0.05)
        }))
      })
    }, 100)
  })
}

export const getNewestPlaylist = (limit = 10) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        data: mockSongs.slice(0, limit).map((s, i) => ({
          id: 5000 + i,
          name: s.name,
          picUrl: s.al?.picUrl,
          song: {
            ...s,
            id: s.id + 5000 + i
          },
          artists: s.ar,
          album: s.al
        }))
      })
    }, 100)
  })
}
