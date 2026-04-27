<template>
  <div class="home-container">
    <NavBar />
    
    <div class="main-content">
      <div class="banner-section">
        <div class="banner-content">
          <h1>探索音乐世界</h1>
          <p>发现您喜欢的音乐，享受沉浸式的听觉体验</p>
          <el-button type="primary" class="discover-btn" @click="goDiscover">
            开始探索
          </el-button>
        </div>
      </div>
      
      <div class="section">
        <div class="section-header">
          <h2>每日推荐</h2>
          <el-button type="text" @click="goSearch">
            查看更多 <el-icon><ArrowRight /></el-icon>
          </el-button>
        </div>
        <div class="song-list" v-if="dailySongs.length > 0">
          <div 
            v-for="(song, index) in dailySongs" 
            :key="song.id"
            class="song-item glass-effect"
            @click="playSong(song)"
          >
            <div class="song-cover">
              <img 
                :src="song.al?.picUrl ? song.al.picUrl + '?param=200y200' : ''" 
                :alt="song.name"
              />
              <div class="play-overlay">
                <el-icon :size="32"><VideoPlay /></el-icon>
              </div>
            </div>
            <div class="song-info">
              <div class="song-name ellipsis">{{ song.name }}</div>
              <div class="artist-name ellipsis">
                {{ song.ar?.map(a => a.name).join(' / ') }}
              </div>
            </div>
          </div>
        </div>
        <div class="empty-state" v-else>
          <el-icon :size="48"><DocumentRemove /></el-icon>
          <p>暂无推荐歌曲</p>
        </div>
      </div>
      
      <div class="section">
        <div class="section-header">
          <h2>推荐歌单</h2>
          <el-button type="text" @click="goSearch">
            查看更多 <el-icon><ArrowRight /></el-icon>
          </el-button>
        </div>
        <div class="playlist-grid" v-if="recommendPlaylists.length > 0">
          <div 
            v-for="playlist in recommendPlaylists" 
            :key="playlist.id"
            class="playlist-item glass-effect hover-scale"
            @click="goPlaylist(playlist.id)"
          >
            <div class="playlist-cover">
              <img 
                :src="playlist.picUrl ? playlist.picUrl + '?param=300y300' : ''" 
                :alt="playlist.name"
              />
              <div class="play-count">
                <el-icon><Headset /></el-icon>
                {{ formatPlayCount(playlist.playCount) }}
              </div>
              <div class="play-overlay">
                <el-icon :size="48"><VideoPlay /></el-icon>
              </div>
            </div>
            <div class="playlist-info">
              <div class="playlist-name ellipsis-2">{{ playlist.name }}</div>
            </div>
          </div>
        </div>
        <div class="empty-state" v-else>
          <el-icon :size="48"><DocumentRemove /></el-icon>
          <p>暂无推荐歌单</p>
        </div>
      </div>
      
      <div class="section">
        <div class="section-header">
          <h2>热门歌单</h2>
          <el-button type="text" @click="goSearch">
            查看更多 <el-icon><ArrowRight /></el-icon>
          </el-button>
        </div>
        <div class="playlist-grid" v-if="hotPlaylists.length > 0">
          <div 
            v-for="playlist in hotPlaylists" 
            :key="playlist.id"
            class="playlist-item glass-effect hover-scale"
            @click="goPlaylist(playlist.id)"
          >
            <div class="playlist-cover">
              <img 
                :src="playlist.coverImgUrl ? playlist.coverImgUrl + '?param=300y300' : ''" 
                :alt="playlist.name"
              />
              <div class="play-count">
                <el-icon><Headset /></el-icon>
                {{ formatPlayCount(playlist.playCount) }}
              </div>
              <div class="play-overlay">
                <el-icon :size="48"><VideoPlay /></el-icon>
              </div>
            </div>
            <div class="playlist-info">
              <div class="playlist-name ellipsis-2">{{ playlist.name }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { usePlayerStore } from '@/stores/player'
import { getRecommendPlaylist, getHotPlaylist } from '@/api/playlist'
import { getDailyRecommend } from '@/api/user'
import NavBar from '@/components/NavBar/index.vue'
import {
  ArrowRight, VideoPlay, DocumentRemove, Headset
} from '@element-plus/icons-vue'

const router = useRouter()
const playerStore = usePlayerStore()

const dailySongs = ref([])
const recommendPlaylists = ref([])
const hotPlaylists = ref([])

const fetchData = async () => {
  try {
    const [dailyRes, recommendRes, hotRes] = await Promise.all([
      getDailyRecommend().catch(() => ({ data: { data: { dailySongs: [] } } })),
      getRecommendPlaylist().catch(() => ({ data: { result: [] } })),
      getHotPlaylist(12).catch(() => ({ data: { playlists: [] } }))
    ])
    
    dailySongs.value = dailyRes.data?.data?.dailySongs || dailyRes.data?.dailySongs || []
    recommendPlaylists.value = recommendRes.data?.result || []
    hotPlaylists.value = hotRes.data?.playlists || []
  } catch (error) {
    console.error('获取数据失败:', error)
  }
}

const formatPlayCount = (count) => {
  if (!count) return '0'
  if (count >= 100000000) {
    return (count / 100000000).toFixed(1) + '亿'
  } else if (count >= 10000) {
    return (count / 10000).toFixed(1) + '万'
  }
  return count.toString()
}

const playSong = (song) => {
  playerStore.addToPlaylist(song)
  playerStore.playSong(song)
}

const goDiscover = () => {
  router.push('/search')
}

const goSearch = () => {
  router.push('/search')
}

const goPlaylist = (id) => {
  router.push(`/playlist/${id}`)
}

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.home-container {
  min-height: 100vh;
  padding-bottom: 100px;
}

.main-content {
  padding-top: 80px;
  padding-left: 40px;
  padding-right: 40px;
}

.banner-section {
  margin-bottom: 40px;
  border-radius: 24px;
  overflow: hidden;
  position: relative;
  height: 300px;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(135deg, rgba(102, 126, 234, 0.8) 0%, rgba(118, 75, 162, 0.8) 100%),
                url('https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=concert%20stage%20with%20colorful%20lights%20and%20music%20notes%20flying%20in%20the%20air&image_size=landscape_16_9') center/cover no-repeat;
    opacity: 0.9;
  }
  
  .banner-content {
    position: relative;
    z-index: 1;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    text-align: center;
    color: #fff;
    
    h1 {
      font-size: 48px;
      font-weight: 700;
      margin-bottom: 16px;
      text-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
    }
    
    p {
      font-size: 18px;
      opacity: 0.9;
      margin-bottom: 32px;
    }
    
    .discover-btn {
      background: #fff;
      color: #667eea;
      border: none;
      border-radius: 30px;
      padding: 14px 40px;
      font-size: 16px;
      font-weight: 600;
      
      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 30px rgba(0, 0, 0, 0.2);
      }
    }
  }
}

.section {
  margin-bottom: 48px;
  
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 24px;
    
    h2 {
      font-size: 24px;
      color: #fff;
      font-weight: 600;
      margin: 0;
    }
    
    .el-button {
      color: rgba(255, 255, 255, 0.6);
      font-size: 14px;
      
      &:hover {
        color: #667eea;
      }
    }
  }
}

.song-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 20px;
}

.song-item {
  border-radius: 16px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.3);
    
    .play-overlay {
      opacity: 1;
    }
  }
  
  .song-cover {
    width: 100%;
    aspect-ratio: 1;
    border-radius: 12px;
    overflow: hidden;
    position: relative;
    margin-bottom: 12px;
    
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    
    .play-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      opacity: 0;
      transition: opacity 0.3s ease;
    }
  }
  
  .song-info {
    .song-name {
      font-size: 14px;
      color: #fff;
      margin-bottom: 4px;
      font-weight: 500;
    }
    
    .artist-name {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.5);
    }
  }
}

.playlist-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 24px;
}

.playlist-item {
  border-radius: 16px;
  overflow: hidden;
  cursor: pointer;
  
  .playlist-cover {
    width: 100%;
    aspect-ratio: 1;
    position: relative;
    overflow: hidden;
    
    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    
    .play-count {
      position: absolute;
      top: 8px;
      right: 8px;
      background: rgba(0, 0, 0, 0.6);
      color: #fff;
      font-size: 12px;
      padding: 4px 8px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      gap: 4px;
    }
    
    .play-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.4);
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
      opacity: 0;
      transition: opacity 0.3s ease;
    }
  }
  
  &:hover .play-overlay {
    opacity: 1;
  }
  
  .playlist-info {
    padding: 12px;
    
    .playlist-name {
      font-size: 14px;
      color: #fff;
      font-weight: 500;
      line-height: 1.5;
    }
  }
}

.empty-state {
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
</style>
