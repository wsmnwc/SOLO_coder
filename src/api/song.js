import { mockSongs, mockLyrics } from '@/utils/mockData'

export const getSongUrl = (id) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        data: [{
          id: id,
          url: `https://music.163.com/song/media/outer/url?id=${id}.mp3`,
          br: 320000,
          size: 8000000,
          md5: 'mock_md5',
          type: 'mp3',
          gain: 0,
          fee: 0,
          payed: 0,
          flag: 0,
          canExtend: false,
          freeTrialInfo: null,
          level: 'exhigh',
          encodeType: 'mp3'
        }]
      })
    }, 100)
  })
}

export const getSongDetail = (ids) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const idList = ids.toString().split(',').map(id => parseInt(id))
      const songs = mockSongs.filter(s => idList.includes(s.id))
      resolve({
        code: 200,
        songs: songs.length > 0 ? songs : mockSongs.slice(0, 3),
        privileges: []
      })
    }, 100)
  })
}

export const getLyric = (id) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        lrc: {
          version: 1,
          lyric: mockLyrics
        },
        tlyric: {
          version: 0,
          lyric: ''
        },
        klyric: {
          version: 0,
          lyric: ''
        }
      })
    }, 100)
  })
}

export const checkSong = (id) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        success: true,
        message: 'ok'
      })
    }, 50)
  })
}

export const getSongComment = (id, limit = 20, offset = 0) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        hotComments: [
          {
            commentId: 1,
            content: '这首歌真的太好听了！听了无数遍还是那么动人。',
            user: {
              userId: 1001,
              nickname: '音乐爱好者',
              avatarUrl: ''
            },
            time: Date.now() - 86400000,
            likedCount: 1256,
            beReplied: []
          },
          {
            commentId: 2,
            content: '青春的回忆啊，每次听都有不同的感受。',
            user: {
              userId: 1002,
              nickname: '时光旅行者',
              avatarUrl: ''
            },
            time: Date.now() - 172800000,
            likedCount: 892,
            beReplied: []
          }
        ],
        comments: [
          {
            commentId: 3,
            content: '单曲循环中...',
            user: {
              userId: 1003,
              nickname: '单曲循环',
              avatarUrl: ''
            },
            time: Date.now() - 3600000,
            likedCount: 56,
            beReplied: []
          }
        ]
      })
    }, 100)
  })
}

export const getSimilarSong = (id) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        code: 200,
        songs: mockSongs.slice(0, 5).map(s => ({
          ...s,
          id: s.id + 1000
        }))
      })
    }, 100)
  })
}
