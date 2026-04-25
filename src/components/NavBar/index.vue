<template>
  <div class="nav-bar glass-effect">
    <div class="nav-left">
      <div class="logo" @click="goHome">
        <el-icon :size="28"><Headset /></el-icon>
        <span class="logo-text">音乐播放器</span>
      </div>
    </div>
    
    <div class="nav-center">
      <div class="search-box" @click="goSearch">
        <el-icon><Search /></el-icon>
        <input 
          type="text" 
          placeholder="搜索音乐、歌手、歌单..."
          v-model="searchKeyword"
          @keyup.enter="handleSearch"
          @click.stop
        />
      </div>
    </div>
    
    <div class="nav-right">
      <div class="user-info" v-if="userStore.isLoggedIn">
        <el-avatar :size="36" :src="userStore.avatarUrl">
          <el-icon><User /></el-icon>
        </el-avatar>
        <span class="user-name">{{ userStore.nickname }}</span>
        <el-dropdown @command="handleCommand">
          <el-icon class="dropdown-icon"><ArrowDown /></el-icon>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">
                <el-icon><User /></el-icon>
                <span>个人中心</span>
              </el-dropdown-item>
              <el-dropdown-item command="logout" divided>
                <el-icon><SwitchButton /></el-icon>
                <span>退出登录</span>
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
      <el-button 
        type="primary" 
        class="login-btn" 
        v-else
        @click="goLogin"
      >
        登录
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import {
  Headset, Search, User, ArrowDown, SwitchButton
} from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()
const searchKeyword = ref('')

const goHome = () => {
  router.push('/')
}

const goLogin = () => {
  router.push('/login')
}

const goSearch = () => {
  if (searchKeyword.value) {
    router.push({ path: '/search', query: { keyword: searchKeyword.value } })
  } else {
    router.push('/search')
  }
}

const handleSearch = () => {
  if (searchKeyword.value.trim()) {
    router.push({ path: '/search', query: { keyword: searchKeyword.value } })
  }
}

const handleCommand = (command) => {
  switch (command) {
    case 'profile':
      router.push('/user')
      break
    case 'logout':
      userStore.doLogout().then(() => {
        router.push('/login')
      })
      break
  }
}
</script>

<style lang="scss" scoped>
.nav-bar {
  height: 64px;
  padding: 0 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 999;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.nav-left {
  display: flex;
  align-items: center;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  color: #fff;
  
  .logo-text {
    font-size: 20px;
    font-weight: 600;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }
}

.nav-center {
  flex: 1;
  max-width: 500px;
  margin: 0 40px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 10px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 24px;
  padding: 10px 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid transparent;
  
  &:hover {
    background: rgba(255, 255, 255, 0.15);
    border-color: rgba(102, 126, 234, 0.5);
  }
  
  .el-icon {
    color: rgba(255, 255, 255, 0.6);
  }
  
  input {
    flex: 1;
    background: transparent;
    border: none;
    outline: none;
    color: #fff;
    font-size: 14px;
    
    &::placeholder {
      color: rgba(255, 255, 255, 0.4);
    }
  }
}

.nav-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  
  .user-name {
    color: rgba(255, 255, 255, 0.9);
    font-size: 14px;
    max-width: 100px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  
  .dropdown-icon {
    color: rgba(255, 255, 255, 0.6);
    font-size: 12px;
  }
}

.login-btn {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  border-radius: 20px;
  padding: 10px 28px;
  font-size: 14px;
  font-weight: 500;
  
  &:hover {
    transform: scale(1.05);
  }
}
</style>
