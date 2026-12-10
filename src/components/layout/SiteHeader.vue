<template>
  <header ref="header" class="site-header">
    <div class="utility">
      <div class="wemimi-container utility-row">
        <nav :aria-label="t('wemimi.header.utility')" class="utility-links">
          <RouterLink :to="{ name: 'home', hash: '#about' }">{{ t('wemimi.about') }}</RouterLink>
          <RouterLink :to="{ name: 'home', hash: '#process' }">{{ t('nav.help') }}</RouterLink>
        </nav>
        <div
          class="announcement"
          @mouseenter="isAnnouncementHovered = true"
          @mouseleave="isAnnouncementHovered = false"
        >
          <img :src="wemimiImage('announcement.svg')" width="20" height="20" alt="" />
          <span class="announcement-label">{{ t('home.announcementLabel') }}</span>
          <div class="announcement-window">
            <RouterLink
              class="announcement-link"
              :to="{ name: announcements[announcementIndex].slug }"
              :title="t(announcements[announcementIndex].key)"
            >
              <Transition :name="announcementDirection">
                <span :key="announcementIndex" class="announcement-text">
                  {{ t(announcements[announcementIndex].key) }}
                </span>
              </Transition>
            </RouterLink>
          </div>
          <div class="announcement-controls">
            <button
              type="button"
              :aria-label="t('home.previousAnnouncement')"
              @click="moveAnnouncement(-1)"
            >
              ▲
            </button>
            <button
              type="button"
              :aria-label="t('home.nextAnnouncement')"
              @click="moveAnnouncement(1)"
            >
              ▼
            </button>
          </div>
        </div>
        <LocaleSettings class="header-settings" />
      </div>
    </div>
    <div class="wemimi-container main-row">
      <RouterLink class="brand" :to="{ name: 'home' }">
        <img :src="wemimiImage('logo.svg')" width="185" height="45" :alt="t('nav.homeLabel')" />
      </RouterLink>
      <nav class="main-navigation" :aria-label="t('nav.mainLabel')">
        <RouterLink
          :to="{ name: 'home' }"
          :class="{ active: route.name === 'home' && !route.hash }"
        >
          {{ t('nav.home') }}
        </RouterLink>
        <RouterLink :to="{ name: 'forwarding' }" :class="{ active: route.name === 'forwarding' }">
          {{ t('wemimi.forwarding') }}
        </RouterLink>
        <RouterLink :to="{ name: 'procurement' }" :class="{ active: route.name === 'procurement' }">
          {{ t('wemimi.procurement') }}
        </RouterLink>
      </nav>
      <Transition name="header-search">
        <ProductSearch
          v-if="route.name !== 'home' || homeSearchPassed"
          class="header-search"
          compact
          @search="(query, type) => emit('search', query, type)"
        />
      </Transition>
      <div class="account-tools">
        <RouterLink class="login" :to="{ name: 'login' }" :aria-label="t('wemimi.header.login')">
          <img :src="wemimiImage('account.svg')" width="22" height="22" alt="" />
          <span>{{ t('wemimi.header.login') }}</span>
        </RouterLink>
        <RouterLink class="cart" to="/cart" :aria-label="`${t('nav.cart')} (${cart.count})`">
          <img :src="wemimiImage('cart.svg')" width="31" height="28" alt="" />
          <span aria-hidden="true">{{ cart.count }}</span>
        </RouterLink>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, watchPostEffect } from 'vue'
import { announcements } from '@/router/announcements'
import { useCartStore } from '@/stores/cart'
import { useRoute } from 'vue-router'
import LocaleSettings from '@/components/LocaleSettings.vue'
import ProductSearch from '@/components/home/ProductSearch.vue'
import { t } from '@/i18n'
import { wemimiImage } from '@/utils/assets'

const emit = defineEmits(['notice', 'search'])
const cart = useCartStore()
const route = useRoute()
const header = ref(null)
const isAnnouncementHovered = ref(false)
const announcementIndex = ref(0)
const announcementDirection = ref('slide-up')

function moveAnnouncement(step) {
  announcementDirection.value = step > 0 ? 'slide-up' : 'slide-down'
  announcementIndex.value =
    (announcementIndex.value + step + announcements.length) % announcements.length
}

watchPostEffect((onCleanup) => {
  if (isAnnouncementHovered.value) return

  // Restart the reading interval after each automatic or manual change.
  const current = announcementIndex.value
  const timer = window.setTimeout(() => {
    if (current === announcementIndex.value) moveAnnouncement(1)
  }, 5000)
  onCleanup(() => window.clearTimeout(timer))
})

const homeSearchPassed = ref(false)

watchPostEffect((onCleanup) => {
  if (route.name !== 'home' || !header.value) {
    homeSearchPassed.value = false
    return
  }

  const heroSearch = document.getElementById('search')
  if (!heroSearch) return

  function updateVisibility() {
    homeSearchPassed.value =
      heroSearch.getBoundingClientRect().bottom <= header.value.getBoundingClientRect().bottom
  }

  updateVisibility()
  const observer = new ResizeObserver(updateVisibility)
  observer.observe(header.value)
  observer.observe(heroSearch)
  window.addEventListener('scroll', updateVisibility, { passive: true })
  onCleanup(() => {
    observer.disconnect()
    window.removeEventListener('scroll', updateVisibility)
  })
})
</script>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 10;
  color: #141b24;
  background: white;
}
.utility {
  background: #f0f1f4;
  font-size: 14px;
}
.utility-row {
  display: grid;
  min-height: 40px;
  grid-template-columns: minmax(0, 1fr) fit-content(calc(100% - 42rem)) minmax(0, 1fr);
  align-items: center;
  gap: 12px;
}
.utility-links,
.announcement,
.account-tools,
.login {
  display: flex;
  align-items: center;
}
.utility-links {
  gap: 18px;
}
.utility-links a + a {
  padding-left: 18px;
  border-left: 1px solid #d3d8e0;
}
.announcement {
  --announcement-slot: min(520px, 48vw);
  min-width: 0;
  justify-content: center;
  gap: 8px;
}
.announcement-label {
  flex: none;
  white-space: nowrap;
}
.announcement-window {
  position: relative;
  min-width: 0;
  overflow: hidden;
  inset-inline-start: -6px;
  width: calc(var(--announcement-slot) * 2 / 3);
  height: 20px;
  line-height: 20px;
}
.announcement-link {
  position: relative;
  display: block;
  overflow: hidden;
}
.announcement-link:hover,
.announcement-link:focus-visible {
  text-decoration: underline;
}
.announcement-link:focus-visible {
  outline-offset: -2px;
}
.announcement-text {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.announcement-controls {
  display: grid;
  flex: none;
}
.announcement-controls button {
  width: 24px;
  height: 14px;
  display: grid;
  justify-items: center;
  align-items: end;
  padding-bottom: 1px;
  font-size: 9px;
  line-height: 8px;
  color: #747980;
}
.announcement-controls button + button {
  align-items: start;
  padding: 1px 0 0;
}
.announcement-controls button:hover,
.announcement-controls button:focus-visible {
  color: #008a80;
}
@media (prefers-reduced-motion: no-preference) {
  .slide-up-enter-active,
  .slide-up-leave-active,
  .slide-down-enter-active,
  .slide-down-leave-active {
    transition: transform 260ms ease;
  }
  .slide-up-leave-active,
  .slide-down-leave-active {
    position: absolute;
    inset: 0;
  }
  .slide-up-enter-from,
  .slide-down-leave-to {
    transform: translateY(100%);
  }
  .slide-down-enter-from,
  .slide-up-leave-to {
    transform: translateY(-100%);
  }
}
.header-settings {
  justify-self: end;
}
.main-row {
  display: flex;
  min-height: 90px;
  align-items: center;
  gap: 24px;
}
.brand {
  flex-shrink: 0;
}
.brand img {
  width: 185px;
  max-width: 100%;
}
.main-navigation {
  display: flex;
  flex: 1 0 auto;
  align-items: center;
  gap: clamp(15px, 2.9vw, 56px);
  padding-left: 24px;
  border-left: 1px solid #e1e3e7;
  font-size: 18px;
  font-weight: 500;
}
.main-navigation a {
  position: relative;
}
.main-navigation .active::after {
  position: absolute;
  right: -5px;
  bottom: -15px;
  left: -5px;
  height: 3px;
  border-radius: 3px;
  background: #00bdab;
  content: '';
}
@media (prefers-reduced-motion: no-preference) {
  .header-search-enter-active {
    transition:
      opacity 220ms ease-out,
      transform 220ms ease-out;
  }
  .header-search-enter-from {
    opacity: 0;
    transform: translateY(-10px);
  }
}
.header-search {
  flex: 1 1 462px;
  max-width: 462px;
}
.account-tools {
  gap: 30px;
  white-space: nowrap;
}
.login,
.cart {
  padding-inline: 24px;
  /* border-left: 1px solid #e1e3e7; */
}
.login {
  gap: 12px;
  padding-right: 0;
  font-size: 17px;
  font-weight: 500;
}
.cart {
  flex-shrink: 0;
  position: relative;
  padding-right: 29px;
}
.cart img {
  width: 31px;
  height: 28px;
  max-width: none;
}
.cart span {
  position: absolute;
  top: -11px;
  right: 12px;
  display: grid;
  width: 24px;
  height: 24px;
  place-items: center;
  border-radius: 50%;
  background: #f90016;
  color: white;
}
a:hover,
.main-navigation button:hover,
.login:hover {
  color: #008a80;
}

@media (max-width: 1260px) {
  .main-row,
  .account-tools {
    gap: 16px;
  }
  .login,
  .cart {
    padding-left: 12px;
  }
  .main-navigation {
    padding-left: 16px;
    font-size: 16px;
  }
}

@media (max-width: 1050px) {
  .main-row {
    flex-wrap: wrap;
    padding-block: 14px;
  }
  .header-search {
    order: 1;
    flex: 1 0 100%;
    max-width: none;
  }
  .utility-row {
    grid-template-columns: 1fr auto;
    padding-block: 6px;
  }
  .announcement {
    grid-column: 1 / -1;
    grid-row: 2;
    --announcement-slot: min(520px, calc(100% - 60px));
  }
}

@media (max-width: 720px) {
  .brand img {
    width: 140px;
    height: auto;
  }
  .main-navigation {
    order: 2;
    flex: 1 0 100%;
    justify-content: center;
    border: 0;
    padding: 0 0 8px;
  }
  .main-navigation .active::after {
    bottom: -8px;
  }
  .account-tools {
    margin-inline-start: auto;
  }
  .login {
    border: 0;
  }
  .login span {
    display: none;
  }
  .announcement {
    font-size: 12px;
  }
}
</style>
