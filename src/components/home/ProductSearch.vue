<template>
  <form class="product-search" :class="{ compact }" role="search" @submit.prevent="submit">
    <span class="search-type">{{ t('wemimi.search.product') }}</span>
    <input
      v-model.trim="query"
      type="search"
      :aria-label="t('wemimi.search.placeholder')"
      :placeholder="t(compact ? 'wemimi.search.linkPlaceholder' : 'wemimi.search.placeholder')"
      required
    />
    <button type="submit" :aria-label="t('search.submit')">
      <img :src="wemimiImage('search.svg')" alt="" width="21" height="21" />
    </button>
  </form>
</template>

<script setup>
import { ref } from 'vue'
import { t } from '@/i18n'
import { wemimiImage } from '@/utils/assets'

defineProps({ compact: Boolean })
const emit = defineEmits(['search'])
const query = ref('')

function submit() {
  if (query.value) emit('search', query.value)
}
</script>

<style scoped>
.product-search {
  display: flex;
  align-items: center;
  width: min(100%, 662px);
  height: 61px;
  padding: 4px;
  border: 1px solid white;
  border-radius: 999px;
  background: white;
  box-shadow: 0 5px 12px #23475613;
  font-size: 15px;
}

.search-type {
  flex-shrink: 0;
  padding-inline: 26px 20px;
  border-right: 1px solid #e2e6ec;
  line-height: 31px;
  font-weight: 500;
}

input {
  width: 100%;
  min-width: 0;
  height: 100%;
  padding-inline: 19px;
}

input::placeholder {
  color: #727982;
}

button {
  display: grid;
  flex: 0 0 87px;
  height: 100%;
  place-items: center;
  border-radius: 0 999px 999px 0;
  background: #00a99a;
}

button:hover {
  filter: brightness(0.92);
}

.compact {
  width: 100%;
  height: 46px;
  padding: 0;
  border-color: #b7c0ca;
  box-shadow: none;
}

.compact .search-type {
  padding-inline: 18px 14px;
  line-height: 22px;
}

.compact input {
  padding-inline: 14px;
}

.compact button {
  flex-basis: 63px;
  background: #303635;
}

@media (max-width: 540px) {
  .search-type {
    padding-inline: 12px;
  }

  input {
    padding-inline: 10px;
    font-size: 14px;
  }

  button {
    flex-basis: 52px;
  }
}
</style>
