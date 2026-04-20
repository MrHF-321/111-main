<template>
  <div class="login-page">
    <div class="login-page__glow login-page__glow--left"></div>
    <div class="login-page__glow login-page__glow--right"></div>

    <section class="login-shell">
      <div class="login-hero">
        <div class="hero-badge">IN-ROAD MONITORING PLATFORM</div>
        <h1>智能报警与实时监测平台</h1>
        <p class="hero-copy">
          集中查看实时数据、报警处理状态与关键运行指标，帮助值班人员更快定位异常并完成处置。
        </p>

        <div class="hero-panels">
          <article class="hero-panel hero-panel--highlight">
            <span>今日概况</span>
            <strong>32 条待处理报警</strong>
            <p>高优先级告警 6 条，建议优先关注温度与压力相关设备。</p>
          </article>

          <article class="hero-panel">
            <span>系统状态</span>
            <strong>98.7% 可用率</strong>
            <p>最近 30 天链路运行稳定，采集节点同步正常。</p>
          </article>
        </div>

        <div class="hero-metrics">
          <div v-for="item in metrics" :key="item.label" class="metric-card">
            <span>{{ item.label }}</span>
            <strong>{{ item.value }}</strong>
            <small>{{ item.note }}</small>
          </div>
        </div>
      </div>

      <div class="login-card">
        <div class="login-card__header">
          <div class="brand-mark">
            <img
              class="brand-mark__icon"
              src="https://files.in-road.com/inroadfiles/demo/attachfiles/20180706/6366646742857181943863266.png"
              alt="In-road"
            />
          </div>
          <div>
            <p class="brand-caption">欢迎登录</p>
            <h2>设备监测控制台</h2>
          </div>
        </div>

        <div class="login-card__meta">
          <div class="meta-item">
            <span>当前环境</span>
            <strong>生产演示环境</strong>
          </div>
          <div class="meta-item">
            <span>推荐浏览器</span>
            <strong>Chrome 最新版</strong>
          </div>
        </div>

        <LoginForm />

        <div class="login-card__tips">
          <div class="tip-item">
            <span class="tip-item__label">测试账号</span>
            <span>admin / user</span>
          </div>
          <div class="tip-item">
            <span class="tip-item__label">测试密码</span>
            <span>123456</span>
          </div>
        </div>
      </div>
    </section>

    <footer class="login-footer">
      <span>Powered by in-road</span>
      <a href="https://www.in-road.com/" target="_blank" rel="noreferrer">官网</a>
      <span>建议使用 Chrome 浏览器访问</span>
    </footer>
  </div>
</template>

<script setup lang="ts">
import LoginForm from './components/LoginForm.vue'

const metrics = [
  { label: '在线设备', value: '1,245', note: '较昨日 +26' },
  { label: '实时数据点', value: '18.6k', note: '刷新稳定' },
  { label: '平均响应时长', value: '4.6 min', note: '较上周下降 12%' },
]
</script>

<style scoped lang="scss">
.login-page {
  --page-bg: #07111f;
  --panel-border: rgba(143, 180, 255, 0.18);
  --panel-bg: rgba(7, 18, 33, 0.68);
  --panel-strong-bg: rgba(10, 26, 46, 0.88);
  --text-main: #ecf4ff;
  --text-muted: rgba(236, 244, 255, 0.72);
  --accent: #4ecdc4;
  --accent-strong: #159895;
  --warm: #f4b860;
  position: relative;
  min-height: 100vh;
  padding: 40px 24px 28px;
  overflow: hidden;
  color: var(--text-main);
  background:
    radial-gradient(circle at top left, rgba(78, 205, 196, 0.18), transparent 36%),
    radial-gradient(circle at right center, rgba(47, 108, 229, 0.26), transparent 32%),
    linear-gradient(135deg, rgba(4, 11, 22, 0.98), rgba(9, 23, 40, 0.95)),
    url('https://filesnew.in-road.com/inroadfiles/demo/attachfiles/20211126/6377354052396021685692365.jpeg')
      center/cover no-repeat;
}

.login-page__glow {
  position: absolute;
  width: 320px;
  height: 320px;
  border-radius: 50%;
  filter: blur(90px);
  opacity: 0.38;
  pointer-events: none;
}

.login-page__glow--left {
  top: 70px;
  left: -90px;
  background: rgba(78, 205, 196, 0.5);
}

.login-page__glow--right {
  right: -70px;
  bottom: 40px;
  background: rgba(71, 109, 255, 0.45);
}

.login-shell {
  position: relative;
  z-index: 1;
  max-width: 1200px;
  min-height: calc(100vh - 110px);
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(360px, 440px);
  gap: 36px;
  align-items: center;
}

.login-hero {
  padding: 18px 8px;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  padding: 8px 14px;
  border: 1px solid rgba(143, 180, 255, 0.28);
  border-radius: 999px;
  background: rgba(12, 28, 49, 0.5);
  font-size: 12px;
  letter-spacing: 0.16em;
}

.login-hero h1 {
  margin: 22px 0 14px;
  font-size: clamp(36px, 5vw, 56px);
  line-height: 1.05;
  letter-spacing: 0.02em;
}

.hero-copy {
  max-width: 620px;
  margin: 0 0 28px;
  color: var(--text-muted);
  font-size: 16px;
  line-height: 1.8;
}

.hero-panels {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 18px;
}

.hero-panel,
.metric-card,
.login-card,
.meta-item {
  border: 1px solid var(--panel-border);
  backdrop-filter: blur(18px);
  box-shadow: 0 20px 60px rgba(2, 8, 18, 0.22);
}

.hero-panel {
  padding: 22px 22px 20px;
  border-radius: 24px;
  background: var(--panel-bg);
}

.hero-panel span,
.metric-card span,
.meta-item span,
.tip-item__label,
.brand-caption {
  display: block;
  color: var(--text-muted);
  font-size: 13px;
  letter-spacing: 0.04em;
}

.hero-panel strong,
.metric-card strong,
.meta-item strong {
  display: block;
  margin: 10px 0 8px;
  font-size: 24px;
  line-height: 1.2;
}

.hero-panel p {
  margin: 0;
  color: var(--text-muted);
  line-height: 1.7;
}

.hero-panel--highlight {
  background: linear-gradient(160deg, rgba(22, 57, 79, 0.92), rgba(14, 31, 56, 0.86));
}

.hero-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

.metric-card {
  padding: 20px;
  border-radius: 22px;
  background: rgba(7, 18, 33, 0.54);
}

.metric-card strong {
  font-size: 28px;
}

.metric-card small {
  color: rgba(236, 244, 255, 0.64);
}

.login-card {
  padding: 28px;
  border-radius: 30px;
  background: var(--panel-strong-bg);
}

.login-card__header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 22px;
}

.brand-mark {
  display: grid;
  place-items: center;
  width: 68px;
  height: 68px;
  border-radius: 22px;
  background: linear-gradient(145deg, rgba(78, 205, 196, 0.2), rgba(78, 205, 196, 0.06));
  border: 1px solid rgba(78, 205, 196, 0.28);
}

.brand-mark__icon {
  width: 42px;
  height: 42px;
  object-fit: contain;
}

.brand-caption {
  margin-bottom: 6px;
}

.login-card__header h2 {
  margin: 0;
  font-size: 30px;
  line-height: 1.15;
}

.login-card__meta {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 24px;
}

.meta-item {
  padding: 16px 18px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.04);
}

.meta-item strong {
  margin-bottom: 0;
  font-size: 15px;
}

.login-card__tips {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 18px;
}

.tip-item {
  padding: 14px 16px;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.04);
  color: var(--text-main);
  font-size: 14px;
}

.tip-item span:last-child {
  display: block;
  margin-top: 6px;
  font-weight: 600;
  color: #fff;
}

.login-footer {
  position: relative;
  z-index: 1;
  display: flex;
  justify-content: center;
  gap: 16px;
  margin-top: 14px;
  color: rgba(236, 244, 255, 0.72);
  font-size: 13px;
  flex-wrap: wrap;
}

.login-footer a {
  color: var(--accent);
  text-decoration: none;
}

.login-footer a:hover {
  color: #87f5ee;
}

@media (max-width: 1080px) {
  .login-shell {
    grid-template-columns: 1fr;
    min-height: auto;
  }

  .login-hero {
    padding-top: 0;
  }

  .login-card {
    max-width: 520px;
  }
}

@media (max-width: 720px) {
  .login-page {
    padding: 22px 14px 20px;
  }

  .hero-panels,
  .hero-metrics,
  .login-card__meta,
  .login-card__tips {
    grid-template-columns: 1fr;
  }

  .login-card {
    padding: 22px 18px;
    border-radius: 24px;
  }

  .login-card__header h2 {
    font-size: 24px;
  }
}
</style>
