<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-header">
        <div class="logo-icon">
          <span>WO</span>
        </div>
        <h1 class="login-title">工单管理系统</h1>
        <p class="login-subtitle">Work Order Management</p>
      </div>

      <a-form
        :model="formState"
        layout="vertical"
        @finish="handleLogin"
        class="login-form"
      >
        <a-form-item
          name="username"
          :rules="[{ required: true, message: '请输入用户名' }]"
        >
          <a-input
            v-model:value="formState.username"
            size="large"
            placeholder="用户名 (admin 为管理员)"
          >
            <template #prefix>
              <UserOutlined class="input-icon" />
            </template>
          </a-input>
        </a-form-item>

        <a-form-item
          name="password"
          :rules="[{ required: true, message: '请输入密码' }]"
        >
          <a-input-password
            v-model:value="formState.password"
            size="large"
            placeholder="密码 (任意值)"
          >
            <template #prefix>
              <LockOutlined class="input-icon" />
            </template>
          </a-input-password>
        </a-form-item>

        <a-form-item>
          <a-button
            type="primary"
            html-type="submit"
            size="large"
            block
            :loading="loading"
            class="login-btn"
          >
            登 录
          </a-button>
        </a-form-item>
      </a-form>

      <div class="login-hint">
        <a-alert
          message="提示：用户名输入 admin 登录为管理员权限，其他用户名为普通用户权限"
          type="info"
          show-icon
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { UserOutlined, LockOutlined } from '@ant-design/icons-vue'
import { useAuthStore } from '@/store/auth'
import { message } from 'ant-design-vue'

const router = useRouter()
const auth = useAuthStore()
const loading = ref(false)

const formState = reactive({
  username: '',
  password: ''
})

async function handleLogin() {
  loading.value = true
  await new Promise(resolve => setTimeout(resolve, 600))
  auth.login(formState.username)
  const role = formState.username === 'admin' ? '管理员' : '普通用户'
  message.success(`登录成功，欢迎 ${formState.username}（${role}）`)
  loading.value = false
  router.push('/dashboard')
}
</script>

<style lang="less" scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1a237e 0%, #0d47a1 40%, #1565c0 70%, #1976d2 100%);
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    width: 600px;
    height: 600px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.04);
    top: -200px;
    right: -200px;
  }

  &::after {
    content: '';
    position: absolute;
    width: 400px;
    height: 400px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.04);
    bottom: -150px;
    left: -100px;
  }
}

.login-card {
  width: 420px;
  background: #fff;
  border-radius: 16px;
  padding: 48px 40px 40px;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.25);
  position: relative;
  z-index: 1;
}

.login-header {
  text-align: center;
  margin-bottom: 36px;
}

.logo-icon {
  width: 64px;
  height: 64px;
  border-radius: 16px;
  background: linear-gradient(135deg, #1976d2, #42a5f5);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 16px;
  box-shadow: 0 8px 20px rgba(25, 118, 210, 0.4);

  span {
    color: #fff;
    font-size: 20px;
    font-weight: 700;
    letter-spacing: 1px;
  }
}

.login-title {
  font-size: 22px;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 4px;
}

.login-subtitle {
  font-size: 13px;
  color: #888;
  letter-spacing: 1px;
}

.login-form {
  margin-bottom: 16px;

  :deep(.ant-input-affix-wrapper) {
    border-radius: 8px;
    border-color: #e0e0e0;

    &:hover, &:focus-within {
      border-color: #1976d2;
    }
  }

  :deep(.ant-input) {
    font-size: 14px;
  }
}

.input-icon {
  color: #bbb;
}

.login-btn {
  height: 46px;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 600;
  background: linear-gradient(135deg, #1976d2, #42a5f5);
  border: none;
  box-shadow: 0 4px 14px rgba(25, 118, 210, 0.35);
  transition: all 0.2s;

  &:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(25, 118, 210, 0.45);
  }
}

.login-hint {
  :deep(.ant-alert) {
    border-radius: 8px;
    font-size: 12px;
  }
}
</style>
