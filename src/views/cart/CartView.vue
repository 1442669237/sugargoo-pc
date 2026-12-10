<template>
  <main id="main-content" class="cart-view">
    <div class="cart-body">
      <ol class="steps">
        <li v-for="step in steps" :key="step">
          <img :src="asset(step + '.svg')" alt="" />{{ label(step) }}
        </li>
      </ol>
      <template v-if="cart.rows.length">
        <div class="table-scroll">
          <div class="table-inner">
            <div class="grid-row heading">
              <label
                ><span class="checkbox-control"
                  ><input
                    type="checkbox"
                    :checked="allSelected"
                    @change="select(cart.rows, $event)" /><img
                    src="/iconfont/check.svg"
                    width="15"
                    height="15"
                    alt="" /></span
                >{{ label('all') }}</label
              >
              <span v-for="key in columns" :key="key">{{ label(key) }}</span>
            </div>
            <section v-for="[shop, rows] in shops" :key="shop">
              <h2>
                <span class="checkbox-control">
                  <input
                    type="checkbox"
                    :aria-label="shop"
                    :checked="rows.every((row) => row.selected)"
                    @change="select(rows, $event)"
                  />
                  <img src="/iconfont/check.svg" width="15" height="15" alt="" />
                </span>
                <b>{{ shop === 'EXQUISITE' ? 'Qk' : '淘' }}</b
                >{{ shop }}{{ shop === 'Cheerdots' ? label('flagship') : '' }}
              </h2>
              <div v-for="row in rows" :key="row.id" class="grid-row product-row">
                <div class="thumbnail">
                  <span class="checkbox-control"
                    ><input
                      v-model="row.selected"
                      type="checkbox"
                      :aria-label="
                        (row.title || label(row.product)) +
                        ' ' +
                        (row.variantName || label(row.variant))
                      " /><img src="/iconfont/check.svg" width="15" height="15" alt="" /></span
                  ><img :src="row.image || asset(row.product + '.webp')" alt="" />
                </div>
                <div class="details">
                  <strong>{{ row.title || label(row.product) }}</strong
                  ><small>{{ row.variantName || label(row.variant) }}</small>
                </div>
                <div class="product-note">
                  <p v-if="row.note" :title="row.note">{{ row.note }}</p>
                  <button type="button" :title="label('note')" @click="editNote(row)">
                    <img :src="asset('edit.svg')" :alt="label('note')" />
                  </button>
                </div>
                <strong>{{ money(row.cents) }}</strong>
                <div class="stepper">
                  <button
                    type="button"
                    :disabled="row.quantity <= 1"
                    :aria-label="label('qty') + ' −'"
                    @click="row.quantity--"
                  >
                    <img
                      class="local-icon"
                      src="/iconfont/minus.svg"
                      width="16"
                      height="16"
                      alt=""
                    />
                  </button>
                  <output>{{ row.quantity }}</output>
                  <button type="button" :aria-label="label('qty') + ' +'" @click="row.quantity++">
                    <img class="local-icon" src="/iconfont/add.svg" width="16" height="16" alt="" />
                  </button>
                </div>
                <strong class="amount">{{ money(row.cents * row.quantity) }}</strong>
                <button class="remove" @click="remove([row])">{{ label('remove') }}</button>
              </div>
              <footer>
                {{ label('freight') }}： <em>FREE</em> {{ label('subtotal') }}：
                <strong>{{ money(total(rows)) }}</strong>
              </footer>
            </section>
          </div>
        </div>
        <div class="summary">
          <label
            ><span class="checkbox-control"
              ><input
                type="checkbox"
                :checked="allSelected"
                @change="select(cart.rows, $event)" /><img
                src="/iconfont/check.svg"
                width="15"
                height="15"
                alt="" /></span
            >{{ label('all') }}</label
          >
          <button :disabled="!selected.length" @click="remove(selected)">
            <img :src="asset('delete.svg')" alt="" />{{ label('remove') }}
          </button>
          <span
            >{{ label('selected') }}：<em>{{ selected.length }}</em></span
          >
          <span
            >{{ label('total') }}： <strong>{{ money(total(selected)) }}</strong></span
          >
          <button class="estimate" @click="$router.push({ name: 'shipping-estimate' })">
            {{ label('estimate') }}<small>{{ label('international') }}</small>
          </button>
          <button
            class="checkout"
            :disabled="!selected.length"
            @click="$router.push({ name: 'checkout-services', query: { from: 'cart' } })"
          >
            {{ label('checkout') }} ({{ selected.length }})
          </button>
        </div>
      </template>
      <p v-else class="empty">{{ label('empty') }}</p>
    </div>
    <RemarkDialog ref="remarkDialog" @confirm="editingRow.note = $event" />
  </main>
</template>
<script setup>
import RemarkDialog from '@/components/RemarkDialog.vue'
import { computed, ref } from 'vue'
import { useCartStore } from '@/stores/cart'
import { useSettingsStore } from '@/stores/settings'
import { t } from '@/i18n'

defineEmits(['notice'])
const remarkDialog = ref(null)
const editingRow = ref(null)
const cart = useCartStore()
const settings = useSettingsStore()
const steps = ['confirm', 'service', 'payment', 'warehouse', 'parcel', 'received']
const columns = ['product', 'note', 'price', 'qty', 'amount', 'action']
const label = (key) => t('cart.' + key)
const asset = (name) => new URL(`../../assets/cart/${name}`, import.meta.url).href
const shops = computed(() =>
  [...new Set(cart.rows.map((row) => row.shop))].map((shop) => [
    shop,
    cart.rows.filter((row) => row.shop === shop),
  ]),
)
const selected = computed(() => cart.rows.filter((row) => row.selected))
const allSelected = computed(() => selected.value.length === cart.rows.length)
const money = (cents) => settings.price(cents / 100)
const total = (rows) => rows.reduce((sum, row) => sum + row.cents * row.quantity, 0)
function select(rows, event) {
  rows.forEach((row) => {
    row.selected = event.target.checked
  })
}
function remove(rows) {
  if (window.confirm(label('remove') + ' (' + rows.length + ')?'))
    cart.rows = cart.rows.filter((row) => !rows.includes(row))
}
function editNote(row) {
  editingRow.value = row
  remarkDialog.value.open(row.note)
}
</script>
<style scoped>
.cart-view {
  background: #f9fafc;
  color: #111b2d;
  padding: 16px 24px 20px;
  font-size: 16px;
  font-weight: 500;
}
.cart-body {
  max-width: 1440px;
  margin: auto;
}
.steps {
  display: flex;
  justify-content: space-between;
  padding: 0 6.66%;
  margin: 0 0 14px;
  height: 92px;
  list-style: none;
}
.steps li {
  width: 148px;
  text-align: center;
  position: relative;
  color: #465b7d;
  font-size: 15px;
}
.steps li:first-child {
  color: #00b5ae;
}
.steps li:not(:last-child):after {
  content: '';
  position: absolute;
  left: 50%;
  top: 25px;
  width: clamp(100%, 12vw, 220px);
  height: 2px;
  background: #a4e4e1;
}
.steps img {
  display: block;
  width: 52px;
  height: 52px;
  margin: 0 auto 7px;
  position: relative;
  z-index: 1;
}
.grid-row {
  display: grid;
  grid-template-columns: 128px minmax(0, 2.6fr) 1fr 1fr minmax(120px, 1fr) 1.2fr 0.8fr;
  align-items: center;
  text-align: center;
}
.table-scroll {
  overflow: hidden;
  border: 1px solid #e5eaf0;
  border-radius: 10px;
  background: white;
  margin-bottom: 14px;
}
.heading,
.product-row,
.summary,
.empty {
  background: white;
}
.heading {
  height: 44px;
  background: #f8fafc;
  border-bottom: 1px solid #e5eaf0;
}
.heading label,
.thumbnail,
h2 {
  padding-left: 16px;
}
.heading span:first-of-type,
.details {
  text-align: left;
}
label,
.thumbnail,
.summary button,
h2 {
  display: flex;
  align-items: center;
  gap: 10px;
}
input[type='checkbox'] {
  appearance: none;
  border: 1px solid #c8d2e0;
  border-radius: 5px;
  background: #fff;
  width: 20px;
  height: 20px;
  cursor: pointer;
  flex: none;
}
input[type='checkbox']:checked {
  border-color: #17b3ad;
  background-color: #17b3ad;
}
.checkbox-control {
  display: inline-grid;
  place-items: center;
  flex: none;
}
.checkbox-control > * {
  grid-area: 1 / 1;
}
.checkbox-control img {
  visibility: hidden;
  pointer-events: none;
}
.checkbox-control input:checked + img {
  visibility: visible;
}
input[type='checkbox']:focus-visible {
  outline: 2px solid #008981;
  outline-offset: 2px;
}
@media (forced-colors: active) {
  input[type='checkbox'],
  input[type='checkbox']:checked {
    appearance: auto;
  }
}

section + section {
  border-top: 1px solid #dbe2eb;
}
h2,
footer {
  display: flex;
  align-items: center;
}
h2 {
  height: 40px;
  font-size: 15px;
  font-weight: 700;
  gap: 12px;
}
h2 b {
  background: #ff6900;
  color: white;
  border-radius: 6px;
  padding: 3px;
  font-size: 16px;
}
.product-row {
  min-height: 84px;
  position: relative;
}
.product-row + .product-row:before {
  content: '';
  height: 1px;
  background: #dee5ee;
  position: absolute;
  inset: 0 16px auto;
}
.thumbnail > img {
  height: 68px;
  width: 68px;
  object-fit: contain;
  border-radius: 6px;
}
.details {
  padding-right: 16px;
  display: grid;
  justify-items: start;
  gap: 5px;
}
.details strong {
  font-weight: 500;
  line-height: 1.45;
}
.details small,
.stepper {
  border: 1px solid #dee5ee;
  background: #f7f9fc;
}
.details small {
  border-radius: 20px;
  padding: 4px 22px;
  font-size: 14px;
}
.product-note {
  display: grid;
  justify-items: center;
  gap: 6px;
  min-width: 0;
  padding: 6px 4px;
}
.product-note p {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
  overflow-wrap: anywhere;
  white-space: pre-line;
  font-size: 14px;
  line-height: 1.4;
}
.product-note button img {
  width: 20px;
  margin: auto;
}
.stepper {
  z-index: 1;
  display: grid;
  grid-template-columns: 1fr 1.3fr 1fr;
  grid-template-rows: minmax(0, 1fr);
  justify-self: center;
  border-radius: 7px;
  height: 36px;
  width: 120px;
  max-width: 100%;
  overflow: hidden;
}
.stepper button,
.stepper output {
  display: grid;
  place-items: center;
}
.stepper button {
  width: 100%;
  height: 100%;
}
.stepper output {
  border-inline: 1px solid #dee5ee;
}
button:disabled {
  opacity: 0.45;
  cursor: default;
}
.remove {
  text-decoration: underline;
}
.amount,
em,
footer strong,
.summary strong {
  color: #ff5800;
  font-style: normal;
}
footer {
  min-height: 38px;
  border-top: 1px solid #eef1f5;
  font-size: 14px;
  justify-content: flex-end;
  padding-inline: 25px;
  gap: 18px;
}
footer strong {
  font-size: 18px;
}
.summary {
  display: flex;
  align-items: center;
  gap: 4%;
  border-radius: 12px;
  overflow: hidden;
  min-height: 60px;
  padding-left: 25px;
}
.summary button img {
  width: 22px;
}
.summary span:first-of-type {
  margin-left: auto;
}
.summary strong {
  font-size: 26px;
}
.estimate,
.checkout {
  align-self: stretch;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-weight: 700;
}
.estimate {
  flex-direction: column;
  width: 9.72%;
  background: #fff0df;
  color: #ff5800;
  margin-left: auto;
}
.estimate small {
  font-weight: 500;
}
.checkout {
  width: 15.28%;
  background: #00b5ae;
  color: white;
  font-size: 21px;
  margin-left: -4%;
}
.empty {
  text-align: center;
  padding: 60px;
}
@media (max-width: 1100px) {
  .cart-view {
    padding-inline: 12px;
  }
  .table-scroll {
    overflow: auto;
  }
  .table-inner {
    min-width: 930px;
  }
  .summary {
    gap: 12px;
    flex-wrap: wrap;
    padding: 12px;
  }
  .checkout {
    margin: 0;
    min-height: 48px;
  }
  .steps {
    padding: 0;
  }
  .steps li {
    flex: 1;
    width: auto;
  }
  .steps li:not(:last-child):after {
    width: 100%;
  }
}
@media (max-width: 600px) {
  .steps {
    height: auto;
  }
  .steps img {
    width: 34px;
    height: 34px;
  }
  .steps li {
    font-size: 12px;
  }
  .steps li:not(:last-child):after {
    top: 17px;
  }
  .summary span:first-of-type {
    margin-left: 0;
  }
  .estimate,
  .checkout {
    width: auto;
    padding: 8px 16px;
  }
  .summary strong {
    font-size: 20px;
  }
}
</style>
