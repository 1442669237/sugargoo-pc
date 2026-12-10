<template>
  <main id="main-content" class="detail">
    <p v-if="loading" role="status">{{ d('loading') }}</p>
    <div v-else-if="!product" class="product-card" role="status">
      <p>{{ error || d('empty') }}</p>
      <button type="button" @click="retry++">{{ t('common.retry') }}</button>
    </div>
    <section v-if="product" class="product-card">
      <div>
        <div class="hero">
          <img v-if="heroImage" :src="heroImage" :alt="product.title" />
          <p v-else>{{ d('empty') }}</p>
        </div>
        <div class="thumbs">
          <button
            v-for="(photo, i) in photos"
            :key="photo"
            :aria-label="product.title + ' ' + (i + 1)"
            :aria-pressed="active === i"
            @click="active = i"
          >
            <img :src="photo" alt="" />
          </button>
        </div>
        <button class="share" @click="share">
          <img src="/iconfont/product-share.svg" alt="" width="19" height="19" />{{ d('share') }}
        </button>
      </div>
      <form @submit.prevent="addToCart($event.submitter?.value === 'buy')">
        <div class="merchant">
          <b v-if="product.source === 'taobao'">淘</b><strong>{{ product.shopName }}</strong
          ><RouterLink :to="shopRoute">{{ d('enter') }}</RouterLink
          ><RouterLink :to="shopRoute">{{ d('all') }}</RouterLink>
        </div>
        <header>
          <h1>{{ product.title }}</h1>
          <a v-if="productUrl" :href="productUrl" target="_blank" rel="noopener noreferrer"
            >{{ d('link') }} ›</a
          >
        </header>
        <div class="price">
          <strong>{{ formatCents(price) }}</strong
          ><small v-if="originalPrice != null && originalPrice !== price"
            >{{ d('was') }}　 <s>{{ formatCents(originalPrice) }}</s></small
          >
        </div>
        <small>{{ d('hours') }}</small>
        <div class="shipping">
          <div class="route-step"><i>1</i>{{ d('domestic') }}</div>
          <div class="shipping-fee">
            <img src="/iconfont/product-shipping.svg" alt="" width="20" height="20" />
            <span>{{ d('shipping') }}</span>
            <b>{{
              shippingFee === 0
                ? d('free')
                : shippingFee == null
                  ? '—'
                  : (shippingFee / 100).toFixed(2)
            }}</b>
            <small>CNY</small>
          </div>
          <div class="route-step"><i>2</i>{{ d('international') }}</div>
          <button type="button" @click="unavailable('estimate')">{{ d('estimate') }}</button>
        </div>
        <section v-for="group in groups" :key="group.id" class="spec-group">
          <h2>{{ group.name }}</h2>
          <div class="variants">
            <button
              v-for="option in group.options"
              :key="option.valueId"
              type="button"
              :aria-pressed="choices[group.id] === option.valueId"
              @click="chooseOption(group.id, option.valueId)"
            >
              <img v-if="option.image" :src="option.image" alt="" />{{ option.valueName }}
            </button>
          </div>
        </section>
        <h2>{{ d('qty') }}</h2>
        <div class="qty">
          <button
            type="button"
            :disabled="quantity <= 1"
            :aria-label="d('qty') + ' −'"
            @click="quantity--"
          >
            <img src="/iconfont/minus.svg" alt="" /></button
          ><output>{{ quantity }}</output
          ><button
            type="button"
            :disabled="stock != null && quantity >= stock"
            :aria-label="d('qty') + ' +'"
            @click="quantity++"
          >
            <img src="/iconfont/add.svg" alt="" /></button
          ><small>{{ d('stock') }} {{ stock ?? '—' }}</small>
        </div>
        <label class="note"
          >{{ d('note')
          }}<input v-model.trim="note" maxlength="200" :placeholder="d('placeholder')"
        /></label>
        <p class="risk">{{ d('risk') }}</p>
        <label class="agree"><input type="checkbox" required />{{ d('agree') }}</label>
        <div class="actions">
          <button :disabled="!canPurchase" value="buy">{{ d('buy') }}</button
          ><button :disabled="!canPurchase">
            <img src="/iconfont/product-cart.svg" alt="" width="23" height="23" />{{ d('add') }}
          </button>
        </div>
      </form>
    </section>
    <section v-if="product" class="lower">
      <nav>
        <button v-for="key in tabs" :key="key" :aria-pressed="tab === key" @click="tab = key">
          {{ d(key) }}
        </button>
      </nav>
      <div v-if="tab === 'details'" class="description">
        <img v-for="url in descriptionImages" :key="url" :src="url" alt="" loading="lazy" />
        <p v-if="!descriptionImages.length">{{ d('empty') }}</p>
      </div>
      <div v-else-if="tab === 'guide'" class="shopping-notice">
        <h2>{{ d('shoppingNotice.tips') }}</h2>
        <p>{{ d('shoppingNotice.stages') }}</p>
        <p>{{ d('shoppingNotice.firstPayment') }}</p>
        <p>{{ d('shoppingNotice.secondPayment') }}</p>
        <h2>{{ d('shoppingNotice.services') }}</h2>
        <p>{{ d('shoppingNotice.benefits') }}</p>
        <h2>{{ d('shoppingNotice.shipping') }}</h2>
        <p>{{ d('shoppingNotice.restrictions') }}</p>
      </div>
      <div v-else class="shopping-notice after-sales">
        <p>{{ d('afterSales.greeting') }}</p>
        <p>{{ d('afterSales.intro') }}</p>
        <div>
          <p>{{ d('afterSales.scope') }}</p>
          <ol>
            <li v-for="topic in afterSalesTopics" :key="topic">{{ d('afterSales.' + topic) }}</li>
          </ol>
        </div>
        <p>{{ d('afterSales.contact') }}</p>
        <p>{{ d('afterSales.signature') }}</p>
      </div>
    </section>
  </main>
</template>
<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { t } from '@/i18n'
import { useSettingsStore } from '@/stores/settings'
import { useCartStore } from '@/stores/cart'
import { showToast } from '@/utils/toast'
import { getProductDetail } from '@/api/product'

const emit = defineEmits(['notice'])
const settings = useSettingsStore()
const cart = useCartStore()
const router = useRouter()
const route = useRoute()
const product = ref(null)
const loading = ref(true)
const error = ref('')
const retry = ref(0)
const tabs = ['details', 'guide', 'after']
const afterSalesTopics = [
  'orders',
  'warehouse',
  'parcels',
  'extras',
  'support',
  'social',
  'withdrawals',
]
const active = ref(0)
const choices = ref({})
const quantity = ref(1)
const note = ref('')
const tab = ref('details')
const d = (key) => t('detail.' + key)
const variants = computed(() => product.value?.skuList ?? [])
const groups = computed(() => {
  const byId = new Map()
  for (const sku of variants.value) {
    for (const prop of sku.properties ?? []) {
      if (!byId.has(prop.propId))
        byId.set(prop.propId, { id: prop.propId, name: prop.propName, options: [] })
      const group = byId.get(prop.propId)
      if (!group.options.some((option) => option.valueId === prop.valueId)) {
        group.options.push({
          ...prop,
          image: safeUrl(prop.url) || (prop.propId === '1627207' ? safeUrl(sku.picUrl) : ''),
        })
      }
    }
  }
  return [...byId.values()]
})
const variant = computed(() =>
  variants.value.find((sku) =>
    sku.properties?.every((prop) => choices.value[prop.propId] === prop.valueId),
  ),
)
const selectedPhoto = computed(
  () =>
    groups.value
      .flatMap((group) =>
        group.options.filter((option) => option.valueId === choices.value[group.id]),
      )
      .find((option) => option.image)?.image,
)
const photos = computed(() => [
  ...new Set(
    [product.value?.mainImageUrl, ...(product.value?.picUrls ?? [])].map(safeUrl).filter(Boolean),
  ),
])
const heroImage = computed(() =>
  active.value === -1 ? selectedPhoto.value : photos.value[active.value],
)
const productUrl = computed(() => safeUrl(product.value?.url))
const shopRoute = computed(() => ({ name: 'shop', query: { q: product.value.shopName } }))
const originalPrice = computed(() => cents(variant.value?.price ?? product.value?.price))
const price = computed(
  () =>
    cents(variant.value ? variant.value.promotionPrice : product.value?.promotionPrice) ??
    originalPrice.value,
)
const shippingFee = computed(() => {
  if (variant.value) return cents(variant.value.postFee)
  const fees = new Set(variants.value.map((sku) => cents(sku.postFee)))
  return fees.size === 1 ? [...fees][0] : null
})
const stock = computed(() => variant.value?.quantity ?? product.value?.quantity)
const canPurchase = computed(
  () =>
    price.value != null &&
    (!variants.value.length || variant.value) &&
    (stock.value == null || quantity.value <= stock.value),
)
const descriptionImages = computed(() => {
  const document = new DOMParser().parseFromString(product.value?.description ?? '', 'text/html')
  return [
    ...new Set(
      Array.from(document.images, (img) => safeUrl(img.getAttribute('src'))).filter(Boolean),
    ),
  ]
})

function safeUrl(value) {
  return typeof value === 'string' && /^https?:\/\//i.test(value) ? value : ''
}

// 模拟数据中的金额按人民币分处理，对接正式接口时以接口约定为准。
function cents(value) {
  if (value == null || value === '') return null
  const amount = Number(value)
  return Number.isSafeInteger(amount) && amount >= 0 ? amount : null
}

function formatCents(value) {
  return value == null ? '—' : settings.price(value / 100)
}

function skuName(sku) {
  return sku?.properties?.map((property) => property.valueName).join(' / ') || sku?.skuId || ''
}

function chooseOption(id, value) {
  choices.value = { ...choices.value, [id]: value }
  if (selectedPhoto.value) active.value = -1
  quantity.value = 1
}

watch(
  [() => route.query.q, retry],
  async ([query], _previous, onCleanup) => {
    const controller = new AbortController()
    onCleanup(() => controller.abort())
    loading.value = true
    error.value = ''
    product.value = null
    choices.value = {}
    active.value = 0
    quantity.value = 1
    note.value = ''
    tab.value = 'details'
    try {
      const result = await getProductDetail(query, { signal: controller.signal })
      if (controller.signal.aborted) return
      if (result.code !== 200 || result.data?.platformError) {
        error.value = result.msg || t('errors.requestFailed')
        return
      }
      product.value = result.data?.title ? result.data : null
    } catch (requestError) {
      if (!controller.signal.aborted) error.value = requestError.message
    } finally {
      if (!controller.signal.aborted) loading.value = false
    }
  },
  { immediate: true },
)

function unavailable(key) {
  emit('notice', d(key), t('wemimi.unavailable'))
}
async function share() {
  try {
    await navigator.clipboard.writeText(location.href)
    showToast(d('copied'))
  } catch {
    emit('notice', d('link'), location.href)
  }
}
function addToCart(buy) {
  if (!canPurchase.value) return
  const existing = cart.rows.find(
    (row) =>
      row.product === product.value.id &&
      row.variant === variant.value?.skuId &&
      row.note === note.value,
  )
  if (existing) {
    existing.quantity += quantity.value
    existing.selected = true
  } else
    cart.rows.push({
      id: crypto.randomUUID(),
      product: product.value.id,
      title: product.value.title,
      variant: variant.value?.skuId,
      variantName: skuName(variant.value) || '—',
      shop: product.value.shopName,
      image: safeUrl(variant.value?.picUrl) || photos.value[0],
      cents: price.value,
      quantity: quantity.value,
      note: note.value,
      selected: true,
    })
  if (buy) router.push({ name: 'cart' })
  else showToast(d('added'))
}
</script>
<style scoped>
.detail {
  background: #f6f8f9;
  padding: 32px 24px 46px;
  color: #141619;
}
.product-card,
.lower {
  max-width: 1440px;
  margin: auto;
  background: white;
  border: 1px solid #e4ebef;
  border-radius: 14px;
}
.product-card {
  padding: 23px 23px 26px;
  display: grid;
  grid-template-columns: minmax(0, 552fr) minmax(0, 808fr);
  gap: 32px;
}
.hero,
.thumbs button {
  position: relative;
  overflow: hidden;
  border-radius: 8px;
}
.hero:not(:has(img)) {
  aspect-ratio: 552/624;
  background: #f7f7f7;
}
.thumbs img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.thumbs {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
  margin-top: 14px;
}
.thumbs button {
  aspect-ratio: 104/96;
  border: 1px solid #d7dfe5;
  padding: 2px;
}
.thumbs button[aria-pressed='true'] {
  border-color: #00bdab;
}
.share {
  margin-top: 26px;
  font-size: 16px;
}
header,
.price,
.merchant,
.variants,
.qty,
.actions,
.agree {
  display: flex;
  align-items: center;
  gap: 14px;
}
.merchant,
.variants {
  flex-wrap: wrap;
}
.merchant b {
  background: #ff5800;
  color: white;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 5px;
  font-size: 21px;
}
.merchant a {
  border-radius: 24px;
  background: #141414;
  color: white;
  padding: 6px 16px;
  min-height: 36px;
  text-align: center;
  text-decoration: none;
  font-size: 14px;
}
.merchant a:last-child {
  border-radius: 7px;
  border: 1px solid #00c8b2;
  background: #eafffa;
  color: #008d7c;
}
header {
  justify-content: space-between;
  margin: 20px 0 30px;
  align-items: start;
}
h1 {
  font-size: 22px;
  line-height: 1.45;
  font-weight: 700;
}
header a {
  flex: none;
  font-size: 14px;
}
.price {
  gap: 10px;
}
.price strong {
  color: #ff652e;
  font-size: 40px;
  font-weight: 700;
}
small,
.risk {
  color: #697789;
  font-size: 14px;
}
.shipping {
  background: #f5f6f7;
  border-radius: 8px;
  margin: 23px 0 20px;
  min-height: 109px;
  padding: 15px 19px 18px;
  border: 1px solid #e8eaed;
  color: #14191f;
  line-height: 23px;
  align-items: center;
  display: grid;
  grid-template-columns: 45% 1fr;
  gap: 8px 0;
  font-size: 16px;
}
.shipping button {
  text-align: start;
  text-decoration: underline;
}
.route-step,
.shipping-fee {
  display: flex;
  align-items: center;
}
.route-step {
  gap: 10px;
}
.route-step:first-child,
.shipping button {
  font-weight: 500;
}
.route-step i {
  flex: 0 0 24px;
  height: 24px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #111;
  color: white;
  font-size: 14px;
  font-style: normal;
}
.shipping-fee {
  gap: 7px;
  flex-wrap: wrap;
}
.shipping-fee span {
  min-width: 66px;
}
.shipping-fee small {
  color: inherit;
  font-size: 15px;
  margin-left: 4px;
}
.shipping b {
  background: white;
  min-width: 62px;
  padding: 2px 8px;
  text-align: center;
  line-height: 24px;
  border: 1px solid #e4e7ec;
  border-radius: 5px;
  font-size: 17px;
  font-weight: 500;
}
h2,
.note {
  font-size: 18px;
  font-weight: 650;
  display: block;
  margin: 20px 0 9px;
  line-height: 27px;
}
.variants button,
.qty button,
.qty output,
.note input {
  border: 1px solid #d7dfe5;
  border-radius: 7px;
}
.spec-group + .spec-group,
.spec-group + h2 {
  margin-top: 34px;
}
.variants {
  gap: 12px 16px;
}
.variants button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 9px;
  border-radius: 4px;
  min-height: 30px;
  font-size: 14px;
  font-weight: 500;
}
.variants button[aria-pressed='true'] {
  border-color: #191919;
}
.qty {
  gap: 0;
}
.qty button,
.qty output {
  height: 44px;
  display: grid;
  place-items: center;
  width: 54px;
  border-radius: 4px;
}
.qty output {
  width: 70px;
}
.qty button img {
  width: 18px;
}
.qty small {
  margin-left: 24px;
}
.note input {
  display: block;
  width: 100%;
  height: 46px;
  padding: 0 14px;
  margin-top: 7px;
  font-weight: 400;
  font-size: 16px;
}
.risk {
  line-height: 1.5;
  margin: 16px 0 12px;
  min-height: 46px;
}
.agree {
  min-height: 24px;
  gap: 10px;
  font-weight: 600;
}
.agree input {
  width: 20px;
  height: 20px;
  accent-color: #00ae9d;
}
.actions {
  margin-top: 16px;
}
.actions button {
  flex: 2;
  background: #151515;
  color: white;
  border: 1px solid #151515;
  border-radius: 8px;
  min-height: 57px;
  font-size: 20px;
  font-weight: 600;
}
.actions button + button {
  flex: 1.35;
  background: white;
  color: #151515;
}
.lower {
  margin: 24px auto 0;
  padding: 0 23px 25px;
}
.lower nav {
  display: flex;
  border-bottom: 1px solid #ddd;
  gap: 23px;
  margin-inline: -23px;
  padding-inline: 29px;
}
.lower nav button {
  min-height: 61px;
  width: 143px;
  position: relative;
  font-size: 20px;
  font-weight: 600;
}
.lower nav button[aria-pressed='true'] {
  color: #00bba7;
}
.lower nav button[aria-pressed='true']::after {
  content: '';
  position: absolute;
  inset: auto 15% -1px;
  height: 4px;
  background: currentColor;
}
.description {
  width: min(100%, 750px);
  margin-inline: auto;
  padding-top: 20px;
}
.description img {
  display: block;
  width: 100%;
  height: auto;
}
.variants img {
  width: 26px;
  height: 30px;
  object-fit: contain;
}
.hero img {
  display: block;
  width: 100%;
  height: auto;
}
.actions button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.shopping-notice {
  padding-top: 36px;
  font-size: 14px;
  line-height: 1.9;
  overflow-wrap: anywhere;
}
.shopping-notice h2 {
  font: inherit;
  margin: 0;
}
.shopping-notice h2:not(:first-child) {
  margin-bottom: 12px;
}
.shopping-notice:not(.after-sales) p:nth-child(2) {
  margin-bottom: 14px;
}
.after-sales {
  display: grid;
  gap: 28px;
}
.after-sales ol {
  list-style: decimal inside;
}
.description > p {
  padding: 24px 0;
}
.share,
.actions button {
  display: flex;
  align-items: center;
  gap: 8px;
}
.actions {
  gap: 16px;
}
.actions button {
  justify-content: center;
}
.merchant strong {
  font-size: 17px;
}
.price strong {
  min-width: min(204px, 48%);
  line-height: 60px;
}
.price small,
.qty small {
  font-size: 16px;
}
form > small {
  display: block;
  font-size: 15px;
  line-height: 22px;
}
.qty button,
.qty output {
  border-radius: 0;
}
.qty button:first-child {
  border-radius: 6px 0 0 6px;
}
.qty button:last-of-type {
  border-radius: 0 6px 6px 0;
}
.qty output {
  border-inline: 0;
}
@media (min-width: 1500px) {
  .merchant strong {
    width: 184px;
  }
  .merchant a {
    width: 122px;
  }
  .merchant a:last-child {
    width: 318px;
  }
}
@media (max-width: 850px) {
  .product-card {
    grid-template-columns: minmax(0, 1fr);
  }
  .detail {
    padding: 16px 10px;
  }
  .product-card,
  .lower {
    padding: 16px;
  }
  .shipping {
    grid-template-columns: 1fr;
    row-gap: 12px;
  }
  .shipping-fee,
  .shipping button {
    margin-left: 34px;
  }
  .variants button {
    min-width: 0;
  }
  .lower nav {
    margin-inline: 0;
    padding: 0;
    gap: 4px;
  }
  .lower nav button {
    font-size: 15px;
  }
  .merchant a {
    padding: 6px 12px;
  }
}
</style>
