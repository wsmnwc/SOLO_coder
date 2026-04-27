import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login/index.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/Home/index.vue'),
    meta: { title: '首页' }
  },
  {
    path: '/search',
    name: 'Search',
    component: () => import('@/views/Search/index.vue'),
    meta: { title: '搜索' }
  },
  {
    path: '/playlist/:id',
    name: 'Playlist',
    component: () => import('@/views/Playlist/index.vue'),
    meta: { title: '歌单详情' }
  },
  {
    path: '/user',
    name: 'User',
    component: () => import('@/views/User/index.vue'),
    meta: { title: '个人中心', requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, _from, next) => {
  document.title = `${to.meta.title || '音乐播放器'}`
  
  const userStore = useUserStore()
  const isLoggedIn = userStore.isLoggedIn
  
  if (to.meta.requiresAuth && !isLoggedIn) {
    userStore.setLoginRedirect(to.fullPath)
    next('/login')
  } else if (to.path === '/login' && isLoggedIn) {
    const redirectUrl = userStore.getLoginRedirect()
    userStore.clearLoginRedirect()
    next(redirectUrl)
  } else {
    next()
  }
})

export default router
