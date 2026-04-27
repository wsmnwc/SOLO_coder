<template>
  <div class="user-container">
    <NavBar />
    
    <div class="main-content">
      <div class="user-profile" v-if="userStore.userInfo">
        <div class="profile-card glass-effect">
          <div class="profile-header">
            <el-avatar :size="100" :src="userStore.avatarUrl">
              <el-icon :size="48"><User /></el-icon>
            </el-avatar>
            <div class="user-info">
              <h1 class="user-name">{{ userStore.nickname }}</h1>
              <div class="user-level" v-if="userLevel">
                <el-tag type="primary" size="small">
                  Lv.{{ userLevel.level }}
                </el-tag>
                <div class="level-progress">
                  <el-progress 
                    :percentage="levelPercentage"
                    :show-text="false"
                    :stroke-width="8"
                    :color="'linear-gradient(90deg, #667eea 0%, #764ba2 100%)'"
                  />
                  <span class="level-text">
                    {{ userLevel.levelInfo?.nowPlayCount || 0 }} / {{ userLevel.levelInfo?.nextPlayCount || 0 }}
                  </span>
                </div>
              </div>
              <div class="user-stats">
                <div class="stat-item">
                  <span class="stat-value">{{ formatCount(userStore.userInfo.listenSongs || 0) }}</span>
                  <span class="stat-label">听歌</span>
                </div>
                <div class="stat-item" v-if="userStore.userInfo.createDays">
                  <span class="stat-value">{{ userStore.userInfo.createDays }}</span>
                  <span class="stat-label">天数</span>
                </div>
              </div>
            </div>
          </div>
          
          <div class="profile-actions">
            <el-button type="primary" @click="refreshData">
              <el-icon><Refresh /></el-icon>
              刷新数据
            </el-button>
            <el-button @click="handleLogout">
              <el-icon><SwitchButton /></el-icon>
              退出登录
            </el-button>
          </div>
        </div>
      </div>
      
      <div class="user-playlists" v-if="userPlaylists.length > 0">
        <div class="section-header">
          <h2>我的歌单</h2>
        </div>
        <div class="playlist-grid">
          <div 
            v-for="playlist in userPlaylists" 
            :key="playlist.id"
            class="playlist-item glass-effect hover-scale"
            @click="goPlaylist(playlist.id)"
          >
            <div class="playlist-cover">
              <img 
                :src="playlist.coverImgUrl ? playlist.coverImgUrl + '?param=300y300' : ''" 
                :alt="playlist.name"
              />
              <div class="track-count">
                <el-icon><Headset /></el-icon>
                {{ playlist.trackCount }} 首
              </div>
              <div class="play-overlay">
                <el-icon :size="48"><VideoPlay /></el-icon>
              </div>
            </div>
            <div class="playlist-info">
              <div class="playlist-name ellipsis-2">{{ playlist.name }}</div>
              <div class="playlist-playcount">
                {{ formatPlayCount(playlist.playCount) }} 播放
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <div class="empty-state" v-else-if="!loading">
        <el-icon :size="64"><DocumentRemove /></el-icon>
        <p>暂无歌单数据</p>
      </div>
      
      <div class="loading-state" v-else>
        <el-icon :size="48" class="loading-icon"><Loading /></el-icon>
        <p>加载中...</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { getUserPlaylist, getUserLevel } from '@/api/user'
import NavBar from '@/components/NavBar/index.vue'
import {
  User, Refresh, SwitchButton, Headset, VideoPlay, DocumentRemove, Loading
} from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

const userPlaylists = ref([])
const userLevel = ref(null)
const loading = ref(false)

const levelPercentage = computed(() => {
  if (!userLevel.value?.levelInfo) return 0
  const { nowPlayCount, nextPlayCount } = userLevel.value.levelInfo
  if (!nextPlayCount || nextPlayCount === 0) return 100
  return Math.min((nowPlayCount / nextPlayCount) * 100, 100)
})

const formatCount = (count) => {
  if (!count) return '0'
  if (count >= 10000) {
    return (count / 10000).toFixed(1) + '万'
  }
  return count.toString()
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

const fetchUserData = async () => {
  if (!userStore.userId) return
  
  loading.value = true
  
  try {
    const [playlistRes, levelRes] = await Promise.all([
      getUserPlaylist(userStore.userId).catch(() => ({ data: { playlist: [] } })),
      getUserLevel().catch(() => ({ data: null }))
    ])
    
    if (playlistRes.data?.playlist) {
      userPlaylists.value = playlistRes.data.playlist.filter((p: any) => 
        p.userId === userStore.userId || p.subscribed
      )
    }
    
    if (levelRes.data) {
      userLevel.value = levelRes.data
    }
  } catch (error) {
    console.error('获取用户数据失败:', error)
  } finally {
    loading.value = false
  }
}

const refreshData = async () => {
  await userStore.checkLoginStatus()
  await fetchUserData()
  ElMessage.success('数据已刷新')
}

const goPlaylist = (id) => {
  router.push(`/playlist/${id}`)
}

const handleLogout = async () => {
  try {
    await ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await userStore.doLogout()
    router.push('/login')
    ElMessage.success('已退出登录')
  } catch (error) {
    if (error !== 'cancel') {
      console.error('退出登录失败:', error)
    }
  }
}

onMounted(async () => {
  if (!userStore.isLoggedIn) {
    const loggedIn = await userStore.checkLoginStatus()
    if (!loggedIn) {
      router.push('/login')
      return
    }
  }
  
  fetchUserData()
})
</script>

<style lang="scss" scoped>
.user-container {
  min-height: 100vh;
  padding-bottom: 100px;
}

.main-content {
  padding-top: 80px;
  padding-left: 40px;
  padding-right: 40px;
  max-width: 1200px;
  margin: 0 auto;
}

.user-profile {
  margin-bottom: 40px;
}

.profile-card {
  border-radius: 24px;
  padding: 32px;
}

.profile-header {
  display: flex;
  gap: 32px;
  align-items: flex-start;
}

:deep(.el-avatar) {
  border: 4px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
}

.user-info {
  flex: 1;
  
  .user-name {
    font-size: 28px;
    color: #fff;
    margin: 0 0 16px 0;
    font-weight: 600;
  }
}

.user-level {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
  
  :deep(.el-tag) {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border: none;
    padding: 6px 16px;
    font-weight: 600;
  }
  
  .level-progress {
    flex: 1;
    max-width: 300px;
    display: flex;
    align-items: center;
    gap: 12px;
    
    .level-text {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.5);
      white-space: nowrap;
    }
  }
}

.user-stats {
  display: flex;
  gap: 32px;
  
  .stat-item {
    display: flex;
    flex-direction: column;
    gap: 4px;
    
    .stat-value {
      font-size: 32px;
      font-weight: 700;
      color: #fff;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    
    .stat-label {
      font-size: 14px;
      color: rgba(255, 255, 255, 0.5);
    }
  }
}

.profile-actions {
  display: flex;
  gap: 12px;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  
  .el-button {
    border-radius: 20px;
    padding: 10px 24px;
    
    &.el-button--primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border: none;
      
      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
      }
    }
  }
}

.user-playlists {
  .section-header {
    margin-bottom: 24px;
    
    h2 {
      font-size: 20px;
      color: #fff;
      margin: 0;
      font-weight: 600;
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
    
    .track-count {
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
      margin-bottom: 4px;
    }
    
    .playlist-playcount {
      font-size: 12px;
      color: rgba(255, 255, 255, 0.5);
    }
  }
}

.loading-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100px 20px;
  color: rgba(255, 255, 255, 0.4);
  
  .loading-icon {
    animation: rotate 1s linear infinite;
  }
  
  p {
    margin-top: 16px;
    font-size: 16px;
  }
}
</style>
