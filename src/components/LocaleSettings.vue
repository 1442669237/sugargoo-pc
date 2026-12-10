<template>
  <div class="locale-settings">
    <label>
      <img :src="wemimiImage('currency.svg')" width="15" height="15" alt="" />
      <span>{{ t('settings.currency') }}:</span>
      <select
        :aria-label="t('settings.currency')"
        :value="settings.currencyCode"
        :disabled="settings.loading || !!settings.error"
        @change="settings.changeCurrency($event.target.value)"
      >
        <option v-for="item in settings.currencies" :key="item.code" :value="item.code">
          {{ item.code }}
        </option>
      </select>
    </label>
    <label>
      <img :src="wemimiImage('language.svg')" width="15" height="15" alt="" />
      <span>{{ t('settings.language') }}:</span>
      <select
        :aria-label="t('settings.language')"
        :value="settings.language"
        @change="changeLanguage($event.target.value)"
      >
        <option v-for="item in languages" :key="item.code" :value="item.code">
          {{ item.label }}
        </option>
      </select>
    </label>
    <span v-if="settings.loading" class="sr-only" role="status">{{
      t('settings.loadingRates')
    }}</span>
    <span v-else-if="settings.error" class="currency-status" role="status">
      {{ settings.error }}
      <button type="button" @click="settings.loadCurrencies(true)">{{ t('common.retry') }}</button>
    </span>
  </div>
</template>

<script setup>
import { languages, changeLanguage, t } from '@/i18n'
import { useSettingsStore } from '@/stores/settings'
import { wemimiImage } from '@/utils/assets'

const settings = useSettingsStore()
</script>

<style scoped>
.locale-settings {
  position: relative;
  display: flex;
  align-items: center;
  gap: 16px;
}
label {
  display: flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}
label + label {
  padding-left: 16px;
  border-left: 1px solid #d3d8e0;
}
select {
  max-width: 105px;
  background: transparent;
  cursor: pointer;
}
.currency-status {
  position: absolute;
  z-index: 2;
  top: calc(100% + 8px);
  right: 0;
  width: max-content;
  max-width: 240px;
  padding: 8px;
  border: 1px solid #e2e6ec;
  border-radius: 6px;
  background: #fff;
}
.currency-status button {
  color: #008a80;
  text-decoration: underline;
}
@media (max-width: 675px) {
  .locale-settings {
    gap: 6px;
  }
  label + label {
    padding-left: 6px;
  }
  label > span {
    display: none;
  }
}
</style>
