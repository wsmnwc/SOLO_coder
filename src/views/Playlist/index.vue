<template>
  <div class="playlist-container">
    <NavBar />
    
    <div class="main-content">
      <div class="playlist-detail" v-if="playlistDetail">
        <div class="playlist-header glass-effect">
          <div class="playlist-cover">
            <img 
              :src="playlistDetail.coverImgUrl ? playlistDetail.coverImgUrl + '?param=400y400' : ''" 
              :alt="playlistDetail.name"
            />
          </div>
          <div class="playlist-info">
            <div class="info-header">
              <span class="playlist-type">歌单</span>
              <h1 class="playlist-name">{{ playlistDetail.name }}</h1>
            </div>
            
            <div class="creator-info" v-if="playlistDetail.creator">
              <el-avatar :size="32" :src="playlistDetail.creator.avatarUrl">
                <el-icon><User /></el-icon>
              </el-avatar>
              <span class="creator-name">{{ playlistDetail.creator.nickname }}</span>
              <span class="create-time">{{ formatDate(playlistDetail.createTime) }} 创建</span>
            </div>
            
            <div class="playlist-stats">
              <div class="stat-item">
                <el-icon><Headset /></el-icon>
                <span>{{ formatPlayCount(playlistDetail.playCount) }} 播放</span>
              </div>
              <div class="stat-item">
                <el-icon><Share /></el-icon>
                <span>{{ formatPlayCount(playlistDetail.shareCount) }} 分享</span>
              </div>
              <div class="stat-item">
                <el-icon><Star /></el-icon>
                <span>{{ formatPlayCount(playlistDetail.subscribedCount) }} 收藏</span>
              </div>
            </div>
            
            <div class="playlist-tags" v-if="playlistDetail.tags?.length > 0">
              <el-tag 
                v-for="tag in playlistDetail.tags" 
                :key="tag"
                class="tag-item"
                size="small"
              >
                {{ tag }}
              </el-tag>
            </div>
            
            <div class="playlist-description" v-if="playlistDetail.description">
              {{ playlistDetail.description }}
            </div>
            
            <div class="action-btns">
              <el-button type="primary" size="large" class="play-all-btn" @click="playAll">
                <el-icon><VideoPlay /></el-icon>
                播放全部
              </el-button>
              <el-button size="large" class="action-btn" @click="playRandom">
                <el-icon><RefreshRight /></el-icon>
                随机播放
              </el-button>
              <el-button size="large" class="action-btn" :type="playlistDetail.subscribed ? 'primary' : 'default'" @click="toggleSubscribe">
                <el-icon><Star /></el-icon>
                {{ playlistDetail.subscribed ? '已收藏' : '收藏' }}
              </el-button>
            </div>
          </div>
        </div>
        
        <div class="tracks-section">
          <div class="section-header">
            <h2>歌曲列表 ({{ trackCount }})</h2>
            <div class="header-actions">
              <el-checkbox v-model="selectAll" @change="handleSelectAll">
                全选
              </el-checkbox>
              <el-button type="text" v-if="selectedIds.length > 0" @click="playSelected">
                <el-icon><VideoPlay /></el-icon>
                播放选中
              </el-button>
            </div>
          </div>
          
          <div class="song-table-wrapper glass-effect">
            <el-table 
              :data="tracks" 
              style="width: 100%"
              :row-class-name="tableRowClassName"
              @row-click="handleRowClick"
            >
              <el-table-column width="50" align="center">
                <template #default="{ row }">
                  <el-checkbox 
                    :model-value="selectedIds.includes(row.id)"
                    @change="(val) => handleSelectRow(row.id, val)"
                    @click.stop
                  />
                </template>
              </el-table-column>
              <el-table-column prop="index" label="#" width="60" align="center">
                <template #default="{ $index, row }">
                  <span v-if="playerStore.currentSong?.id === row.id" class="playing-icon">
                    <el-icon><Aim /></el-icon>
                  </span>
                  <span v-else>{{ $index + 1 }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="name" label="歌曲" min-width="250">
                <template #default="{ row }">
                  <div class="song-cell">
                    <img 
                      class="song-cover"
                      :src="row.al?.picUrl ? row.al.picUrl + '?param=100y100' : ''" 
                      :alt="row.name"
                    />
                    <div class="song-info">
                      <div class="song-name">{{ row.name }}</div>
                      <div class="song-artists">{{ row.ar?.map(a => a.name).join(' / ') }}</div>
                    </div>
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="al" label="专辑" min-width="200">
                <template #default="{ row }">
                  {{ row.al?.name }}
                </template>
              </el-table-column>
              <el-table-column prop="dt" label="时长" width="100" align="center">
                <template #default="{ row }">
                  {{ formatDuration(row.dt) }}
                </template>
              </el-table-column>
              <el-table-column label="操作" width="120" align="center">
                <template #default="{ row }">
                  <el-button type="text" @click.stop="playSingleSong(row)">
                    <el-icon><VideoPlay /></el-icon>
                  </el-button>
                  <el-button type="text" @click.stop="addToPlaylist(row)">
                    <el-icon><Plus /></el-icon>
                  </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
          
          <el-pagination
            v-if="trackCount > pageSize"
            v-model:current-page="currentPage"
            :page-size="pageSize"
            :total="trackCount"
            layout="prev, pager, next"
            @current-change="handlePageChange"
            class="pagination"
          />
        </div>
      </div>
      
      <div class="loading-state" v-else-if="loading">
        <el-icon :size="48" class="loading-icon"><Loading /></el-icon>
        <p>加载中...</p>
      </div>
      
      <div class="empty-state" v-else>
        <el-icon :size="64"><DocumentRemove /></el-icon>
        <p>歌单不存在或加载失败</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { usePlayerStore } from '@/stores/player'
import { getPlaylistDetail, getPlaylistTracks } from '@/api/playlist'
import NavBar from '@/components/NavBar/index.vue'
import {
  User, Headset, Share, Star, VideoPlay, RefreshRight, Aim, Plus,
  DocumentRemove, Loading
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const playerStore = usePlayerStore()

const playlistDetail = ref(null)
const tracks = ref([])
const trackCount = ref(0)
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(50)
const selectAll = ref(false)
const selectedIds = ref([])

const fetchPlaylistDetail = async () => {
  const id = route.params.id
  if (!id) return
  
  loading.value = true
  
  try {
    const detailRes = await getPlaylistDetail(id)
    
    if (detailRes.data?.playlist) {
      playlistDetail.value = detailRes.data.playlist
      trackCount.value = detailRes.data.playlist.trackCount || 0
      
      await fetchTracks()
    }
  } catch (error) {
    console.error('获取歌单详情失败:', error)
  } finally {
    loading.value = false
  }
}

const fetchTracks = async () => {
  const id = route.params.id
  if (!id) return
  
  try {
    const tracksRes = await getPlaylistTracks(id, pageSize.value, (currentPage.value - 1) * pageSize.value)
    
    if (tracksRes.data?.songs) {
      tracks.value = tracksRes.data.songs
    }
  } catch (error) {
    console.error('获取歌曲列表失败:', error)
  }
}

const formatDate = (timestamp) => {
  if (!timestamp) return ''
  const date = new Date(timestamp)
  const year = date.getFullYear()
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const day = date.getDate().toString().padStart(2, '0')
  return `${year}-${month}-${day}`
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

const formatDuration = (ms) => {
  if (!ms) return '00:00'
  const seconds = Math.floor(ms / 1000)
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

const tableRowClassName = ({ row }) => {
  if (playerStore.currentSong?.id === row.id) {
    return 'playing-row'
  }
  return ''
}

const playAll = () => {
  if (tracks.value.length > 0) {
    playerStore.setPlaylist(tracks.value, 0)
    ElMessage.success('开始播放')
  }
}

const playRandom = () => {
  if (tracks.value.length > 0) {
    const shuffled = [...tracks.value].sort(() => Math.random() - 0.5)
    playerStore.setPlaylist(shuffled, 0)
    ElMessage.success('开始随机播放')
  }
}

const toggleSubscribe = () => {
  if (playlistDetail.value) {
    playlistDetail.value.subscribed = !playlistDetail.value.subscribed
    if (playlistDetail.value.subscribed) {
      playlistDetail.value.subscribedCount++
      ElMessage.success('收藏成功')
    } else {
      playlistDetail.value.subscribedCount--
      ElMessage.success('已取消收藏')
    }
  }
}

const handleRowClick = (row) => {
  playSingleSong(row)
}

const playSingleSong = (song) => {
  playerStore.addToPlaylist(song)
  playerStore.playSong(song)
}

const addToPlaylist = (song) => {
  playerStore.addToPlaylist(song)
  ElMessage.success('已添加到播放列表')
}

const handlePageChange = (page) => {
  currentPage.value = page
  fetchTracks()
}

const handleSelectAll = (val) => {
  if (val) {
    selectedIds.value = tracks.value.map(t => t.id)
  } else {
    selectedIds.value = []
  }
}

const handleSelectRow = (id, val) => {
  if (val) {
    if (!selectedIds.value.includes(id)) {
      selectedIds.value.push(id)
    }
  } else {
    const index = selectedIds.value.indexOf(id)
    if (index > -1) {
      selectedIds.value.splice(index, 1)
    }
  }
  
  selectAll.value = selectedIds.value.length === tracks.value.length && tracks.value.length > 0
}

const playSelected = () => {
  const selectedSongs = tracks.value.filter(t => selectedIds.value.includes(t.id))
  if (selectedSongs.length > 0) {
    playerStore.setPlaylist(selectedSongs, 0)
    ElMessage.success(`开始播放 ${selectedSongs.length} 首歌曲`)
  }
}

watch(() => route.params.id, () => {
  fetchPlaylistDetail()
})

onMounted(() => {
  fetchPlaylistDetail()
})
</script>

<style lang="scss" scoped>
.playlist-container {
  min-height: 100vh;
  padding-bottom: 100px;
}

.main-content {
  padding-top: 80px;
  padding-left: 40px;
  padding-right: 40px;
}

.playlist-detail {
  max-width: 1200px;
  margin: 0 auto;
}

.playlist-header {
  display: flex;
  gap: 32px;
  padding: 32px;
  border-radius: 24px;
  margin-bottom: 32px;
}

.playlist-cover {
  width: 250px;
  height: 250px;
  border-radius: 16px;
  overflow: hidden;
  flex-shrink: 0;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.playlist-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.info-header {
  margin-bottom: 16px;
  
  .playlist-type {
    display: inline-block;
    padding: 4px 12px;
    background: rgba(102, 126, 234, 0.2);
    color: #667eea;
    border-radius: 4px;
    font-size: 12px;
    margin-bottom: 12px;
  }
  
  .playlist-name {
    font-size: 28px;
    color: #fff;
    margin: 0;
    font-weight: 600;
    line-height: 1.3;
  }
}

.creator-info {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
  
  .creator-name {
    color: #667eea;
    font-weight: 500;
  }
  
  .create-time {
    color: rgba(255, 255, 255, 0.5);
    font-size: 12px;
  }
}

.playlist-stats {
  display: flex;
  gap: 24px;
  margin-bottom: 16px;
  
  .stat-item {
    display: flex;
    align-items: center;
    gap: 6px;
    color: rgba(255, 255, 255, 0.6);
    font-size: 14px;
  }
}

.playlist-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
  
  .tag-item {
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.7);
  }
}

.playlist-description {
  color: rgba(255, 255, 255, 0.5);
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 24px;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.action-btns {
  display: flex;
  gap: 12px;
  margin-top: auto;
}

.play-all-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 24px;
  padding: 12px 32px;
  font-weight: 600;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
  }
}

.action-btn {
  border-radius: 24px;
  padding: 12px 24px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.8);
  
  &:hover {
    background: rgba(255, 255, 255, 0.15);
    border-color: rgba(102, 126, 234, 0.5);
  }
}

.tracks-section {
  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    
    h2 {
      font-size: 20px;
      color: #fff;
      margin: 0;
      font-weight: 600;
    }
    
    .header-actions {
      display: flex;
      align-items: center;
      gap: 16px;
      
      :deep(.el-checkbox__label) {
        color: rgba(255, 255, 255, 0.7);
      }
      
      .el-button {
        color: rgba(255, 255, 255, 0.7);
        
        &:hover {
          color: #667eea;
        }
      }
    }
  }
}

.song-table-wrapper {
  border-radius: 16px;
  overflow: hidden;
  
  :deep(.el-table) {
    background: transparent;
    
    &::before {
      display: none;
    }
    
    th {
      background: rgba(255, 255, 255, 0.05);
      color: rgba(255, 255, 255, 0.6);
      font-weight: 500;
      border-bottom: none;
      padding: 16px 0;
    }
    
    td {
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      padding: 16px 0;
      color: rgba(255, 255, 255, 0.8);
    }
    
    tr {
      transition: background 0.2s ease;
      
      &:hover > td {
        background: rgba(255, 255, 255, 0.05);
      }
      
      &.playing-row > td {
        background: rgba(102, 126, 234, 0.1);
      }
    }
  }
  
  .playing-icon {
    color: #667eea;
    animation: pulse 1s ease-in-out infinite;
  }
  
  .song-cell {
    display: flex;
    align-items: center;
    gap: 12px;
    
    .song-cover {
      width: 48px;
      height: 48px;
      border-radius: 8px;
      object-fit: cover;
    }
    
    .song-info {
      min-width: 0;
      
      .song-name {
        color: #fff;
        font-weight: 500;
        margin-bottom: 2px;
      }
      
      .song-artists {
        font-size: 12px;
        color: rgba(255, 255, 255, 0.5);
      }
    }
  }
}

.pagination {
  margin-top: 24px;
  display: flex;
  justify-content: center;
  
  :deep(.el-pager li) {
    background: rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.8);
    
    &.is-active {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: #fff;
    }
    
    &:hover:not(.is-active) {
      background: rgba(255, 255, 255, 0.2);
      color: #fff;
    }
  }
  
  :deep(.btn-prev),
  :deep(.btn-next) {
    background: rgba(255, 255, 255, 0.1);
    color: rgba(255, 255, 255, 0.8);
    
    &:hover {
      background: rgba(255, 255, 255, 0.2);
      color: #fff;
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
