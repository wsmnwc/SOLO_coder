<template>
  <div class="search-container">
    <NavBar />
    
    <div class="main-content">
      <div class="search-header">
        <div class="search-box glass-effect">
          <el-icon><Search /></el-icon>
          <input 
            type="text" 
            placeholder="搜索音乐、歌手、歌单、MV..."
            v-model="keyword"
            @keyup.enter="doSearch"
          />
          <el-button type="primary" @click="doSearch" :loading="loading">
            搜索
          </el-button>
        </div>
      </div>
      
      <div class="hot-search-section" v-if="!hasSearched && hotSearchList.length > 0">
        <h3 class="section-title">热门搜索</h3>
        <div class="hot-search-tags">
          <el-tag 
            v-for="(item, index) in hotSearchList.slice(0, 20)" 
            :key="index"
            class="hot-tag"
            :class="{ 'top-three': index < 3 }"
            @click="searchByKeyword(item.searchWord)"
          >
            <span class="rank" v-if="index < 3">{{ index + 1 }}</span>
            {{ item.searchWord }}
            <span class="hot-score" v-if="item.score">{{ formatScore(item.score) }}</span>
          </el-tag>
        </div>
      </div>
      
      <div class="search-results" v-if="hasSearched">
        <el-tabs v-model="activeTab" class="search-tabs">
          <el-tab-pane label="单曲" name="song">
            <div class="song-table-wrapper glass-effect">
              <el-table 
                :data="songResults" 
                style="width: 100%"
                :row-class-name="tableRowClassName"
                @row-click="handleRowClick"
              >
                <el-table-column prop="index" label="#" width="60" align="center">
                  <template #default="{ $index, row }">
                    <span v-if="playerStore.currentSong?.id === row.id" class="playing-icon">
                      <el-icon><Aim /></el-icon>
                    </span>
                    <span v-else>{{ $index + 1 }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="name" label="歌曲" min-width="200">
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
              v-if="songTotal > 0"
              v-model:current-page="songPage"
              :page-size="songLimit"
              :total="songTotal"
              layout="prev, pager, next"
              @current-change="handleSongPageChange"
              class="pagination"
            />
          </el-tab-pane>
          
          <el-tab-pane label="歌单" name="playlist">
            <div class="playlist-grid">
              <div 
                v-for="playlist in playlistResults" 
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
                </div>
                <div class="playlist-info">
                  <div class="playlist-name ellipsis-2">{{ playlist.name }}</div>
                </div>
              </div>
            </div>
            
            <el-pagination
              v-if="playlistTotal > 0"
              v-model:current-page="playlistPage"
              :page-size="playlistLimit"
              :total="playlistTotal"
              layout="prev, pager, next"
              @current-change="handlePlaylistPageChange"
              class="pagination"
            />
          </el-tab-pane>
        </el-tabs>
      </div>
      
      <div class="empty-state" v-if="hasSearched && songResults.length === 0 && playlistResults.length === 0">
        <el-icon :size="64"><Search /></el-icon>
        <p>没有找到相关内容</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePlayerStore } from '@/stores/player'
import { search, getHotSearchDetail } from '@/api/search'
import NavBar from '@/components/NavBar/index.vue'
import {
  Search, Aim, VideoPlay, Plus, Headset
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const playerStore = usePlayerStore()

const keyword = ref('')
const activeTab = ref('song')
const loading = ref(false)
const hasSearched = ref(false)
const hotSearchList = ref([])

const songResults = ref([])
const songTotal = ref(0)
const songPage = ref(1)
const songLimit = ref(30)

const playlistResults = ref([])
const playlistTotal = ref(0)
const playlistPage = ref(1)
const playlistLimit = ref(30)

const fetchHotSearch = async () => {
  try {
    const res = await getHotSearchDetail()
    if (res.data) {
      hotSearchList.value = res.data || []
    }
  } catch (error) {
    console.error('获取热门搜索失败:', error)
  }
}

const doSearch = async () => {
  if (!keyword.value.trim()) return
  
  loading.value = true
  hasSearched.value = true
  
  try {
    const [songRes, playlistRes] = await Promise.all([
      search(keyword.value, 1, songLimit.value, (songPage.value - 1) * songLimit.value),
      search(keyword.value, 1000, playlistLimit.value, (playlistPage.value - 1) * playlistLimit.value)
    ])
    
    if (songRes.data?.songs) {
      songResults.value = songRes.data.songs
      songTotal.value = songRes.data.songCount || 0
    }
    
    if (playlistRes.data?.playlists) {
      playlistResults.value = playlistRes.data.playlists
      playlistTotal.value = playlistRes.data.playlistCount || 0
    }
  } catch (error) {
    console.error('搜索失败:', error)
  } finally {
    loading.value = false
  }
}

const searchByKeyword = (word) => {
  keyword.value = word
  songPage.value = 1
  playlistPage.value = 1
  doSearch()
}

const tableRowClassName = ({ row }) => {
  if (playerStore.currentSong?.id === row.id) {
    return 'playing-row'
  }
  return ''
}

const formatDuration = (ms) => {
  if (!ms) return '00:00'
  const seconds = Math.floor(ms / 1000)
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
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

const formatScore = (score) => {
  if (!score) return ''
  if (score >= 10000000) {
    return (score / 10000).toFixed(0) + '万'
  }
  return score.toString()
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
}

const goPlaylist = (id) => {
  router.push(`/playlist/${id}`)
}

const handleSongPageChange = (page) => {
  songPage.value = page
  doSearch()
}

const handlePlaylistPageChange = (page) => {
  playlistPage.value = page
  doSearch()
}

watch(() => route.query.keyword, (newKeyword) => {
  if (newKeyword) {
    keyword.value = newKeyword
    songPage.value = 1
    playlistPage.value = 1
    doSearch()
  }
}, { immediate: true })

onMounted(() => {
  if (!route.query.keyword) {
    fetchHotSearch()
  }
})
</script>

<style lang="scss" scoped>
.search-container {
  min-height: 100vh;
  padding-bottom: 100px;
}

.main-content {
  padding-top: 80px;
  padding-left: 40px;
  padding-right: 40px;
}

.search-header {
  margin-bottom: 32px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 16px 24px;
  border-radius: 16px;
  max-width: 800px;
  margin: 0 auto;
  
  .el-icon {
    color: rgba(255, 255, 255, 0.6);
    font-size: 20px;
  }
  
  input {
    flex: 1;
    background: transparent;
    border: none;
    outline: none;
    color: #fff;
    font-size: 16px;
    
    &::placeholder {
      color: rgba(255, 255, 255, 0.4);
    }
  }
  
  .el-button {
    border-radius: 20px;
    padding: 10px 28px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border: none;
    font-weight: 500;
    
    &:hover {
      transform: scale(1.05);
    }
  }
}

.hot-search-section {
  margin-bottom: 40px;
  
  .section-title {
    font-size: 20px;
    color: #fff;
    margin-bottom: 20px;
    font-weight: 600;
  }
}

.hot-search-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.hot-tag {
  cursor: pointer;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.8);
  border-radius: 20px;
  padding: 8px 16px;
  transition: all 0.3s ease;
  
  &:hover {
    background: rgba(102, 126, 234, 0.3);
    border-color: #667eea;
    color: #fff;
  }
  
  &.top-three {
    background: rgba(102, 126, 234, 0.2);
    border-color: rgba(102, 126, 234, 0.5);
    
    .rank {
      color: #667eea;
      font-weight: 600;
      margin-right: 6px;
    }
  }
  
  .hot-score {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.5);
    margin-left: 8px;
  }
}

.search-results {
  .search-tabs {
    :deep(.el-tabs__header) {
      margin-bottom: 24px;
    }
    
    :deep(.el-tabs__nav-wrap::after) {
      display: none;
    }
    
    :deep(.el-tabs__item) {
      color: rgba(255, 255, 255, 0.6);
      font-size: 16px;
      font-weight: 500;
      height: 40px;
      line-height: 40px;
      
      &.is-active {
        color: #fff;
      }
    }
    
    :deep(.el-tabs__active-bar) {
      background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
      height: 3px;
      border-radius: 2px;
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

.pagination {
  margin-top: 24px;
  display: flex;
  justify-content: center;
  
  :deep(.el-pagination__total),
  :deep(.el-pagination__jump) {
    color: rgba(255, 255, 255, 0.6);
  }
  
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
    
    &.is-disabled {
      background: rgba(255, 255, 255, 0.05);
      color: rgba(255, 255, 255, 0.3);
    }
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 20px;
  color: rgba(255, 255, 255, 0.4);
  
  p {
    margin-top: 16px;
    font-size: 16px;
  }
}
</style>
