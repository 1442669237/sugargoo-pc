<template>
  <main id="main-content" class="shipping" :class="{ searched }">
    <div class="banner"></div>
    <div class="content">
      <section class="panel">
        <h1>{{ label('title') }}</h1>
        <form novalidate @submit.prevent="estimate" @input="searched = false">
          <div class="fields">
            <select
              v-model="form.destination"
              :aria-label="label('country')"
              @change="form.region = ''"
            >
              <option value="" disabled>{{ label('country') }}</option>
              <option v-for="(_, code) in regions" :key="code" :value="code">
                {{ code === 'AM' ? 'Armenia' : t('countries.' + code) }}
              </option>
            </select>
            <select
              v-model="form.region"
              :aria-label="label('region')"
              :disabled="!form.destination"
            >
              <option value="">{{ label('region') }}</option>
              <option v-for="region in regions[form.destination]" :key="region">
                {{ region }}
              </option>
            </select>
            <select v-model="form.goodsType" :aria-label="label('category')">
              <option value="" disabled>{{ label('category') }}</option>
              <option v-for="type in ['clothing', 'shoes', 'household']" :key="type" :value="type">
                {{ type === 'clothing' ? label(type) : t('goodsTypes.' + type) }}
              </option>
            </select>
          </div>
          <div class="fields sizes">
            <input
              v-for="key in measures"
              :key="key"
              v-model.number="form[key]"
              type="number"
              step="any"
              :aria-label="label(key)"
              :placeholder="label(key)"
            />
          </div>
          <div class="actions">
            <span
              >{{ label('help') }}
              <button type="button" @click="$emit('notice', label('contact'))">
                {{ label('contact') }}
              </button></span
            >
            <button class="submit" type="submit">{{ label('submit') }}</button>
          </div>
        </form>
      </section>
      <section v-if="!searched" class="panel recommendations">
        <h2>{{ t('wemimi.routes.title') }}</h2>
        <div class="cards">
          <article v-for="card in cards" :key="card.code">
            <div class="cover">
              <img :src="'/shipping/' + card.code + '.svg'" alt="" /><strong>{{
                t('countries.' + card.code)
              }}</strong>
            </div>
            <dl>
              <div class="wide">
                <dt>{{ label('name') }}</dt>
                <dd>{{ label(card.code.toLowerCase()) }}</dd>
              </div>
              <div
                v-for="[key, value] in [
                  ['firstWeight', price(card.first)],
                  ['additionalWeight', price(card.next)],
                  ['days', card.days],
                  ['feature', label(card.code === 'US' ? 'stable' : 'actual')],
                ]"
                :key="key"
              >
                <dt>
                  {{ ['days', 'feature'].includes(key) ? label(key) : t('wemimi.routes.' + key) }}
                </dt>
                <dd>{{ value }}</dd>
              </div>
            </dl>
          </article>
        </div>
      </section>
      <section v-else class="panel results" :aria-label="label('title')">
        <div class="list">
          <div class="columns headings">
            <b v-for="key in ['name', 'total', 'days', 'feature']" :key="key">{{ label(key) }}</b>
          </div>
          <article v-for="route in routes" :key="route.id">
            <button
              class="row"
              type="button"
              :aria-expanded="expanded === route.id"
              @click="toggle(route.id)"
            >
              <span class="columns"
                ><strong class="carrier"
                  ><img :src="'/shipping/' + route.id + '.svg'" alt="" />{{
                    route.id === 'EUB' ? 'EUB-D' : label('official')
                  }}</strong
                >
                <strong class="amount">{{ price(route.amount) }}</strong
                ><span>{{ t('wemimi.routes.days', { days: route.days }) }}</span
                ><small>{{ label(route.id.toLowerCase()) }}</small></span
              >
              <small>{{ label('charge') }}：{{ route.weight }}g</small
              ><img class="arrow" src="/iconfont/chevron-down.svg" alt="" />
            </button>
            <Transition name="route-details">
              <div v-if="expanded === route.id" class="details-transition">
                <div class="details-clip">
                  <div class="details">
                    <h3 class="details-title">{{ label('title') }}</h3>
                    <div class="detail-body">
                      <div class="table-wrap">
                        <table>
                          <caption v-if="route.id === 'DHL'">
                            {{
                              label('demo')
                            }}
                          </caption>
                          <thead>
                            <tr>
                              <th>{{ label('item') }}</th>
                              <th v-for="key in feeKeys" :key="key">
                                {{ label(key) }} ({{ settings.currencyCode }})
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr v-for="key in ['rates', 'fees']" :key="key">
                              <th>{{ label(key === 'rates' ? 'rate' : 'fees') }}</th>
                              <td v-for="(v, i) in route[key]" :key="feeKeys[i]">
                                {{ price(v)
                                }}{{
                                  key === 'rates' && i < 2
                                    ? ' / ' + route.unit.toFixed(2) + 'g'
                                    : ''
                                }}
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                      <p class="sum">
                        {{ label('total') }}： <strong>{{ price(route.amount) }}</strong>
                      </p>
                      <div class="terms">
                        <div
                          v-for="key in [
                            'limits',
                            'support',
                            'period',
                            'standard',
                            'basis',
                            'cycle',
                          ]"
                          :key="key"
                        >
                          <b>{{ label(key) }}</b>
                          <p>{{ label(route.terms[key]) }}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Transition>
          </article>
        </div>
      </section>
    </div>
  </main>
</template>
<script setup>
import { reactive, ref } from 'vue'
import { t } from '@/i18n'
import { useSettingsStore } from '@/stores/settings'
defineEmits(['notice'])
const settings = useSettingsStore()
const price = settings.price
const label = (key) => t('estimate.' + key)
const regions = {
  AM: ['Erevan'],
  US: ['California', 'New York'],
  GB: ['England', 'Scotland'],
  CA: ['Ontario', 'Québec'],
  FR: ['Île-de-France'],
  AU: ['Victoria'],
  JP: ['Tokyo'],
}
const cards = [
  { code: 'US', first: 90, next: 50, days: 13 },
  { code: 'GB', first: 33, next: 33, days: 13 },
  { code: 'CA', first: 55, next: 55, days: 16 },
  { code: 'FR', first: 43, next: 43, days: 11 },
]
const feeKeys = ['first', 'next', 'handling', 'fuel', 'customs', 'remote']
const measures = ['weight', 'length', 'width', 'height']
const form = reactive({
  destination: '',
  region: '',
  goodsType: '',
  weight: '',
  length: '',
  width: '',
  height: '',
})
const routes = [
  {
    id: 'EUB',
    amount: 45.5,
    weight: 100,
    days: '10-25',
    unit: 100,
    terms: {
      limits: 'limitText',
      support: 'no',
      period: 'no',
      standard: 'no',
      basis: 'no',
      cycle: 'no',
    },
    rates: [25.5, 25.5, 20, 0, 0, 0],
    fees: [25.5, 0, 20, 0, 0, 0],
  },
  {
    id: 'DHL',
    amount: 430,
    weight: 500,
    days: '3-7',
    unit: 500,
    rates: [380, 80, 20, 30, 0, 0],
    fees: [380, 0, 20, 30, 0, 0],
    terms: {
      limits: 'dhlLimits',
      support: 'askSupport',
      period: 'askSupport',
      standard: 'askSupport',
      basis: 'askSupport',
      cycle: 'askSupport',
    },
  },
]
const searched = ref(false)
const expanded = ref('')
function toggle(id) {
  expanded.value = expanded.value === id ? '' : id
}
function estimate() {
  expanded.value = ''
  searched.value = true
}
</script>
<style scoped src="./estimate.css"></style>
