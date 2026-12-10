<template>
  <header class="site-header">
    <div class="utility">
      <div class="wemimi-container utility-row">
        <nav :aria-label="t('wemimi.header.utility')" class="utility-links">
          <RouterLink :to="{ name: 'home', hash: '#about' }">{{ t('wemimi.about') }}</RouterLink>
          <RouterLink :to="{ name: 'home', hash: '#process' }">{{ t('nav.help') }}</RouterLink>
        </nav>
        <p class="announcement">
          <img :src="wemimiImage('announcement.svg')" width="20" height="20" alt="" />
          {{ t('wemimi.announcement') }}
        </p>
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
        <RouterLink
          :to="{ name: 'home', hash: '#transfer' }"
          :class="{ active: route.hash === '#transfer' }"
        >
          {{ t('wemimi.forwarding') }}
        </RouterLink>
        <button type="button" @click="emit('notice', t('wemimi.procurement'))">
          {{ t('wemimi.procurement') }}
        </button>
      </nav>
      <ProductSearch class="header-search" compact @search="emit('search', $event)" />
      <div class="account-tools">
        <button type="button" class="login" @click="emit('notice', t('wemimi.header.login'))">
          <img :src="wemimiImage('account.svg')" width="22" height="22" alt="" />
          <span>{{ t('wemimi.header.login') }}</span>
        </button>
        <button
          type="button"
          class="cart"
          :aria-label="`${t('nav.cart')} (0)`"
          @click="emit('notice', t('nav.cart'), t('cart.empty'))"
        >
          <img :src="wemimiImage('cart.svg')" width="31" height="28" alt="" />
          <span aria-hidden="true">0</span>
        </button>
      </div>
    </div>
  </header>
</template>

<script setup>
import { useRoute } from 'vue-router'
import LocaleSettings from '@/components/LocaleSettings.vue'
import ProductSearch from '@/components/home/ProductSearch.vue'
import { t } from '@/i18n'
import { wemimiImage } from '@/utils/assets'

const emit = defineEmits(['notice', 'search'])
const route = useRoute()
</script>

<style scoped>
.site-header {
  position: relative;
  z-index: 1;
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
  grid-template-columns: minmax(max-content, 1fr) auto minmax(max-content, 1fr);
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
  justify-content: center;
  gap: 8px;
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
  border-left: 1px solid #e1e3e7;
}
.login {
  gap: 12px;
  padding-right: 0;
  font-size: 17px;
  font-weight: 500;
}
.cart {
  position: relative;
  padding-right: 29px;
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
