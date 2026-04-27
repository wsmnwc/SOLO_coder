<template>
  <div class="login-container">
    <div class="login-card glass-effect">
      <div class="login-header">
        <el-button 
          v-if="hasBackUrl" 
          type="text" 
          class="back-btn" 
          @click="goBack"
        >
          <el-icon><ArrowLeft /></el-icon>
          返回
        </el-button>
        <el-icon :size="48" class="logo-icon"><Headset /></el-icon>
        <h1>音乐播放器</h1>
        <p>登录以享受完整的音乐体验</p>
      </div>
      
      <el-tabs v-model="activeTab" class="login-tabs">
        <el-tab-pane label="手机登录" name="phone">
          <el-form :model="phoneForm" :rules="phoneRules" ref="phoneFormRef" class="login-form">
            <el-form-item prop="phone">
              <el-input 
                v-model="phoneForm.phone" 
                placeholder="请输入手机号"
                size="large"
                prefix-icon="Phone"
              />
            </el-form-item>
            
            <el-form-item prop="captcha">
              <div class="captcha-row">
                <el-input 
                  v-model="phoneForm.captcha" 
                  placeholder="请输入验证码"
                  size="large"
                  prefix-icon="Key"
                />
                <el-button 
                  :disabled="countdown > 0"
                  @click="sendCaptcha"
                  type="primary"
                  size="large"
                  class="send-captcha-btn"
                >
                  {{ countdown > 0 ? `${countdown}s` : '获取验证码' }}
                </el-button>
              </div>
            </el-form-item>
            
            <el-form-item>
              <el-button 
                type="primary" 
                size="large"
                class="login-btn"
                :loading="loading"
                @click="handlePhoneLogin"
              >
                登录
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        
        <el-tab-pane label="密码登录" name="password">
          <el-form :model="passwordForm" :rules="passwordRules" ref="passwordFormRef" class="login-form">
            <el-form-item prop="account">
              <el-input 
                v-model="passwordForm.account" 
                placeholder="请输入手机号/邮箱"
                size="large"
                prefix-icon="User"
              />
            </el-form-item>
            
            <el-form-item prop="password">
              <el-input 
                v-model="passwordForm.password" 
                type="password"
                placeholder="请输入密码"
                size="large"
                prefix-icon="Lock"
                show-password
                @keyup.enter="handlePasswordLogin"
              />
            </el-form-item>
            
            <el-form-item>
              <el-button 
                type="primary" 
                size="large"
                class="login-btn"
                :loading="loading"
                @click="handlePasswordLogin"
              >
                登录
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
        
        <el-tab-pane label="扫码登录" name="qrcode">
          <div class="qr-login-container">
            <div class="qr-wrapper" v-if="qrCodeImg">
              <img :src="qrCodeImg" alt="登录二维码" class="qr-code-img" />
              <div class="qr-status" :class="qrStatus">
                <span v-if="qrStatus === 'waiting'">请使用网易云音乐APP扫码登录</span>
                <span v-else-if="qrStatus === 'scanned'">请在手机上确认登录</span>
                <span v-else-if="qrStatus === 'success'">登录成功</span>
                <span v-else-if="qrStatus === 'expired'">二维码已过期</span>
                <span v-else-if="qrStatus === 'error'">登录失败</span>
              </div>
            </div>
            <div class="qr-wrapper" v-else>
              <div class="qr-loading">
                <el-icon class="loading-icon"><Loading /></el-icon>
                <span>正在生成二维码...</span>
              </div>
            </div>
            <div class="qr-footer">
              <el-button type="text" @click="refreshQRCode" v-if="qrStatus === 'expired' || qrStatus === 'error'">
                <el-icon><Refresh /></el-icon> 重新获取
              </el-button>
              <p>打开网易云音乐APP扫码登录</p>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
      
      <div class="login-footer">
        <p>登录即表示同意用户协议和隐私政策</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch, onUnmounted, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { getCaptcha, loginByCaptcha, loginByPhone, loginByEmail, getQRKey, getQRCode, checkQRStatus } from '@/api/user'
import { Headset, Phone, Key, User, Lock, Loading, Refresh, ArrowLeft } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const activeTab = ref('phone')
const loading = ref(false)
const countdown = ref(0)

const hasBackUrl = computed(() => {
  return route.query.redirect || userStore.loginRedirectUrl
})

const goBack = () => {
  const redirectUrl = route.query.redirect || userStore.getLoginRedirect() || '/'
  userStore.clearLoginRedirect()
  router.push(redirectUrl)
}

const phoneForm = reactive({
  phone: '',
  captcha: ''
})

const passwordForm = reactive({
  account: '',
  password: ''
})

const qrCodeImg = ref('')
const qrKey = ref('')
const qrStatus = ref('waiting')
const qrPollTimer = ref(null)

const phoneRules = {
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号', trigger: 'blur' }
  ],
  captcha: [
    { required: true, message: '请输入验证码', trigger: 'blur' }
  ]
}

const passwordRules = {
  account: [
    { required: true, message: '请输入手机号或邮箱', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' }
  ]
}

const phoneFormRef = ref(null)
const passwordFormRef = ref(null)

const startCountdown = () => {
  countdown.value = 60
  const timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timer)
    }
  }, 1000)
}

const sendCaptcha = async () => {
  if (!phoneForm.phone) {
    ElMessage.warning('请先输入手机号')
    return
  }
  
  const phoneRegex = /^1[3-9]\d{9}$/
  if (!phoneRegex.test(phoneForm.phone)) {
    ElMessage.warning('请输入正确的手机号')
    return
  }
  
  try {
    const res = await getCaptcha(phoneForm.phone)
    if (res.code === 200) {
      ElMessage.success('验证码已发送')
      startCountdown()
    } else {
      ElMessage.error(res.message || '发送验证码失败')
    }
  } catch (error) {
    ElMessage.error(error.message || '发送验证码失败，请稍后重试')
  }
}

const handlePhoneLogin = async () => {
  const valid = await phoneFormRef.value?.validate().catch(() => false)
  if (!valid) return
  
  loading.value = true
  try {
    const res = await loginByCaptcha(phoneForm.phone, phoneForm.captcha)
    if (res.code === 200) {
      const success = await userStore.handleLoginSuccess(res)
      if (success) {
        ElMessage.success('登录成功')
        goBack()
      } else {
        ElMessage.error('登录状态检查失败')
      }
    } else {
      ElMessage.error(res.message || '登录失败')
    }
  } catch (error) {
    console.error('验证码登录错误:', error)
    ElMessage.error(error.message || '登录失败，请检查验证码是否正确')
  } finally {
    loading.value = false
  }
}

const handlePasswordLogin = async () => {
  const valid = await passwordFormRef.value?.validate().catch(() => false)
  if (!valid) return
  
  loading.value = true
  try {
    let res
    if (passwordForm.account.includes('@')) {
      res = await loginByEmail(passwordForm.account, passwordForm.password)
    } else {
      res = await loginByPhone(passwordForm.account, passwordForm.password)
    }
    
    if (res.code === 200) {
      const success = await userStore.handleLoginSuccess(res)
      if (success) {
        ElMessage.success('登录成功')
        goBack()
      } else {
        ElMessage.error('登录状态检查失败')
      }
    } else {
      ElMessage.error(res.message || '登录失败')
    }
  } catch (error) {
    console.error('密码登录错误:', error)
    ElMessage.error(error.message || '登录失败，请检查账号密码是否正确')
  } finally {
    loading.value = false
  }
}

const generateQRCode = async () => {
  qrCodeImg.value = ''
  qrStatus.value = 'waiting'
  
  try {
    const keyRes = await getQRKey()
    qrKey.value = keyRes.data?.unikey
    
    if (!qrKey.value) {
      qrStatus.value = 'error'
      return
    }
    
    const qrRes = await getQRCode(qrKey.value)
    qrCodeImg.value = qrRes.data?.qrimg || ''
    
    if (!qrCodeImg.value) {
      qrStatus.value = 'error'
      return
    }
    
    startQRPolling()
  } catch (error) {
    console.error('生成二维码失败:', error)
    qrStatus.value = 'error'
  }
}

const startQRPolling = () => {
  if (qrPollTimer.value) {
    clearInterval(qrPollTimer.value)
  }
  
  qrPollTimer.value = setInterval(async () => {
    if (!qrKey.value) return
    
    try {
      const res = await checkQRStatus(qrKey.value)
      
      if (res.code === 800) {
        qrStatus.value = 'waiting'
      } else if (res.code === 801) {
        qrStatus.value = 'scanned'
      } else if (res.code === 803) {
        qrStatus.value = 'success'
        stopQRPolling()
        
        const success = await userStore.handleLoginSuccess(res)
        if (success) {
          ElMessage.success('登录成功')
          goBack()
        } else {
          ElMessage.error('登录状态检查失败')
        }
      } else if (res.code === 802) {
        qrStatus.value = 'expired'
        stopQRPolling()
      } else {
        qrStatus.value = 'error'
        stopQRPolling()
      }
    } catch (error) {
      console.error('轮询二维码状态失败:', error)
    }
  }, 2000)
}

const stopQRPolling = () => {
  if (qrPollTimer.value) {
    clearInterval(qrPollTimer.value)
    qrPollTimer.value = null
  }
}

const refreshQRCode = () => {
  generateQRCode()
}

watch(activeTab, (newTab) => {
  if (newTab === 'qrcode') {
    generateQRCode()
  } else {
    stopQRPolling()
  }
})

onUnmounted(() => {
  stopQRPolling()
})
</script>

<style lang="scss" scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  position: relative;
}

.login-card {
  width: 100%;
  max-width: 420px;
  padding: 40px;
  border-radius: 24px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.login-header {
  text-align: center;
  margin-bottom: 32px;
  position: relative;
  
  .back-btn {
    position: absolute;
    left: 0;
    top: 0;
    color: rgba(255, 255, 255, 0.6);
    padding: 4px;
    
    &:hover {
      color: #667eea;
    }
  }
  
  .logo-icon {
    color: #667eea;
    margin-bottom: 16px;
  }
  
  h1 {
    font-size: 28px;
    color: #fff;
    margin-bottom: 8px;
    font-weight: 600;
  }
  
  p {
    color: rgba(255, 255, 255, 0.6);
    font-size: 14px;
  }
}

.login-tabs {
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

.login-form {
  :deep(.el-form-item__content) {
    line-height: inherit;
  }
  
  :deep(.el-input__wrapper) {
    background: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 12px;
    padding: 14px 16px;
    box-shadow: none;
    
    &:hover {
      border-color: rgba(102, 126, 234, 0.5);
    }
    
    &.is-focus {
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.2);
    }
  }
  
  :deep(.el-input__inner) {
    color: #fff;
    font-size: 15px;
    
    &::placeholder {
      color: rgba(255, 255, 255, 0.4);
    }
  }
  
  :deep(.el-input__prefix) {
    color: rgba(255, 255, 255, 0.5);
  }
}

.captcha-row {
  display: flex;
  gap: 12px;
  
  .el-input {
    flex: 1;
  }
  
  .send-captcha-btn {
    flex-shrink: 0;
    width: 120px;
    border-radius: 12px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border: none;
    font-weight: 500;
    
    &.is-disabled {
      opacity: 0.6;
    }
  }
}

.login-btn {
  width: 100%;
  border-radius: 12px;
  padding: 16px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  font-size: 16px;
  font-weight: 600;
  margin-top: 8px;
  
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(102, 126, 234, 0.4);
  }
}

.login-footer {
  text-align: center;
  margin-top: 24px;
  
  p {
    color: rgba(255, 255, 255, 0.4);
    font-size: 12px;
  }
}

.qr-login-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px 0;
}

.qr-wrapper {
  width: 200px;
  height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  position: relative;
  overflow: hidden;
  flex-shrink: 0;
}

.qr-code-img {
  width: 180px;
  height: 180px;
  object-fit: contain;
  display: block;
}

.qr-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #667eea;
  width: 100%;
  height: 100%;
  
  .loading-icon {
    font-size: 36px;
    animation: spin 1s linear infinite;
  }
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.qr-status {
  margin-top: 16px;
  padding: 8px 16px;
  border-radius: 8px;
  font-size: 14px;
  text-align: center;
  transition: all 0.3s ease;
  line-height: 1.5;
  
  &.waiting {
    color: rgba(255, 255, 255, 0.7);
    background: rgba(102, 126, 234, 0.1);
  }
  
  &.scanned {
    color: #67c23a;
    background: rgba(103, 194, 58, 0.1);
  }
  
  &.success {
    color: #67c23a;
    background: rgba(103, 194, 58, 0.15);
  }
  
  &.expired, &.error {
    color: #f56c6c;
    background: rgba(245, 108, 108, 0.1);
  }
}

.qr-footer {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  
  p {
    color: rgba(255, 255, 255, 0.4);
    font-size: 12px;
    margin: 0;
    line-height: 1.5;
  }
  
  .el-button {
    color: #667eea;
    font-size: 13px;
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 0;
    margin-bottom: 4px;
  }
}
</style>
