<template>
  <dialog
    ref="dialog"
    class="wemimi-dialog"
    aria-labelledby="estimate-title"
    @click="$event.target === dialog && dialog.close()"
    @close="cancel"
  >
    <div class="estimate-heading">
      <h2 id="estimate-title">{{ t('shipping.formTitle') }}</h2>
      <form method="dialog">
        <button :aria-label="t('common.closeDialog')">
          <img class="local-icon" src="/iconfont/close.svg" width="18" height="18" alt="" />
        </button>
      </form>
    </div>
    <form class="estimate-form" @submit.prevent="estimate">
      <label>
        {{ t('shipping.destinationLabel') }}
        <select v-model="destination" required @change="reset">
          <option disabled value="">{{ t('shipping.destinationPlaceholder') }}</option>
          <option v-for="code in countries" :key="code" :value="code">
            {{ t(`countries.${code}`) }}
          </option>
        </select>
      </label>
      <label>
        {{ t('shipping.weightLabel') }}
        <input
          v-model="weight"
          type="number"
          min="1"
          max="1000000"
          :placeholder="t('shipping.weightPlaceholder')"
          required
          @input="reset"
        />
      </label>
      <label>
        {{ t('shipping.goodsTypeLabel') }}
        <select v-model="goodsType" required @change="reset">
          <option disabled value="">{{ t('shipping.goodsTypePlaceholder') }}</option>
          <option v-for="type in goodsTypes" :key="type" :value="type">
            {{ t(`goodsTypes.${type}`) }}
          </option>
        </select>
      </label>
      <button class="wemimi-button" type="submit" :disabled="estimating">
        {{ t(estimating ? 'shipping.searching' : 'shipping.search') }}
      </button>
      <p v-if="result" role="status">
        {{
          t('shipping.resultDescription', {
            ...result,
            price: settings.price(result.amount),
            days: result.estimatedDays,
          })
        }}
      </p>
      <p v-else-if="error" class="estimate-error" role="alert">{{ error }}</p>
    </form>
  </dialog>
</template>

<script setup>
import { onBeforeUnmount, ref } from 'vue'
import { getShippingEstimate } from '@/api/home'
import { useSettingsStore } from '@/stores/settings'
import { t } from '@/i18n'

const settings = useSettingsStore()
const countries = ['US', 'GB', 'CA', 'FR', 'AU', 'JP']
const goodsTypes = ['clothing', 'shoes', 'household']
const dialog = ref(null)
const destination = ref('')
const weight = ref('')
const goodsType = ref('')
const estimating = ref(false)
const result = ref(null)
const error = ref('')
let currentRequest

function open() {
  if (!dialog.value.open) dialog.value.showModal()
}

function cancel() {
  currentRequest?.abort()
  currentRequest = undefined
  estimating.value = false
}

function reset() {
  cancel()
  result.value = null
  error.value = ''
}

async function estimate() {
  if (estimating.value) return
  reset()
  const controller = new AbortController()
  currentRequest = controller
  estimating.value = true
  const destinationCode = destination.value
  try {
    const data = await getShippingEstimate(
      { destination: destinationCode, weight: Number(weight.value), goodsType: goodsType.value },
      { signal: controller.signal },
    )
    if (!controller.signal.aborted) {
      result.value = {
        ...data,
        destination:
          data.destination === destinationCode
            ? t(`countries.${destinationCode}`)
            : data.destination,
      }
    }
  } catch (exception) {
    if (!controller.signal.aborted) error.value = exception.message
  } finally {
    if (currentRequest === controller) {
      currentRequest = undefined
      estimating.value = false
    }
  }
}

onBeforeUnmount(cancel)
defineExpose({ open })
</script>

<style scoped>
.estimate-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
}

.estimate-heading button {
  width: 32px;
  height: 32px;
  font-size: 22px;
}

.estimate-form,
.estimate-form label {
  display: grid;
  gap: 16px;
  line-height: 1.55;
}

.estimate-form label {
  gap: 5px;
}

.estimate-form select,
.estimate-form input {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid #cdd6df;
  border-radius: 8px;
}

.estimate-error {
  color: #a61721;
}
</style>
