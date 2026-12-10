<template>
  <a class="skip-link" href="#main-content">{{ t('common.skipToContent') }}</a>
  <SiteHeader @notice="showNotice" @search="showSearch" />
  <RouterView v-slot="{ Component }">
    <component :is="Component" @notice="showNotice" @search="showSearch" />
  </RouterView>
  <SiteFooter @notice="showNotice" />
  <dialog
    ref="notice"
    class="wemimi-dialog"
    aria-labelledby="notice-title"
    @click="$event.target === notice && notice.close()"
  >
    <h2 id="notice-title">{{ message.title }}</h2>
    <p role="status">{{ message.text }}</p>
    <ul v-if="searchResults.length" class="search-results">
      <li v-for="product in searchResults" :key="product.id">
        <strong>{{ product.name }}</strong>
        <span>{{ product.description }}</span>
      </li>
    </ul>
    <form method="dialog">
      <button class="wemimi-button">{{ t('common.confirm') }}</button>
    </form>
  </dialog>
</template>

<script setup>
import { onBeforeUnmount, reactive, ref } from 'vue'
import { RouterView } from 'vue-router'
import { getProducts } from '@/api/home'
import SiteHeader from '@/components/layout/SiteHeader.vue'
import SiteFooter from '@/components/layout/SiteFooter.vue'
import { t } from '@/i18n'

const notice = ref(null)
const message = reactive({ title: '', text: '' })
const searchResults = ref([])
let searchRequest

function showNotice(title, text = t('wemimi.unavailable')) {
  searchRequest?.abort()
  searchResults.value = []
  message.title = title
  message.text = text
  if (!notice.value.open) notice.value.showModal()
}

async function showSearch(query) {
  const title = t('search.dialogTitle')
  if (/^(https?:\/\/|www\.)/i.test(query)) {
    showNotice(title, t('wemimi.search.unavailable', { query }))
    return
  }

  showNotice(title, t('wemimi.search.loading'))
  const controller = new AbortController()
  searchRequest = controller
  try {
    const products = await getProducts('all', { signal: controller.signal })
    if (controller.signal.aborted) return
    const keyword = query.toLocaleLowerCase()
    searchResults.value = products.filter((product) =>
      [product.name, product.description, product.category].some((text) =>
        text.toLocaleLowerCase().includes(keyword),
      ),
    )
    message.text = searchResults.value.length
      ? t('wemimi.search.catalog')
      : t('wemimi.search.empty')
  } catch (error) {
    if (!controller.signal.aborted) message.text = error.message
  }
}

onBeforeUnmount(() => searchRequest?.abort())
</script>

<style scoped>
p {
  margin-block: 14px 22px;
  line-height: 1.55;
  overflow-wrap: anywhere;
}
.search-results {
  display: grid;
  gap: 12px;
  padding-block-end: 20px;
}
.search-results li {
  display: grid;
  gap: 5px;
  padding-block-start: 12px;
  border-top: 1px solid #e1e7ec;
}
.search-results span {
  color: #535860;
}
</style>
