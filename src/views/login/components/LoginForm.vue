<template>
  <el-form
    ref="loginFormRef"
    size="large"
    :model="loginForm"
    :rules="loginRules"
    label-width="0px"
    class="login-form"
    @keyup.enter="login"
  >
    <el-form-item prop="username">
      <el-input
        ref="usernameInputRef"
        v-model="loginForm.username"
        placeholder="请输入用户名"
        autocomplete="username"
      >
        <template #prefix>
          <el-icon><User /></el-icon>
        </template>
      </el-input>
    </el-form-item>

    <el-form-item prop="password">
      <el-input
        v-model="loginForm.password"
        type="password"
        placeholder="请输入密码"
        show-password
        autocomplete="current-password"
      >
        <template #prefix>
          <el-icon><Lock /></el-icon>
        </template>
      </el-input>
    </el-form-item>

    <div class="login-form__toolbar">
      <el-checkbox v-model="rememberMe">记住账号</el-checkbox>
      <button type="button" class="text-action" @click="fillDemoAccount">填入演示账号</button>
    </div>

    <div class="login-form__status">
      <el-icon><InfoFilled /></el-icon>
      <span>登录后将进入首页总览，默认跳转到 `/home`。</span>
    </div>

    <div class="login-btn">
      <el-button @click="resetForm">重置</el-button>
      <el-button type="primary" @click="login" :loading="loginLoading">登录</el-button>
    </div>
  </el-form>
</template>

<script setup lang="ts">
import type { FormInstance, InputInstance, FormRules } from 'element-plus'
import { Lock, User, InfoFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { nextTick, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const loginFormRef = ref<FormInstance>()
const usernameInputRef = ref<InputInstance>()
const loginLoading = ref(false)
const rememberMe = ref(true)

const loginForm = reactive({
  username: '',
  password: '',
})

const loginRules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 20, message: '用户名长度需为 3 到 20 位', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度需为 6 到 20 位', trigger: 'blur' },
  ],
}

const focusUsername = async () => {
  await nextTick()
  usernameInputRef.value?.focus()
}

const fillDemoAccount = async () => {
  loginForm.username = 'admin'
  loginForm.password = '123456'
  await focusUsername()
  ElMessage.success('已填入演示账号')
}

const resetForm = async () => {
  if (!loginFormRef.value) return
  loginFormRef.value.resetFields()
  rememberMe.value = true
  await focusUsername()
  ElMessage.success('表单已重置')
}

const login = async () => {
  if (!loginFormRef.value) return

  try {
    await loginFormRef.value.validate()
  } catch {
    ElMessage.error('请完善登录信息')
    return
  }

  loginLoading.value = true

  try {
    await new Promise((resolve) => setTimeout(resolve, 800))

    const success = authStore.login(loginForm.username, loginForm.password)
    if (!success) {
      ElMessage.error('用户名或密码错误')
      return
    }

    ElMessage.success(
      rememberMe.value
        ? `登录成功，当前身份：${authStore.currentUser?.displayName ?? loginForm.username}`
        : '登录成功',
    )
    router.push('/home')
  } catch (error) {
    console.error('登录失败:', error)
    ElMessage.error('登录失败，请稍后重试')
  } finally {
    loginLoading.value = false
  }
}

onMounted(() => {
  focusUsername()
})
</script>

<style scoped lang="scss">
.login-form {
  :deep(.el-form-item) {
    margin-bottom: 18px;
  }

  :deep(.el-input__wrapper) {
    min-height: 52px;
    border-radius: 16px;
    background: rgba(255, 255, 255, 0.04) !important;
    box-shadow: inset 0 0 0 1px rgba(143, 180, 255, 0.14) !important;
  }

  :deep(.el-input__wrapper:hover) {
    background: rgba(255, 255, 255, 0.05) !important;
    box-shadow: inset 0 0 0 1px rgba(143, 180, 255, 0.22) !important;
  }

  :deep(.el-input__wrapper.is-focus) {
    box-shadow:
      inset 0 0 0 1px rgba(78, 205, 196, 0.72),
      0 0 0 4px rgba(78, 205, 196, 0.12) !important;
    background: rgba(255, 255, 255, 0.05) !important;
  }

  :deep(.el-input) {
    --el-input-bg-color: transparent;
    --el-fill-color-blank: transparent;
    --el-input-border-color: transparent;
    --el-input-hover-border-color: transparent;
    --el-input-focus-border-color: transparent;
  }

  :deep(.el-input__inner) {
    background: transparent !important;
    color: #f8fbff;
  }

  :deep(.el-input__inner::placeholder) {
    color: rgba(236, 244, 255, 0.42);
  }

  :deep(input:-webkit-autofill),
  :deep(input:-webkit-autofill:hover),
  :deep(input:-webkit-autofill:focus),
  :deep(input:-webkit-autofill:active) {
    -webkit-text-fill-color: #f8fbff !important;
    caret-color: #f8fbff !important;
    transition: background-color 9999s ease-out 0s;
    -webkit-box-shadow: 0 0 0 1000px transparent inset !important;
    box-shadow: 0 0 0 1000px transparent inset !important;
    background-color: transparent !important;
    background-clip: content-box !important;
  }

  :deep(.el-checkbox__label),
  :deep(.el-form-item__error) {
    color: rgba(236, 244, 255, 0.78);
  }

  :deep(.el-button) {
    height: 50px;
    border-radius: 16px;
    font-weight: 600;
  }

  :deep(.el-button--default) {
    border-color: rgba(143, 180, 255, 0.18);
    background: rgba(255, 255, 255, 0.04);
    color: #eef5ff;
  }

  :deep(.el-button--primary) {
    border: none;
    background: linear-gradient(135deg, #4ecdc4, #2389ff);
  }
}

.login-form__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 4px 0 14px;
}

.text-action {
  padding: 0;
  border: 0;
  background: transparent;
  color: #7fe7e1;
  font-size: 14px;
  cursor: pointer;
}

.text-action:hover {
  color: #b2fffb;
}

.login-form__status {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  margin-bottom: 18px;
  border-radius: 16px;
  background: rgba(78, 205, 196, 0.1);
  color: rgba(236, 244, 255, 0.88);
  font-size: 13px;
  line-height: 1.6;
}

.login-btn {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  width: 100%;
}

@media (max-width: 720px) {
  .login-form__toolbar,
  .login-btn {
    grid-template-columns: 1fr;
  }

  .login-form__toolbar {
    display: grid;
  }
}
</style>
