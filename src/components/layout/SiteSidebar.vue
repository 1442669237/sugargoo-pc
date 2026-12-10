<template>
  <aside class="site-sidebar" :aria-label="t('sidebar.label')">
    <div class="clock">
      <span>UTC+8</span>
      <span>{{ dateFormat.format(now) }}</span>
      <strong>{{ timeFormat.format(now) }}</strong>
    </div>
    <ElTooltip
      v-for="item in items"
      :key="item.id"
      :content="item.label"
      placement="left"
      popper-class="site-sidebar-tooltip"
      :visible="activeItem === item.id && (item.id !== 'top' || showBackToTop)"
      :teleported="false"
      :offset="15"
      :enterable="false"
      :disabled="item.id === 'top' && !showBackToTop"
    >
      <button
        type="button"
        :aria-label="item.label"
        :class="{
          'back-to-top': item.id === 'top',
          'is-hidden': item.id === 'top' && !showBackToTop,
        }"
        :inert="item.id === 'top' && !showBackToTop"
        @mouseenter="activeItem = item.id"
        @mouseleave="clearTooltip(item.id)"
        @focus="activeItem = item.id"
        @blur="clearTooltip(item.id)"
        @keydown.esc="clearTooltip(item.id)"
        @click="handleItemClick(item)"
      >
        <img :src="item.icon" alt="" width="48" height="48" />
      </button>
    </ElTooltip>
  </aside>
</template>

<script setup>
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElTooltip } from 'element-plus'
import 'element-plus/es/components/tooltip/style/css'
import { getLanguage, t } from '@/i18n'
import account from '@/assets/sidebar/account.svg'
import messages from '@/assets/sidebar/messages.svg'
import discord from '@/assets/sidebar/discord.svg'
import support from '@/assets/sidebar/support.svg'
import share from '@/assets/sidebar/share.svg'
import top from '@/assets/sidebar/top.svg'

const emit = defineEmits(['notice'])
const router = useRouter()
const now = ref(new Date())
const dateFormat = computed(
  () =>
    new Intl.DateTimeFormat(getLanguage(), {
      timeZone: 'Asia/Shanghai',
      month: 'short',
      day: 'numeric',
    }),
)
const timeFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Shanghai',
  timeStyle: 'medium',
  hourCycle: 'h23',
})
const activeItem = ref(null)
function clearTooltip(id) {
  if (activeItem.value === id) activeItem.value = null
}

function handleItemClick(item) {
  clearTooltip(item.id)
  item.run()
}

const showBackToTop = ref(false)
function updateScrollPosition() {
  showBackToTop.value = window.scrollY >= 300
  if (!showBackToTop.value) clearTooltip('top')
}

let timer
onMounted(() => {
  updateScrollPosition()
  window.addEventListener('scroll', updateScrollPosition, { passive: true })
  timer = window.setInterval(() => {
    now.value = new Date()
  }, 1000)
})
onBeforeUnmount(() => {
  window.clearInterval(timer)
  window.removeEventListener('scroll', updateScrollPosition)
})

async function sharePage() {
  const url = window.location.href
  let text = url
  try {
    await navigator.clipboard.writeText(url)
    text = t('sidebar.copied')
  } catch {
    // The dialog also lets visitors copy the URL manually.
  }
  emit('notice', t('sidebar.share'), text)
}

const items = computed(() => [
  {
    id: 'account',
    icon: account,
    label: t('sidebar.account'),
    run: () => router.push({ name: 'login' }),
  },
  {
    id: 'messages',
    icon: messages,
    label: t('sidebar.messages'),
    run: () => emit('notice', t('sidebar.messages')),
  },
  { id: 'discord', icon: discord, label: 'Discord', run: () => emit('notice', 'Discord') },
  {
    id: 'support',
    icon: support,
    label: t('help.supportTitle'),
    run: () => emit('notice', t('help.supportTitle'), t('help.supportNotice')),
  },
  { id: 'share', icon: share, label: t('sidebar.share'), run: sharePage },
  { id: 'top', icon: top, label: t('sidebar.top'), run: () => window.scrollTo({ top: 0 }) },
])
</script>

<style scoped>
.site-sidebar {
  position: fixed;
  z-index: 10;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  width: 58px;
  --item-height: clamp(1px, calc((100dvh - 104px) / 6), 48px);
  padding: 20px 4px 5px;
  border: 1px solid #e8edf0;
  border-radius: 15px;
  background: white;
  box-shadow: 0 4px 15px rgb(33 59 71 / 9%);
}
.clock {
  height: 48px;
  margin-inline: -4px;
  white-space: nowrap;
  display: grid;
  align-content: start;
  gap: 3px;
  text-align: center;
  font:
    11px/13px Inter,
    sans-serif;
  color: #526366;
  font-variant-numeric: tabular-nums;
}
.clock strong {
  color: #1a2b2e;
}
button {
  position: relative;
  display: block;
  width: 48px;
  height: var(--item-height);
  margin-bottom: 2px;
  border: 0;
  padding: 0;
  border-radius: 10px;
  background: transparent;
  color: #3b4b5a;
  cursor: pointer;
}
button img {
  display: block;
  height: 100%;
  object-fit: contain;
}
button:is(:hover, :focus-visible) img {
  filter: brightness(0) saturate(100%) invert(45%) sepia(85%) saturate(1618%) hue-rotate(144deg);
}
button:is(:hover, :focus-visible) {
  color: #009f98;
  background: #e7f9f6;
}
button:is(:hover, :focus-visible)::after {
  content: '';
  position: absolute;
  inset: 12px 0 12px auto;
  width: 3px;
  border-radius: 2px;
  background: #00b3aa;
}
.back-to-top {
  transition:
    opacity 180ms,
    height 180ms,
    margin 180ms,
    visibility 180ms;
  margin: 5px 0 0;
}
.back-to-top::before {
  content: '';
  position: absolute;
  top: -4px;
  left: 8px;
  width: 32px;
  border-top: 1px solid #edf1f3;
}
.back-to-top.is-hidden {
  height: 0;
  margin: 0;
  visibility: hidden;
  opacity: 0;
  pointer-events: none;
}
@media (prefers-reduced-motion: reduce) {
  .back-to-top {
    transition: none;
  }
}
</style>

<style>
.el-popper.site-sidebar-tooltip.is-dark {
  --el-text-color-primary: #263845;
  padding: 7px 9px;
  border: 0;
  border-radius: 7px;
  color: white;
  background: #263845;
  font-size: 13px;
  line-height: 20px;
  white-space: nowrap;
}
.site-sidebar-tooltip.el-popper .el-popper__arrow::before {
  background: #263845;
  border-color: #263845;
}
</style>
