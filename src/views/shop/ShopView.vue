<template>
  <main id="main-content" class="shop">
    <header class="banner">
      <div class="wrap identity">
        <b class="brand">淘</b>
        <div>
          <h1>
            {{ shopName }} <small>{{ label('platform') }}</small>
          </h1>
          <div class="stats">
            <span>{{ label('flagship') }}</span
            >{{ label('fans') }}<i></i>{{ label('items') }}
          </div>
        </div>
      </div>
    </header>
    <section class="wrap catalog">
      <form class="filters" @submit.prevent="applyRange">
        <button
          v-for="key in ['default', 'sales', 'price']"
          :key="key"
          type="button"
          :aria-pressed="sort === key"
          @click="changeSort(key)"
        >
          {{ label(key) }}
          <img
            v-if="key === 'price'"
            src="/shop/sort.svg"
            alt=""
            :class="{ up: sort === 'price' && ascending }"
          />
        </button>
        <input
          v-model="minimum"
          type="number"
          step="0.01"
          min="0"
          :max="maximum || undefined"
          :placeholder="settings.currency.symbol + ' ' + label('min')"
          :aria-label="label('min')"
        />
        <span>–</span>
        <input
          v-model="maximum"
          type="number"
          step="0.01"
          :min="minimum || 0"
          :placeholder="settings.currency.symbol + ' ' + label('max')"
          :aria-label="label('max')"
        />
        <button class="submit">{{ label('search') }}</button>
      </form>
      <div v-if="filtered.length" class="products">
        <article v-for="product in filtered" :key="product.image">
          <button
            class="card-open"
            type="button"
            aria-haspopup="dialog"
            :aria-label="label('view') + ' · ' + product.name"
            @click="openProduct(product)"
          ></button>
          <div class="photo">
            <img :src="'/shop/' + product.image" :alt="product.name" loading="lazy" />
            <b>淘</b>
          </div>
          <div class="info">
            <h2>{{ product.name }}</h2>
            <div class="numbers">
              <strong>{{ settings.price(product.price) }}</strong
              ><span>{{ label('sales') }}: {{ product.sales }}</span>
            </div>
          </div>
        </article>
      </div>
      <p v-else class="empty" role="status">{{ label('empty') }}</p>
      <nav v-if="filtered.length" class="pages" :aria-label="label('pages')">
        <button
          v-for="page in ['‹', 1, 2, 3, '›']"
          :key="page"
          :disabled="page !== 1"
          :aria-current="page === 1 ? 'page' : undefined"
        >
          {{ page }}
        </button>
      </nav>
    </section>
    <dialog ref="detail" class="detail" @click="$event.target === detail && detail.close()">
      <template v-if="selected"
        ><img :src="'/shop/' + selected.image" :alt="selected.name" />
        <h2>{{ selected.name }}</h2>
        <strong>{{ settings.price(selected.price) }}</strong>
        <form method="dialog">
          <button>{{ t('common.confirm') }}</button>
        </form></template
      >
    </dialog>
  </main>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { t } from '@/i18n'
import { useSettingsStore } from '@/stores/settings'
import products from './products.json'

const settings = useSettingsStore()
const route = useRoute()
const shopName = '苏泊尔水具旗舰店'
const label = (key) => t('shopCatalog.' + key)
const minimum = ref('')
const maximum = ref('')
const range = ref([0, Infinity])
const sort = ref('default')
const ascending = ref(true)
const detail = ref(null)
const selected = ref(null)
const filtered = computed(() => {
  const items = products.filter((p) => p.price >= range.value[0] && p.price <= range.value[1])
  if (sort.value === 'sales') return items.sort((a, b) => b.sales - a.sales)
  if (sort.value === 'price')
    return items.sort((a, b) => (a.price - b.price) * (ascending.value ? 1 : -1))
  return items
})
function changeSort(key) {
  if (key === 'price') ascending.value = sort.value !== 'price' || !ascending.value
  sort.value = key
}
function applyRange() {
  const rate = Number(settings.currency.rate)
  range.value = [
    Number(minimum.value) / rate,
    maximum.value === '' ? Infinity : Number(maximum.value) / rate,
  ]
}
watch(
  () => [settings.currencyCode, route.query.q],
  () => {
    minimum.value = maximum.value = ''
    applyRange()
  },
)
function openProduct(product) {
  selected.value = product
  detail.value.showModal()
}
</script>

<style scoped>
.shop {
  background: #f9fafc;
  color: #17262a;
}
.wrap {
  width: min(1440px, calc(100% - 48px));
  margin: auto;
}
.banner {
  background: #d9f6f5 url('/shop/banner.webp') center/ min(1920px, 100%) 100% no-repeat;
}
.identity {
  height: 198px;
  display: flex;
  align-items: flex-start;
  padding-top: 35px;
  gap: 22px;
}
.brand {
  display: grid;
  place-items: center;
  width: 118px;
  height: 118px;
  border-radius: 50%;
  background: #ff5000;
  color: white;
  font-size: 70px;
}
h1 {
  margin: 4px 0 14px;
  font-size: 30px;
  font-weight: 500;
  color: #152338;
}
h1 small {
  display: inline-block;
  vertical-align: middle;
  margin-left: 44px;
  border-radius: 6px;
  padding: 3px 14px;
  background: #ff5000;
  color: white;
  font-size: 15px;
}
.stats {
  display: flex;
  align-items: center;
  gap: 14px;
  color: #637085;
}
.stats span {
  padding: 4px 20px;
  border-radius: 5px;
  background: #f4decc;
  color: #765b4d;
  font-size: 15px;
}
.stats i {
  height: 20px;
  border-left: 1px solid #d1c5c0;
}
.filters {
  display: flex;
  align-items: center;
  gap: 12px;
}
.filters {
  flex-wrap: wrap;
  padding: 22px 0 28px;
}
.filters button,
.filters input {
  height: 44px;
  border-radius: 7px;
}
.filters button {
  min-width: 108px;
  background: #eef1f5;
  font-weight: 500;
}
.filters > button:first-child {
  min-width: 122px;
}
.filters > button[aria-pressed='true'] {
  background: #9de7e5;
  color: #0c6269;
}
.filters button img {
  display: inline-block;
  vertical-align: middle;
}
.up {
  transform: rotate(180deg);
}
.filters input {
  width: 128px;
  border: 1px solid #dce3eb;
  background: white;
  padding: 10px;
}
.filters > span {
  margin: 0 -8px;
  color: #98a4b4;
}
.filters .submit {
  background: #20242a;
  color: white;
}
.products {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 20px;
}
article {
  position: relative;
  background: white;
  border: 1px solid #e9edf0;
  border-radius: 12px;
  box-shadow: 0 2px 8px #262e330f;
  padding: 7px;
  min-width: 0;
}
article:hover,
article:focus-within {
  border-color: #ff8a50;
  box-shadow: 0 4px 12px #262e3326;
}
.photo {
  position: relative;
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: 8px;
}
.photo > img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  .photo > img {
    transition: transform 220ms ease-out;
  }
  article:hover .photo > img {
    transform: scale(1.05);
  }
}
.photo > b {
  position: absolute;
  right: 0;
  top: 0;
  color: white;
  background: #ff641b;
  padding: 1px 6px;
  border-radius: 5px;
  font-size: 19px;
}
.card-open {
  position: absolute;
  z-index: 1;
  inset: 0;
  width: 100%;
  border-radius: inherit;
  cursor: pointer;
}
.card-open:focus-visible {
  outline: 2px solid #007f87;
  outline-offset: 2px;
}
.info {
  padding: 10px 4px 14px;
}
h2 {
  font-size: 14px;
  line-height: 19px;
  font-weight: 400;
  margin: 0;
  min-height: 38px;
}
.numbers {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px;
  flex-wrap: wrap;
}
strong {
  color: #00a3ae;
  font-size: 23px;
  font-weight: 500;
}
.numbers span {
  font-size: 12px;
  color: #788799;
}
.pages {
  display: flex;
  justify-content: center;
  gap: 10px;
  padding: 26px 0;
}
.pages button {
  width: 40px;
  height: 38px;
  border: 1px solid #dce3eb;
  border-radius: 7px;
  background: white;
  color: #42566d;
}
.pages [aria-current] {
  background: #00abb3;
  color: white;
}
.empty {
  text-align: center;
  padding: 80px 20px;
}
.detail {
  margin: auto;
  width: min(400px, 90vw);
  border: 0;
  border-radius: 12px;
  padding: 20px;
}
.detail > img {
  max-width: 100%;
  max-height: 45vh;
  margin: auto;
}
.detail::backdrop {
  background: #0006;
}
.detail button {
  padding: 8px 20px;
  background: #00abb3;
  color: white;
  border-radius: 6px;
}
@media (max-width: 1150px) {
  .products {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}
@media (max-width: 850px) {
  .products {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .banner {
    background-size: auto 100%;
  }
}
@media (max-width: 620px) {
  .wrap {
    width: calc(100% - 24px);
  }
  .products {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
  .identity {
    height: 150px;
    align-items: center;
    padding: 0;
    gap: 10px;
  }
  .brand {
    width: 60px;
    height: 60px;
    font-size: 36px;
  }
  .stats {
    gap: 6px;
    font-size: 12px;
  }
  .stats span {
    font-size: 12px;
    padding: 2px 4px;
  }
  h1 {
    font-size: 20px;
    margin: 0 0 8px;
  }
  h1 small {
    margin-left: 4px;
    font-size: 12px;
    padding: 2px 5px;
  }
  .filters {
    gap: 8px;
  }
  .filters button,
  .filters > button:first-child {
    min-width: 0;
    padding-inline: 12px;
  }
  .filters input {
    width: 100px;
  }
  .filters > span {
    margin: 0;
  }
  .numbers strong {
    font-size: 19px;
  }
}
</style>
