<template>
  <div class="music-player-container">
    <audio ref="audioEl" :src="playerStore.currentSongUrl" preload="metadata"></audio>
    
    <div class="player-bar glass-effect">
      <div class="player-left">
        <div class="song-cover" @click="showLyric = !showLyric">
          <img 
            :src="playerStore.currentSong?.al?.picUrl ? playerStore.currentSong.al.picUrl + '?param=100y100' : ''" 
            alt="专辑封面"
            :class="{ 'rotating': playerStore.isPlaying }"
          />
          <div class="play-icon" v-if="!playerStore.isPlaying">
            <el-icon><VideoPlay /></el-icon>
          </div>
        </div>
        <div class="song-info">
          <div class="song-name ellipsis">{{ playerStore.currentSong?.name || '未知歌曲' }}</div>
          <div class="artist-name ellipsis">
            {{ playerStore.currentSong?.ar?.map(a => a.name).join(' / ') || '未知歌手' }}
          </div>
        </div>
      </div>
      
      <div class="player-center">
        <div class="control-btns">
          <el-button 
            type="text" 
            class="control-btn"
            :class="{ 'active': playerStore.playMode === 'random' }"
            @click="playerStore.togglePlayMode"
          >
            <el-icon :size="18">
              <component :is="playModeIcon" />
            </el-icon>
          </el-button>
          
          <el-button type="text" class="control-btn prev-btn" @click="playerStore.playPrev">
            <el-icon :size="24"><Back /></el-icon>
          </el-button>
          
          <el-button 
            type="text" 
            class="control-btn play-btn"
            @click="playerStore.togglePlay"
          >
            <el-icon :size="32">
              <VideoPlay v-if="!playerStore.isPlaying" />
              <VideoPause v-else />
            </el-icon>
          </el-button>
          
          <el-button type="text" class="control-btn next-btn" @click="playerStore.playNext">
            <el-icon :size="24"><Right /></el-icon>
          </el-button>
          
          <el-button type="text" class="control-btn" @click="showPlaylist = !showPlaylist">
            <el-icon :size="18"><List /></el-icon>
          </el-button>
        </div>
        
        <div class="progress-bar">
          <span class="time">{{ playerStore.currentTimeFormatted }}</span>
          <el-slider 
            v-model="progressValue"
            :max="playerStore.duration"
            :show-tooltip="false"
            @change="handleProgressChange"
            class="progress-slider"
          />
          <span class="time">{{ playerStore.durationFormatted }}</span>
        </div>
      </div>
      
      <div class="player-right">
        <div class="volume-control">
          <el-icon :size="18"><Mute /></el-icon>
          <el-slider 
            v-model="volumeValue"
            :max="1"
            :step="0.01"
            :show-tooltip="false"
            @change="playerStore.setVolume"
            class="volume-slider"
          />
        </div>
      </div>
    </div>
    
    <transition name="slide-up">
      <div class="lyric-panel" v-if="showLyric">
        <div class="lyric-header">
          <h3>{{ playerStore.currentSong?.name }}</h3>
          <el-button type="text" @click="showLyric = false">
            <el-icon :size="20"><Close /></el-icon>
          </el-button>
        </div>
        <div class="lyric-content" ref="lyricContainer">
          <div 
            v-for="(line, index) in parsedLyrics" 
            :key="index"
            class="lyric-line"
            :class="{ 'active': index === playerStore.currentLyricIndex }"
          >
            {{ line.text }}
          </div>
          <div v-if="parsedLyrics.length === 0" class="no-lyric">
            暂无歌词
          </div>
        </div>
      </div>
    </transition>
    
    <transition name="slide-up">
      <div class="playlist-panel" v-if="showPlaylist">
        <div class="playlist-header">
          <h3>播放列表 ({{ playerStore.playlist.length }})</h3>
          <div class="header-actions">
            <el-button type="text" size="small" @click="playerStore.clearPlaylist">
              <el-icon><Delete /></el-icon> 清空
            </el-button>
            <el-button type="text" @click="showPlaylist = false">
              <el-icon :size="20"><Close /></el-icon>
            </el-button>
          </div>
        </div>
        <div class="playlist-content">
          <div 
            v-for="(song, index) in playerStore.playlist" 
            :key="song.id"
            class="playlist-item"
            :class="{ 'playing': index === playerStore.currentIndex }"
            @click="playPlaylistSong(index)"
          >
            <div class="item-number">
              <el-icon v-if="index === playerStore.currentIndex && playerStore.isPlaying" class="playing-icon">
                <Aim />
              </el-icon>
              <span v-else>{{ index + 1 }}</span>
            </div>
            <div class="item-info">
              <div class="item-name ellipsis">{{ song.name }}</div>
              <div class="item-artist ellipsis">{{ song.ar?.map(a => a.name).join(' / ') }}</div>
            </div>
            <el-button 
              type="text" 
              class="item-delete"
              @click.stop="playerStore.removeFromPlaylist(index)"
            >
              <el-icon><Close /></el-icon>
            </el-button>
          </div>
          <div v-if="playerStore.playlist.length === 0" class="empty-playlist">
            <el-icon :size="48"><DocumentRemove /></el-icon>
            <p>播放列表为空</p>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, nextTick } from 'vue'
import { usePlayerStore } from '@/stores/player'
import {
  VideoPlay, VideoPause, Mute, List, Close, Aim, Delete, DocumentRemove, Refresh, Sort, Back, Right, RefreshRight
} from '@element-plus/icons-vue'

const playerStore = usePlayerStore()
const audioEl = ref(null)
const lyricContainer = ref(null)
const showLyric = ref(false)
const showPlaylist = ref(false)
const progressValue = ref(0)
const volumeValue = ref(0.8)

const playModeIcon = computed(() => {
  switch (playerStore.playMode) {
    case 'random':
      return RefreshRight
    case 'single':
      return Refresh
    default:
      return Sort
  }
})

const parsedLyrics = computed(() => {
  if (!playerStore.lyric) return []
  
  const lines = playerStore.lyric.split('\n').filter(line => line.trim())
  const timeRegex = /\[(\d{2}):(\d{2})\.(\d{2,3})\]/
  
  return lines.map(line => {
    const match = line.match(timeRegex)
    if (match) {
      const minutes = parseInt(match[1])
      const seconds = parseInt(match[2])
      const milliseconds = parseInt(match[3])
      const totalSeconds = minutes * 60 + seconds + milliseconds / 1000
      const text = line.replace(timeRegex, '').trim()
      return { time: totalSeconds, text }
    }
    return { time: 0, text: line }
  }).filter(item => item.text)
})

watch(() => playerStore.currentTime, (time) => {
  progressValue.value = time
})

watch(() => playerStore.volume, (vol) => {
  volumeValue.value = vol
})

watch(() => playerStore.currentLyricIndex, (index) => {
  if (index >= 0 && lyricContainer.value) {
    nextTick(() => {
      const lines = lyricContainer.value.querySelectorAll('.lyric-line')
      if (lines[index]) {
        lines[index].scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    })
  }
})

const handleProgressChange = (value) => {
  playerStore.setCurrentTime(value)
}

const playPlaylistSong = (index) => {
  playerStore.currentIndex = index
  playerStore.playSong(playerStore.playlist[index])
}

onMounted(() => {
  if (audioEl.value) {
    playerStore.initAudio(audioEl.value)
  }
})
</script>

<style lang="scss" scoped>
.music-player-container {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 1000;
}

.player-bar {
  height: 80px;
  padding: 0 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.player-left {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 250px;
}

.song-cover {
  width: 56px;
  height: 56px;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
  cursor: pointer;
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    
    &.rotating {
      animation: rotate 20s linear infinite;
    }
  }
  
  .play-icon {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 30px;
    height: 30px;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
  }
}

.song-info {
  flex: 1;
  min-width: 0;
  
  .song-name {
    font-size: 14px;
    color: #fff;
    margin-bottom: 4px;
  }
  
  .artist-name {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.6);
  }
}

.player-center {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  max-width: 600px;
}

.control-btns {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 8px;
}

.control-btn {
  color: rgba(255, 255, 255, 0.8);
  padding: 4px;
  
  &.active {
    color: #667eea;
  }
  
  &.play-btn {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    
    &:hover {
      transform: scale(1.1);
    }
  }
  
  &:hover {
    color: #fff;
  }
}

.progress-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  
  .time {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.6);
    min-width: 40px;
  }
  
  .progress-slider {
    flex: 1;
    height: 4px;
    
    :deep(.el-slider__runway) {
      background: rgba(255, 255, 255, 0.2);
    }
    
    :deep(.el-slider__bar) {
      background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
    }
    
    :deep(.el-slider__button) {
      width: 12px;
      height: 12px;
      border: none;
      background: #fff;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    }
  }
}

.player-right {
  width: 150px;
  display: flex;
  justify-content: flex-end;
}

.volume-control {
  display: flex;
  align-items: center;
  gap: 8px;
  color: rgba(255, 255, 255, 0.8);
  
  .volume-slider {
    width: 80px;
    
    :deep(.el-slider__runway) {
      background: rgba(255, 255, 255, 0.2);
    }
    
    :deep(.el-slider__bar) {
      background: rgba(255, 255, 255, 0.8);
    }
    
    :deep(.el-slider__button) {
      width: 10px;
      height: 10px;
      border: none;
      background: #fff;
    }
  }
}

.lyric-panel,
.playlist-panel {
  position: absolute;
  bottom: 80px;
  right: 24px;
  width: 400px;
  max-height: 500px;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
}

.lyric-panel {
  .lyric-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 20px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    
    h3 {
      font-size: 16px;
      color: #fff;
      margin: 0;
    }
    
    .el-button {
      color: rgba(255, 255, 255, 0.6);
      padding: 4px;
      
      &:hover {
        color: #fff;
      }
    }
  }
  
  .lyric-content {
    max-height: 400px;
    overflow-y: auto;
    padding: 20px;
    
    .lyric-line {
      font-size: 14px;
      color: rgba(255, 255, 255, 0.5);
      line-height: 2.2;
      text-align: center;
      transition: all 0.3s ease;
      
      &.active {
        font-size: 16px;
        color: #667eea;
        font-weight: 500;
      }
    }
    
    .no-lyric {
      text-align: center;
      color: rgba(255, 255, 255, 0.4);
      padding: 40px;
    }
  }
}

.playlist-panel {
  .playlist-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 20px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    
    h3 {
      font-size: 16px;
      color: #fff;
      margin: 0;
    }
    
    .header-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      
      .el-button {
        color: rgba(255, 255, 255, 0.6);
        padding: 4px;
        
        &:hover {
          color: #fff;
        }
      }
    }
  }
  
  .playlist-content {
    max-height: 400px;
    overflow-y: auto;
    
    .playlist-item {
      display: flex;
      align-items: center;
      padding: 12px 20px;
      cursor: pointer;
      transition: background 0.2s ease;
      
      &:hover {
        background: rgba(255, 255, 255, 0.05);
      }
      
      &.playing {
        .item-number,
        .item-name {
          color: #667eea;
        }
      }
      
      .item-number {
        width: 30px;
        font-size: 12px;
        color: rgba(255, 255, 255, 0.4);
        
        .playing-icon {
          animation: pulse 1s ease-in-out infinite;
        }
      }
      
      .item-info {
        flex: 1;
        min-width: 0;
        
        .item-name {
          font-size: 14px;
          color: rgba(255, 255, 255, 0.9);
          margin-bottom: 2px;
        }
        
        .item-artist {
          font-size: 12px;
          color: rgba(255, 255, 255, 0.5);
        }
      }
      
      .item-delete {
        opacity: 0;
        color: rgba(255, 255, 255, 0.4);
        padding: 4px;
        
        &:hover {
          color: #f56c6c;
        }
      }
      
      &:hover .item-delete {
        opacity: 1;
      }
    }
    
    .empty-playlist {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      color: rgba(255, 255, 255, 0.4);
      
      p {
        margin-top: 12px;
        font-size: 14px;
      }
    }
  }
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}

.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(20px);
  opacity: 0;
}
</style>
