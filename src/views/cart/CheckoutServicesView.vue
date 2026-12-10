<template>
  <main id="main-content" class="checkout-page">
    <div class="container">
      <ol class="progress">
        <li
          v-for="(step, index) in steps"
          :key="step"
          :aria-current="index === 1 ? 'step' : undefined"
        >
          <img :src="'/iconfont/service-' + step + '.svg'" alt="" />{{ t('cart.' + step) }}
        </li>
      </ol>
      <h1>商品总数 ({{ rows.reduce((sum, row) => sum + row.quantity, 0) }})</h1>
      <p v-if="!rows.length">
        {{ t('cart.empty') }} · <RouterLink to="/cart">{{ t('nav.cart') }}</RouterLink>
      </p>
      <div v-else class="columns">
        <div class="orders">
          <article v-for="[shop, items] in shops" :key="shop">
            <h2><b>淘</b>{{ shop }}</h2>
            <div v-for="row in items" :key="row.id" class="item">
              <img
                class="product"
                :src="row.image || cartImage(row.product)"
                :alt="label(row.product)"
              />
              <div class="details">
                <strong>{{ label(row.product) }}</strong
                ><small>{{ label(row.variant) }}</small>
                <span>{{ money(row.cents) }}　×{{ row.quantity }}</span>
              </div>
              <div class="actions">
                <button class="choose" aria-haspopup="dialog" @click="openServices(row)">
                  选择服务 <img src="/iconfont/chevron-down.svg" alt="" />
                </button>
                <div class="badges">
                  <span
                    v-for="option in services.filter((o) => chosen[row.id]?.keys.includes(o.key))"
                    :key="option.key"
                    :title="option.name"
                    ><img :src="option.icon" :alt="option.name" /><sup
                      v-if="option.key === 'photo'"
                      >{{ chosen[row.id].quantity }}</sup
                    ></span
                  >
                </div>
                <button class="edit" :aria-label="t('cart.note')" @click="edit(row)">
                  <img src="/iconfont/service-edit.svg" alt="" />
                </button>
              </div>
            </div>
            <footer>
              <span>国内运费：<em>免费</em></span
              ><span>服务费：{{ fees(items) ? money(fees(items)) : '--' }}</span
              ><span>商品总价：{{ money(total(items)) }}</span
              ><strong
                >合计：　<em>{{ money(total(items) + fees(items)) }}</em></strong
              >
            </footer>
          </article>
          <section class="buyers">
            <header>
              <img src="/iconfont/service-crown.svg" alt="" /><strong>星级买手</strong
              ><small>平台会随机分配买手，如果需要指定买手采购，可以选择星级买手。</small>
            </header>
            <div class="buyer-list">
              <button
                v-for="buyer in buyers"
                :key="buyer.name"
                :aria-pressed="buyer.name === selectedBuyer"
                @click="selectedBuyer = buyer.name"
              >
                <img class="avatar" :src="buyer.image" alt="" /><span
                  ><span>{{ buyer.name }}</span
                  ><span v-if="buyer.fee" class="stars" aria-label="三星"
                    ><img
                      v-for="n in 5"
                      :key="n"
                      :src="
                        n <= 3 ? '/iconfont/service-star.svg' : '/iconfont/service-star-empty.svg'
                      "
                      alt="" /></span
                  ><span>{{ buyer.fee ? money(buyer.fee) : '免费' }}</span></span
                >
                <img
                  v-if="buyer.name === selectedBuyer"
                  class="corner"
                  src="/iconfont/service-selected.svg"
                  alt=""
                />
              </button>
            </div>
          </section>
        </div>
        <aside>
          <h2>订单小计</h2>
          <dl>
            <div>
              <dt>国内运费总计</dt>
              <dd><em>免费</em></dd>
            </div>
            <div>
              <dt>买手服务</dt>
              <dd>
                <em>{{ fee ? money(fee) : '免费' }}</em>
              </dd>
            </div>
            <div>
              <dt>商品总价</dt>
              <dd>{{ money(total(rows)) }}</dd>
            </div>
            <div v-if="fees(rows)">
              <dt>增值服务费</dt>
              <dd>{{ money(fees(rows)) }}</dd>
            </div>
          </dl>
          <div class="grand">
            <span
              >总金额　<img
                src="/iconfont/info.svg"
                alt=""
                title="商品总价、增值服务费与买手服务之和" /></span
            ><strong>{{ money(total(rows) + fee + fees(rows)) }}</strong>
          </div>
          <button class="pay" :disabled="!agreed" @click="$emit('notice', '去支付')">去支付</button>
          <div class="agreement">
            <label><input v-model="agreed" type="checkbox" />我已阅读并同意</label
            ><button @click="$emit('notice', 'Wemimi免责声明')">《Wemimi免责声明》</button>
          </div>
          <label
            ><input v-model="authorize" type="checkbox" />授权扣除差额
            <img src="/iconfont/info.svg" alt=""
          /></label>
        </aside>
      </div>
    </div>
    <ServiceDetailDialog ref="serviceDialog" @confirm="chosen[serviceRow] = $event" />
    <RemarkDialog ref="remark" @confirm="editing.note = $event" />
  </main>
</template>
<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import ServiceDetailDialog from '@/components/ServiceDetailDialog.vue'
import { services, serviceCost } from './service-options'
import RemarkDialog from '@/components/RemarkDialog.vue'
import { useCartStore } from '@/stores/cart'
import { useSettingsStore } from '@/stores/settings'
import { i18n, t } from '@/i18n'
import cup from '@/assets/service/cup.webp'
import flask from '@/assets/service/flask.webp'
import milk from '@/assets/service/milk.webp'
import ava from '@/assets/service/ava.webp'
import randomBuyer from '@/assets/service/service-random-buyer.svg'

defineEmits(['notice'])
const cart = useCartStore()
const settings = useSettingsStore()
const route = useRoute()
const steps = ['confirm', 'service', 'payment', 'warehouse', 'parcel', 'received']
const buyers = [
  { name: '随机买手', image: randomBuyer, fee: 0 },
  { name: 'Ava', image: ava, fee: 1000 },
]
const samples = ref([
  {
    id: 'cup',
    shop: '苏泊尔水具旗舰店',
    product: '苏泊尔陶瓷内胆保温杯小巧便携女高颜值冰霸杯保冷咖啡杯外出携带',
    variant: '颜色分类：520mL 云朵奶白',
    quantity: 1,
    cents: 19424,
    image: cup,
  },
  {
    id: 'flask',
    shop: '苏泊尔水具旗舰店',
    product: '苏泊尔按压式保温壶超保温气压壶家用316L大容量暖壶热水壶热水瓶',
    variant: '颜色分类：3.1L 奶油白',
    quantity: 1,
    cents: 44369,
    image: flask,
  },
  {
    id: 'milk',
    shop: '蒙牛旗舰店',
    product: '【天猫U先】蒙牛奶特香醇口味牛奶243ml×12包 清甜好营养',
    variant: '口味：奶特香醇243ml×12盒',
    quantity: 2,
    cents: 12240,
    image: milk,
  },
])
const rows = computed(() =>
  route.query.from === 'cart' ? cart.rows.filter((row) => row.selected) : samples.value,
)
const shops = computed(() => Object.entries(Object.groupBy(rows.value, (row) => row.shop)))
const agreed = ref(true)
const authorize = ref(false)
const chosen = ref({ cup: { keys: ['photo'], quantity: 1, note: '', unpack: '是' } })
const serviceDialog = ref(null)
const serviceRow = ref(null)
const fees = (items) => items.reduce((sum, row) => sum + serviceCost(chosen.value[row.id]), 0)
function openServices(row) {
  serviceRow.value = row.id
  serviceDialog.value.open(chosen.value[row.id])
}
const selectedBuyer = ref(buyers[0].name)
const fee = computed(() => buyers.find((b) => b.name === selectedBuyer.value).fee)
const remark = ref(null)
const editing = ref(null)
const money = (cents) => settings.price(cents / 100)
const total = (items) => items.reduce((sum, row) => sum + row.cents * row.quantity, 0)
const cartImage = (name) => new URL(`../../assets/cart/${name}.webp`, import.meta.url).href
const label = (key) => (i18n.global.te('cart.' + key) ? t('cart.' + key) : key)
function edit(row) {
  editing.value = row
  remark.value.open(row.note)
}
</script>
<style scoped>
.checkout-page {
  background: #f4f6f8;
  color: #172333;
  font-size: 14px;
  padding: 16px 24px 30px;
}
.container {
  max-width: 1440px;
  margin: auto;
}
.progress {
  display: flex;
  padding: 0;
  margin: 0;
  height: 88px;
  list-style: none;
}
.progress li {
  flex: 1;
  text-align: center;
  position: relative;
  color: #657890;
  font-size: 15px;
}
.progress li:nth-child(-n + 2) {
  color: #00b8b7;
}
.progress li:not(:last-child)::after {
  content: '';
  height: 2px;
  background: #d6dfe9;
  position: absolute;
  left: 50%;
  width: 100%;
  top: 21px;
}
.progress li:first-child::after {
  background: #00bfbc;
}
.progress img {
  display: block;
  position: relative;
  z-index: 1;
  width: 44px;
  height: 44px;
  margin: 0 auto 6px;
}
h1 {
  font-size: 21px;
  line-height: 32px;
  margin: 0 0 8px;
}
.columns {
  display: grid;
  grid-template-columns: minmax(0, 1036fr) minmax(310px, 384fr);
  gap: 16px;
  align-items: start;
}
.orders {
  display: grid;
  gap: 16px;
}
article,
.buyers,
aside {
  background: white;
  border-radius: 12px;
  box-shadow: 0 3px 14px #1f36520a;
}
article {
  padding: 0 14px 12px;
}
h2 {
  margin: 0;
}
article h2 {
  height: 48px;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 0 4px;
  font-size: 16px;
  border-bottom: 1px solid #edf0f4;
}
h2 b {
  font-size: 14px;
  background: #ff6300;
  color: white;
  border-radius: 8px;
  padding: 3px 6px;
}
.item {
  display: grid;
  grid-template-columns: 92px 1fr auto;
  gap: 16px;
  padding: 12px 14px 12px 4px;
  min-height: 116px;
  align-items: start;
}
.item + .item {
  border-top: 1px solid #edf0f4;
}
.product {
  width: 92px;
  height: 92px;
  border-radius: 8px;
  object-fit: cover;
}
.details,
.actions {
  min-height: 92px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: space-between;
}
.details strong {
  font-size: 15px;
  font-weight: 500;
}
.details small {
  font-size: 12px;
  background: #f3f5f7;
  padding: 3px 9px;
  color: #5d6e84;
  border-radius: 24px;
}
.details span {
  font-size: 16px;
}
.actions {
  align-items: flex-end;
}
.choose,
.pay,
.buyer-list button,
.edit,
.agreement button {
  cursor: pointer;
}
.choose {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 7px 12px;
  background: #e6f8f6;
  border-radius: 8px;
  color: #009e98;
}
.choose img,
.grand img,
aside label img {
  width: 16px;
}
.badges {
  display: flex;
  gap: 6px;
}
.badges span {
  position: relative;
  border: 1px solid #00bdb9;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  display: grid;
  place-items: center;
}
.badges img {
  max-width: 100%;
}
.badges sup {
  position: absolute;
  right: -4px;
  top: -6px;
  background: #00aaa8;
  color: white;
  padding: 0 4px;
  border-radius: 10px;
  font-size: 12px;
}
.edit {
  padding: 5px;
}
.edit img {
  width: 20px;
}
.options {
  grid-column: 1/-1;
  display: flex;
  gap: 16px;
  background: #f5faf9;
  padding: 12px;
}
.orders footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 18px;
  flex-wrap: wrap;
  background: #e8f7f6;
  border-radius: 8px;
  min-height: 36px;
  padding: 6px 16px;
  margin-top: 12px;
  font-size: 13px;
}
em {
  font-style: normal;
  color: #00aaa7;
}
.orders footer strong {
  margin-left: 5%;
  font-size: 15px;
}
.orders footer strong em {
  font-size: 17px;
}
.buyers header {
  padding: 10px 20px;
  background: #fff8e7;
  display: flex;
  align-items: center;
  gap: 10px;
  border-radius: 12px;
  color: #b56b0b;
}
.buyers header img {
  width: 24px;
}
.buyers small {
  color: #768599;
  margin-left: 12px;
  font-size: 13px;
}
.buyer-list {
  padding: 10px 16px;
  display: flex;
  gap: 14px;
}
.buyer-list button {
  position: relative;
  overflow: hidden;
  border: 1px solid #e3e9ef;
  background: #f6f8fa;
  border-radius: 8px;
  width: 240px;
  height: 76px;
  display: flex;
  align-items: center;
  gap: 16px;
  text-align: left;
  padding: 10px 14px;
  font-size: 16px;
}
.buyer-list button:first-child {
  width: 224px;
}
.buyer-list button[aria-pressed='true'] {
  border-color: #00bcc4;
  background: #effbfa;
}
.avatar {
  width: 52px;
  height: 52px;
  border-radius: 8px;
}
.buyer-list button:first-child .avatar {
  width: 50px;
  height: 50px;
}
.buyer-list button > span {
  display: grid;
  gap: 4px;
}
.stars {
  display: flex;
  gap: 4px;
}
.stars img {
  width: 15px;
}
.corner {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 32px;
}
aside {
  padding: 18px 20px 16px;
}
aside h2 {
  font-size: 20px;
}
dl {
  margin: 16px 0 0;
  padding-bottom: 14px;
  border-bottom: 1px solid #e5ebef;
}
dl div,
.grand {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
dl div {
  min-height: 32px;
}
dt {
  color: #718097;
}
dd {
  margin: 0;
  font-size: 16px;
}
.grand {
  padding: 12px 0 16px;
}
.grand strong {
  font-size: 24px;
}
.pay {
  background: linear-gradient(110deg, #00bfae, #00a8ce);
  width: 100%;
  height: 44px;
  border-radius: 8px;
  color: white;
  font-size: 17px;
  font-weight: 600;
}
.pay:disabled {
  opacity: 0.5;
  cursor: default;
}
aside label,
.agreement,
.options label {
  display: flex;
  gap: 8px;
  align-items: center;
}
aside label,
.agreement button {
  font-size: 14px;
}
.agreement {
  margin: 14px 0 10px;
  gap: 2px;
}
.agreement button {
  color: #167ec7;
}
input {
  accent-color: #00b9b2;
  width: 17px;
  height: 17px;
}
button {
  border: 0;
  background: transparent;
  color: inherit;
}
@media (max-width: 900px) {
  .columns {
    grid-template-columns: 1fr;
  }
  .progress {
    height: auto;
    margin-bottom: 24px;
  }
  .progress li {
    font-size: 14px;
  }
  .checkout-page {
    padding: 16px;
  }
  .orders footer {
    gap: 10px;
  }
}
@media (max-width: 600px) {
  .progress img {
    width: 36px;
    height: 36px;
  }
  .progress li:not(:last-child)::after {
    top: 18px;
  }
  .progress li {
    font-size: 12px;
  }
  .item {
    grid-template-columns: 74px minmax(0, 1fr);
    gap: 10px;
    padding-right: 0;
  }
  .product {
    width: 74px;
    height: 74px;
  }
  .actions {
    grid-column: 1/-1;
    flex-direction: row;
    min-height: 0;
    align-items: center;
    gap: 10px;
  }
  .details {
    min-height: 90px;
  }
  .buyers header,
  .buyer-list {
    flex-wrap: wrap;
  }
  .buyer-list button,
  .buyer-list button:first-child {
    width: 100%;
  }
  .buyers small {
    margin: 0;
  }
  .orders footer strong {
    margin-left: 0;
  }
}
h1,
aside h2 {
  font-weight: 600;
}
.grand > span {
  display: flex;
  align-items: center;
  gap: 12px;
}
.choose {
  min-width: 108px;
  justify-content: center;
}
</style>
