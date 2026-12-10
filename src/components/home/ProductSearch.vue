<template>
  <form class="product-search" :class="{ compact }" role="search" @submit.prevent="submit">
    <ElDropdown
      class="search-type"
      trigger="click"
      placement="bottom-start"
      popper-class="product-search-menu"
      @command="searchType = $event"
      @visible-change="menuOpen = $event"
    >
      <button type="button" class="search-type-trigger">
        {{ t(`wemimi.search.${searchType}`) }}
        <img
          :class="{ open: menuOpen }"
          class="local-icon"
          src="/iconfont/chevron-down.svg"
          width="12"
          height="12"
          alt=""
        />
      </button>
      <template #dropdown>
        <ElDropdownMenu>
          <ElDropdownItem
            v-for="type in searchTypes"
            :key="type"
            :command="type"
            :class="{ 'is-selected': searchType === type }"
            :aria-current="searchType === type ? 'true' : undefined"
          >
            {{ t(`wemimi.search.${type}`) }}
          </ElDropdownItem>
        </ElDropdownMenu>
      </template>
    </ElDropdown>
    <input
      v-model.trim="query"
      type="search"
      :aria-label="placeholder"
      :placeholder="placeholder"
    />
    <button
      type="submit"
      class="search-submit"
      :aria-label="t(searchType === 'shop' ? 'search.shopSubmit' : 'search.submit')"
    >
      <img :src="wemimiImage('search.svg')" alt="" width="21" height="21" />
    </button>
  </form>
</template>

<script setup>
import { computed, ref } from 'vue'
import { ElDropdown, ElDropdownItem, ElDropdownMenu } from 'element-plus'
import 'element-plus/es/components/dropdown/style/css'
import 'element-plus/es/components/dropdown-item/style/css'
import 'element-plus/es/components/dropdown-menu/style/css'
import { t } from '@/i18n'
import { wemimiImage } from '@/utils/assets'
import { showToast } from '@/utils/toast'

const props = defineProps({ compact: Boolean })
const emit = defineEmits(['search'])
const query = ref('')
const searchTypes = ['product', 'shop']
const searchType = ref('product')
const menuOpen = ref(false)
const placeholder = computed(() => {
  if (searchType.value === 'shop') return t('search.shopPlaceholder')
  return t(props.compact ? 'wemimi.search.linkPlaceholder' : 'wemimi.search.placeholder')
})

function submit() {
  if (!query.value) {
    showToast(t('search.emptyQuery'))
    return
  }
  emit('search', query.value, searchType.value)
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
  border-right: 1px solid #e2e6ec;
}

.search-type-trigger {
  display: flex;
  min-height: 36px;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding-inline: 18px;
  color: #303635;
  white-space: nowrap;
  font-weight: 500;
}

.search-type-trigger .open {
  transform: rotate(180deg);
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

.search-submit {
  display: grid;
  flex: 0 0 87px;
  height: 100%;
  place-items: center;
  border-radius: 0 999px 999px 0;
  background: #00a99a;
}

.search-submit:hover {
  filter: brightness(0.92);
}

.compact {
  width: 100%;
  height: 46px;
  padding: 0;
  border-color: #b7c0ca;
  box-shadow: none;
}

.compact .search-type-trigger {
  padding-inline: 14px;
}

.compact input {
  padding-inline: 14px;
}

.compact .search-submit {
  flex-basis: 63px;
  background: #303635;
}

@media (max-width: 540px) {
  .search-type-trigger {
    padding-inline: 12px;
  }

  input {
    padding-inline: 10px;
    font-size: 14px;
  }

  .search-submit {
    flex-basis: 52px;
  }
}
</style>

<style>
.product-search-menu.el-popper {
  --el-popper-border-radius: 8px;
}

.product-search-menu .el-dropdown-menu {
  min-width: 128px;
  padding: 0;
  overflow: hidden;
  border-radius: 8px;
}

.product-search-menu .el-dropdown-menu__item {
  min-height: 40px;
  padding-inline: 16px;
  color: #303635;
  font-size: 14px;
}

.product-search-menu .el-dropdown-menu__item + .el-dropdown-menu__item {
  border-top: 1px solid #e2e6ec;
}

.product-search-menu .el-dropdown-menu__item:focus {
  background: transparent;
  color: #303635;
}

.product-search-menu .el-dropdown-menu__item:hover,
.product-search-menu .el-dropdown-menu__item.is-selected {
  background: transparent;
  color: #00a8b8;
}

.product-search-menu .el-dropdown-menu__item:focus-visible {
  outline-offset: -2px;
}
</style>
