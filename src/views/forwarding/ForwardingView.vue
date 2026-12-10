<template>
  <main id="main-content" class="forwarding" tabindex="-1">
    <header class="hero">
      <div class="wemimi-container">
        <h1>
          {{ f('lead') }}<em>{{ f('title') }}</em>
        </h1>
        <p>{{ f('subtitle') }}</p>
        <ol class="steps">
          <li v-for="([key, icon], index) in steps" :key="key">
            <span class="step-icon"><img :src="asset(icon)" alt="" /></span>
            <div>
              <strong
                ><small>0{{ index + 1 }}</small> {{ f(key) }}</strong
              >
              <p>{{ f(key + 'Hint') }}</p>
            </div>
          </li>
        </ol>
      </div>
    </header>
    <div class="wemimi-container content">
      <form class="card form" @submit.prevent="notice('order')">
        <header class="row">
          <div>
            <h2>{{ f('addOrder') }}</h2>
            <p>{{ f('intro') }}</p>
          </div>
          <button type="button" class="outline history" @click="notice('history')">
            <img :src="asset('note')" alt="" />{{ f('history') }}
          </button>
        </header>
        <section class="panel">
          <div class="row">
            <div class="section-title">
              <b>1</b>
              <div>
                <h3>{{ f('addressTitle') }}</h3>
                <p>{{ f('addressHint') }}</p>
              </div>
            </div>
            <button
              type="button"
              class="outline"
              @click="copy(addressLines.map(([, value]) => value).join('\n'))"
            >
              {{ f('copyAll') }} <img :src="asset('copy')" alt="" />
            </button>
          </div>
          <dl class="address">
            <div v-for="[key, value, icon] in addressLines" :key="key">
              <dt><img :src="asset(icon)" alt="" />{{ f(key) }}</dt>
              <dd>{{ value }}</dd>
            </div>
          </dl>
        </section>
        <section class="panel">
          <div class="section-title">
            <b>2</b>
            <div>
              <h3>{{ f('tracking') }}</h3>
              <p>{{ f('trackingHint') }}</p>
            </div>
          </div>
          <div v-for="row in rows" :key="row.id" class="fields">
            <label
              ><img :src="asset('truck')" alt="" /><input
                v-model.trim="row.number"
                required
                pattern=".*\S.*"
                :aria-label="f('number')"
                :placeholder="f('number')"
            /></label>
            <label
              ><img :src="asset('note')" alt="" /><input
                v-model="row.note"
                :aria-label="f('remarks')"
                :placeholder="f('remarks')"
            /></label>
            <label
              ><img :src="asset('box')" alt="" /><input
                v-model="row.description"
                :aria-label="f('itemDescription')"
                :placeholder="f('itemDescription')"
            /></label>
            <button
              v-if="rows.length > 1"
              type="button"
              class="remove"
              :aria-label="f('remove')"
              @click="rows = rows.filter((item) => item.id !== row.id)"
            >
              <img class="local-icon" src="/iconfont/trash.svg" width="20" height="20" alt="" />
            </button>
          </div>
          <button type="button" class="add" @click="rows.push(newRow())">
            <img class="local-icon" src="/iconfont/add.svg" width="16" height="16" alt="" />
            {{ f('tracking') }}
          </button>
          <div class="tips">
            <span aria-hidden="true">!</span>
            <div>
              <strong>{{ f('tips') }}</strong>
              <ol>
                <li>{{ f('trackingTip') }}</li>
                <li>{{ f('paymentTip') }}</li>
              </ol>
            </div>
          </div>
        </section>
        <div class="agreement">
          <label><input type="checkbox" required /> {{ f('agree') }}</label>
          <button type="button" @click="notice('terms')">{{ f('terms') }}</button>
        </div>
        <div class="actions row">
          <button type="button" class="outline" @click="$router.push({ name: 'shipping-estimate' })">
            <img :src="asset('calc')" alt="" />{{ f('estimate') }}</button
          ><button class="submit">{{ f('order') }} →</button>
        </div>
      </form>
      <aside class="card benefits">
        <img class="global" src="@/assets/forwarding/global.webp" alt="" />
        <h3>{{ f('benefits') }}</h3>
        <div v-for="icon in benefits" :key="icon" class="benefit">
          <span><img :src="asset(icon)" alt="" /></span>
          <div>
            <strong>{{ f(icon) }}</strong>
            <p>{{ f(icon + 'Hint') }}</p>
          </div>
        </div>
      </aside>
    </div>
  </main>
</template>
<script setup>
import { computed, ref } from 'vue'
import { t } from '@/i18n'
import { showToast } from '@/utils/toast'
const props = defineProps({ recipient: { type: String, default: '示例收件人' } })
const emit = defineEmits(['notice'])
const f = (key) => t('forwarding.' + key)
const icons = import.meta.glob('../../assets/forwarding/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
})
const asset = (name) => icons['../../assets/forwarding/' + name + '.svg']
const steps = [
  ['order', 'clipboard'],
  ['receive', 'warehouseIcon'],
  ['ship', 'plane'],
]
const benefits = ['pin', 'gift', 'globe', 'shield']
const addressLines = computed(() => [
  ['recipient', props.recipient, 'user'],
  [
    'address',
    '广东省，惠州市，惠城区，水口街道，东江高新科技产业园上霞北路5号南宇科技园B栋四楼402',
    'home',
  ],
  ['postal', '516000', 'envelope'],
  ['phone', '18129753130', 'phone'],
])
let nextId = 0
const newRow = () => ({ id: ++nextId, number: '', note: '', description: '' })
const rows = ref([newRow()])
const notice = (key) => emit('notice', f(key), t('wemimi.unavailable'))
async function copy(text) {
  try {
    await navigator.clipboard.writeText(text)
    showToast(f('copied'), { type: 'success' })
  } catch {
    showToast(f('copyFail'))
  }
}
</script>
<style scoped>
.forwarding {
  --accent: #009fa8;
  color: #17263b;
  background: #f8fafc;
  font-size: 16px;
  line-height: 1.5;
}
.hero {
  background: #daf1fd;
  position: relative;
  isolation: isolate;
  padding: 44px 0 14px;
}
.hero::before {
  content: '';
  position: absolute;
  z-index: -1;
  inset: 0 0 0 auto;
  width: min(66%, 1086px);
  background:
    linear-gradient(90deg, #daf1fd, transparent 40%),
    url('@/assets/forwarding/air.webp') center/cover;
}
.hero h1 {
  font-size: clamp(36px, 2.72vw, 52px);
  line-height: 1.5;
  font-weight: 700;
  color: #14232d;
}
.hero em {
  font-style: normal;
  color: var(--accent);
}
.hero h1 + p {
  font-size: 24px;
  color: #465a70;
}
.steps {
  display: flex;
  gap: 5%;
  padding: 12px 24px;
  margin: 54px 0 0;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 18px #21465c0c;
}
.steps li {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 10px 12px;
  min-height: 76px;
  position: relative;
}
.steps li:not(:last-child)::after {
  content: '→';
  position: absolute;
  left: 105%;
  color: #bfccd8;
}
.steps li:first-child {
  background: #edf8f8;
  border-radius: 10px;
  color: var(--accent);
}
.step-icon,
.section-title b,
.benefit span,
.tips > span {
  display: grid;
  place-items: center;
  flex: none;
}
.step-icon {
  background: #f0f3f6;
  border-radius: 12px;
  width: 54px;
  height: 54px;
}
.steps li:first-child .step-icon,
.section-title b {
  background: #00b4b2;
  color: white;
}
.steps small {
  font-size: 12px;
  margin-right: 6px;
}
.steps p,
.form p,
.benefit p {
  color: #607086;
  font-size: 14px;
}
.steps strong {
  font-size: 18px;
}
.content {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 250px;
  gap: 16px;
  padding-block: 24px 28px;
  align-items: start;
}
.card,
.panel {
  background: white;
  border-radius: 14px;
  box-shadow: 0 4px 20px #19374e0c;
}
.form {
  padding: 18px 24px 22px;
}
.row,
.section-title,
.actions,
.benefit,
.outline,
.agreement,
.agreement label,
.fields label,
.address dt {
  display: flex;
  align-items: center;
  gap: 12px;
}
.row {
  justify-content: space-between;
}
.form h2 {
  font-size: 28px;
  font-weight: 700;
}
.form header p {
  font-size: 16px;
}
.outline,
.submit,
.add {
  border: 1px solid #00afb7;
  border-radius: 7px;
  color: var(--accent);
  padding: 9px 20px;
  font-weight: 600;
  justify-content: center;
}
.history {
  color: #42516a;
  border-color: #d0dae2;
}
.outline img,
.fields img,
.address img {
  width: 20px;
  height: 20px;
  flex: none;
}
.panel {
  margin-top: 16px;
  padding: 18px;
}
.section-title {
  gap: 16px;
}
.section-title b {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  font-size: 24px;
}
h3 {
  font-size: 21px;
  font-weight: 650;
}
.address {
  margin: 16px 0 0;
  font-size: 15px;
  background:
    linear-gradient(to right, transparent 16%, #eaf7f8 34%),
    url('@/assets/forwarding/warehouse.webp') left center/auto 202px no-repeat,
    #eaf7f8;
  border-radius: 11px;
  padding: 10px 22px 10px 25%;
}
.address > div {
  display: flex;
  gap: 16px;
  align-items: center;
  min-height: 46px;
  border-bottom: 1px solid #dae9eb;
}
.address > div:last-child {
  border: 0;
}
.address dt {
  min-width: 126px;
  font-size: 14px;
  color: #536780;
}
.address dd {
  margin: 0;
  overflow-wrap: anywhere;
}
.fields {
  display: flex;
  gap: 10px;
  margin: 16px 0 0;
}
.remove {
  display: grid;
  place-items: center;
  min-width: 36px;
  min-height: 36px;
  color: #536780;
}
.remove:hover {
  color: #bd362f;
}
.fields label {
  min-width: 0;
  flex: 1;
  border: 1px solid #cbd6e2;
  border-radius: 6px;
  padding: 12px;
}
.fields label:focus-within {
  outline: 2px solid var(--accent);
}
.fields input {
  width: 100%;
  min-width: 0;
  outline: none;
}
.add {
  border-style: dashed;
  width: 100%;
  margin-top: 10px;
  min-height: 46px;
}
.tips {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 10px 16px;
  background: #fff5ed;
  color: #e97030;
  border: 1px solid #ffe1d1;
  border-radius: 10px;
  margin-top: 10px;
}
.tips > span {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #ff8138;
  color: white;
  font-weight: 700;
  margin-top: 5px;
}
.tips ol {
  color: #64748b;
  list-style: decimal;
  padding-left: 18px;
  font-size: 13px;
}
.agreement {
  flex-wrap: wrap;
  gap: 5px;
  margin-block: 16px;
  color: #52657a;
  font-size: 15px;
}
.agreement input {
  width: 19px;
  height: 19px;
  accent-color: var(--accent);
}
.agreement button {
  color: var(--accent);
  text-decoration: underline;
}
.actions button {
  width: min(310px, 46%);
  min-height: 53px;
}
.submit {
  background: var(--accent);
  color: white;
}
.benefits {
  padding: 22px 18px 30px;
}
.global {
  width: 218px;
  height: 204px;
  object-fit: contain;
  margin: auto;
  mask-image:
    linear-gradient(90deg, transparent, #000 15%, #000 85%, transparent),
    linear-gradient(transparent, #000 15%, #000 85%, transparent);
  mask-composite: intersect;
}
.benefits h3 {
  text-align: center;
  margin-block: 16px;
}
.benefit {
  gap: 16px;
  margin-top: 20px;
  min-height: 52px;
}
.benefit span {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #e4f8f9;
}
.benefit img {
  width: 26px;
}
button:hover {
  filter: brightness(0.91);
}
@media (max-width: 1050px) {
  .content {
    grid-template-columns: minmax(0, 1fr) 205px;
  }
  .steps {
    gap: 1%;
    padding: 12px;
  }
  .steps li::after {
    display: none;
  }
  .address {
    padding-left: 18%;
  }
  .fields {
    flex-wrap: wrap;
  }
  .history {
    max-width: 190px;
  }
}
@media (max-width: 760px) {
  .hero {
    padding-top: 24px;
  }
  .hero h1 + p {
    font-size: 18px;
  }
  .steps {
    margin-top: 28px;
    display: grid;
    gap: 4px;
  }
  .steps li {
    min-height: 60px;
  }
  .step-icon {
    width: 42px;
    height: 42px;
  }
  .content {
    grid-template-columns: 1fr;
  }
  .form,
  .panel {
    padding: 14px;
  }
  .row {
    flex-wrap: wrap;
  }
  .address {
    padding: 10px;
    background: #eaf7f8;
  }
  .address dt {
    min-width: 86px;
  }
  .fields {
    display: grid;
  }
  .agreement {
    align-items: baseline;
  }
  .benefits {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
  .global,
  .benefits h3 {
    grid-column: 1/-1;
  }
  .benefit {
    margin: 0;
    gap: 8px;
  }
  .actions {
    flex-wrap: nowrap;
  }
  .actions button {
    width: 50%;
  }
}
</style>
