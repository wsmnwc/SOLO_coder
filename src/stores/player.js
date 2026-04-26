import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import { getSongDetail, getLyric, getPlayableUrl } from '@/api/song'

export const usePlayerStore = defineStore('player', () => {
  const currentSong = ref(null)
  const currentIndex = ref(-1)
  const playlist = ref([])
  const isPlaying = ref(false)
  const currentTime = ref(0)
  const duration = ref(0)
  const volume = ref(0.8)
  const playMode = ref('list')
  const lyric = ref('')
  const currentLyricIndex = ref(-1)
  const audioRef = ref(null)
  const currentSongUrl = ref('')
  const isLoadingUrl = ref(false)

  const formatTime = (seconds) => {
    if (!seconds) return '00:00'
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const currentTimeFormatted = computed(() => formatTime(currentTime.value))
  const durationFormatted = computed(() => formatTime(duration.value))
  const progress = computed(() => {
    if (duration.value === 0) return 0
    return (currentTime.value / duration.value) * 100
  })

  const togglePlay = () => {
    if (!audioRef.value) return
    if (isPlaying.value) {
      audioRef.value.pause()
    } else {
      audioRef.value.play()
    }
    isPlaying.value = !isPlaying.value
  }

  const setPlay = () => {
    if (audioRef.value) {
      audioRef.value.play()
      isPlaying.value = true
    }
  }

  const setPause = () => {
    if (audioRef.value) {
      audioRef.value.pause()
      isPlaying.value = false
    }
  }

  const setCurrentTime = (time) => {
    if (audioRef.value) {
      audioRef.value.currentTime = time
      currentTime.value = time
    }
  }

  const setVolume = (vol) => {
    volume.value = vol
    if (audioRef.value) {
      audioRef.value.volume = vol
    }
  }

  const togglePlayMode = () => {
    const modes = ['list', 'random', 'single']
    const currentIndex = modes.indexOf(playMode.value)
    playMode.value = modes[(currentIndex + 1) % modes.length]
  }

  const addToPlaylist = (song) => {
    const exists = playlist.value.find(item => item.id === song.id)
    if (!exists) {
      playlist.value.push(song)
    }
  }

  const setPlaylist = (songs, startIndex = 0) => {
    playlist.value = songs
    currentIndex.value = startIndex
    playSong(songs[startIndex])
  }

  const fetchAndPlayUrl = async (songId) => {
    isLoadingUrl.value = true
    try {
      const url = await getPlayableUrl(songId)
      currentSongUrl.value = url
      return url
    } catch (error) {
      console.error('获取播放URL失败:', error)
      currentSongUrl.value = `https://music.163.com/song/media/outer/url?id=${songId}.mp3`
      return currentSongUrl.value
    } finally {
      isLoadingUrl.value = false
    }
  }

  const playSong = async (song) => {
    if (!song) return
    
    currentSong.value = song
    isPlaying.value = true
    currentTime.value = 0
    currentLyricIndex.value = -1
    currentSongUrl.value = ''

    try {
      const lyricRes = await getLyric(song.id)
      if (lyricRes.lrc?.lyric) {
        lyric.value = lyricRes.lrc.lyric
      } else {
        lyric.value = ''
      }
    } catch (error) {
      lyric.value = ''
    }

    await fetchAndPlayUrl(song.id)

    setTimeout(() => {
      if (audioRef.value && currentSongUrl.value) {
        audioRef.value.load()
        audioRef.value.play().catch(() => {
          console.log('自动播放被阻止')
        })
      }
    }, 100)
  }

  const playNext = () => {
    if (playlist.value.length === 0) return

    let nextIndex
    if (playMode.value === 'random') {
      nextIndex = Math.floor(Math.random() * playlist.value.length)
    } else if (playMode.value === 'single') {
      nextIndex = currentIndex.value
    } else {
      nextIndex = (currentIndex.value + 1) % playlist.value.length
    }

    currentIndex.value = nextIndex
    playSong(playlist.value[nextIndex])
  }

  const playPrev = () => {
    if (playlist.value.length === 0) return

    let prevIndex
    if (playMode.value === 'random') {
      prevIndex = Math.floor(Math.random() * playlist.value.length)
    } else if (playMode.value === 'single') {
      prevIndex = currentIndex.value
    } else {
      prevIndex = (currentIndex.value - 1 + playlist.value.length) % playlist.value.length
    }

    currentIndex.value = prevIndex
    playSong(playlist.value[prevIndex])
  }

  const handleAudioEnded = () => {
    if (playMode.value === 'single') {
      if (audioRef.value) {
        audioRef.value.currentTime = 0
        audioRef.value.play()
      }
    } else {
      playNext()
    }
  }

  const initAudio = (audio) => {
    audioRef.value = audio
    audio.volume = volume.value

    audio.addEventListener('timeupdate', () => {
      currentTime.value = audio.currentTime
      updateLyricIndex()
    })

    audio.addEventListener('loadedmetadata', () => {
      duration.value = audio.duration
    })

    audio.addEventListener('ended', handleAudioEnded)

    audio.addEventListener('play', () => {
      isPlaying.value = true
    })

    audio.addEventListener('pause', () => {
      isPlaying.value = false
    })

    audio.addEventListener('error', async (e) => {
      console.log('音频播放错误，尝试备用链接')
      if (currentSong.value) {
        const fallbackUrl = `https://music.163.com/song/media/outer/url?id=${currentSong.value.id}.mp3`
        if (currentSongUrl.value !== fallbackUrl) {
          currentSongUrl.value = fallbackUrl
          setTimeout(() => {
            if (audioRef.value) {
              audioRef.value.load()
              audioRef.value.play().catch(() => {
                console.log('备用链接播放失败')
              })
            }
          }, 100)
        }
      }
    })
  }

  const updateLyricIndex = () => {
    if (!lyric.value) return
    
    const lines = lyric.value.split('\n').filter(line => line.trim())
    const timeRegex = /\[(\d{2}):(\d{2})\.(\d{2,3})\]/
    
    for (let i = lines.length - 1; i >= 0; i--) {
      const match = lines[i].match(timeRegex)
      if (match) {
        const minutes = parseInt(match[1])
        const seconds = parseInt(match[2])
        const milliseconds = parseInt(match[3])
        const totalSeconds = minutes * 60 + seconds + milliseconds / 1000
        
        if (currentTime.value >= totalSeconds) {
          currentLyricIndex.value = i
          break
        }
      }
    }
  }

  const clearPlaylist = () => {
    playlist.value = []
    currentIndex.value = -1
    currentSong.value = null
    isPlaying.value = false
    currentSongUrl.value = ''
    if (audioRef.value) {
      audioRef.value.pause()
      audioRef.value.src = ''
    }
  }

  const removeFromPlaylist = (index) => {
    if (index === currentIndex.value) {
      if (playlist.value.length > 1) {
        playNext()
        currentIndex.value--
      } else {
        clearPlaylist()
        return
      }
    } else if (index < currentIndex.value) {
      currentIndex.value--
    }
    playlist.value.splice(index, 1)
  }

  return {
    currentSong,
    currentIndex,
    playlist,
    isPlaying,
    currentTime,
    duration,
    volume,
    playMode,
    lyric,
    currentLyricIndex,
    audioRef,
    currentSongUrl,
    isLoadingUrl,
    currentTimeFormatted,
    durationFormatted,
    progress,
    togglePlay,
    setPlay,
    setPause,
    setCurrentTime,
    setVolume,
    togglePlayMode,
    addToPlaylist,
    setPlaylist,
    playSong,
    playNext,
    playPrev,
    initAudio,
    clearPlaylist,
    removeFromPlaylist,
    fetchAndPlayUrl
  }
})
