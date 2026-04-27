<template>
  <div class="app-container">
    <router-view />
    <MusicPlayer v-if="currentSong" />
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { usePlayerStore } from '@/stores/player'
import { useUserStore } from '@/stores/user'
import MusicPlayer from '@/components/MusicPlayer/index.vue'

const playerStore = usePlayerStore()
const userStore = useUserStore()
const currentSong = computed(() => playerStore.currentSong)

onMounted(async () => {
  if (userStore.cookie) {
    await userStore.checkLoginStatus()
  }
})
</script>

<style lang="scss" scoped>
.app-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
  position: relative;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: url('https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=abstract%20music%20notes%20floating%20in%20dark%20blue%20purple%20gradient%20background%20subtle%20pattern&image_size=landscape_16_9') center/cover no-repeat;
    opacity: 0.1;
    pointer-events: none;
  }
}
</style>
