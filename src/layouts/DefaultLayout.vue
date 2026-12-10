<template>
  <a class="skip-link" href="#main-content">{{ t('common.skipToContent') }}</a>
  <SiteHeader @notice="showNotice" @search="showSearch" />
  <RouterView v-slot="{ Component }">
    <component :is="Component" @notice="showNotice" @search="showSearch" />
  </RouterView>
  <SiteSidebar @notice="showNotice" />
  <SiteFooter @notice="showNotice" />
  <dialog
    ref="notice"
    class="wemimi-dialog"
    aria-labelledby="notice-title"
    @click="$event.target === notice && notice.close()"
  >
    <h2 id="notice-title">{{ message.title }}</h2>
    <p role="status">{{ message.text }}</p>
    <form method="dialog">
      <button class="wemimi-button">{{ t('common.confirm') }}</button>
    </form>
  </dialog>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { RouterView, useRouter } from 'vue-router'
import SiteHeader from '@/components/layout/SiteHeader.vue'
import SiteSidebar from '@/components/layout/SiteSidebar.vue'
import SiteFooter from '@/components/layout/SiteFooter.vue'
import { t } from '@/i18n'

const router = useRouter()
const notice = ref(null)
const message = reactive({ title: '', text: '' })
function showNotice(title, text = t('wemimi.unavailable')) {
  message.title = title
  message.text = text
  if (!notice.value.open) notice.value.showModal()
}

async function showSearch(query, type) {
  notice.value?.close()
  await router.push({ name: type === 'shop' ? 'shop' : 'product', query: { q: query } })
}
</script>

<style scoped>
p {
  margin-block: 14px 22px;
  line-height: 1.55;
  overflow-wrap: anywhere;
}
</style>
