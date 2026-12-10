<template>
  <main id="main-content" tabindex="-1" class="procurement">
    <header class="hero">
      <div class="wemimi-container">
        <h1>
          {{ p('lead') }}<em>{{ p('title') }}</em>
        </h1>
        <p>{{ p('subtitle') }}</p>
        <ul class="benefits">
          <li v-for="icon in benefits" :key="icon">
            <img :src="asset(icon)" alt="" />
            <div>
              <strong>{{ p(icon) }}</strong
              ><small>{{ p(icon + 'Hint') }}</small>
            </div>
          </li>
        </ul>
      </div>
    </header>
    <div class="wemimi-container">
      <ol class="steps">
        <li v-for="(step, i) in steps" :key="step" :aria-current="i === 0 ? 'step' : undefined">
          <b>{{ i + 1 }}</b
          >{{ p(step) }}
        </li>
      </ol>
      <form @submit.prevent="emit('notice', p('submit'), p('unavailable'))">
        <section v-for="group in groups" :key="group.title" class="card">
          <div>
            <h2>{{ p(group.title) }}</h2>
            <div v-for="[key, type] in group.fields" :key="key" class="field">
              <label :for="key">{{ p(key) }}</label>
              <input
                :id="key"
                v-model="form[key]"
                required
                :type="type"
                :placeholder="p(key + 'Hint')"
                :min="type === 'number' ? stepMinimum(key) : undefined"
                :step="type === 'number' ? 1 : undefined"
                @invalid="localizeValidation($event, key)"
                @input="$event.target.setCustomValidity('')"
              />
            </div>
            <div v-if="group.icon === 'disclaimer'" class="upload">
              <div v-if="preview" class="thumbnail">
                <img :src="preview" :alt="p('uploadedImage')" />
                <div class="image-actions">
                  <button type="button" :aria-label="p('previewImage')" @click="viewer.showModal()">
                    <img class="local-icon" src="/iconfont/eye.svg" width="16" height="16" alt="" />
                  </button>
                  <button type="button" :aria-label="p('removeImage')" @click="removeImage">
                    <img
                      class="local-icon"
                      src="/iconfont/trash.svg"
                      width="16"
                      height="16"
                      alt=""
                    />
                  </button>
                </div>
              </div>
              <label class="picker">
                <input
                  ref="picker"
                  type="file"
                  accept="image/gif,image/jpeg,image/png"
                  :aria-label="p(preview ? 'replace' : 'upload')"
                  @change="chooseImage"
                />
                <img :src="asset('plus')" alt="" /><span>{{ p('upload') }}</span>
              </label>
              <small
                >{{ p('limit', { count: preview ? 1 : 0 }) }}<br />{{ p('formats')
                }}<span role="alert">{{ uploadError ? p('invalidImage') : '' }}</span></small
              >
            </div>
          </div>
          <aside :style="{ backgroundImage: 'url(' + asset(group.icon) + ')' }">
            <h3><b>i</b>{{ p(group.icon) }}</h3>
            <p>{{ p(group.icon + 'Body') }}</p>
          </aside>
        </section>
        <div class="total">
          <strong
            >{{ p('total') }} <output>¥ {{ total }}</output></strong
          ><button>{{ p('submit') }}</button>
        </div>
      </form>
      <section class="limits">
        <h2>{{ p('restrictions') }}</h2>
        <ul>
          <li v-for="icon in restrictions" :key="icon">
            <img :src="asset(icon)" alt="" />
            <div>
              <strong>{{ p(icon) }}</strong>
              <p>{{ p(icon + 'Hint') }}</p>
            </div>
          </li>
        </ul>
      </section>
    </div>
    <dialog
      ref="viewer"
      class="image-viewer"
      :aria-label="p('previewImage')"
      @click="$event.target === viewer && viewer.close()"
    >
      <img v-if="preview" :src="preview" :alt="p('uploadedImage')" />
      <button type="button" :aria-label="p('closePreview')" @click="viewer.close()">
        <img class="local-icon" src="/iconfont/close.svg" width="18" height="18" alt="" />
      </button>
    </dialog>
  </main>
</template>
<script setup>
import { computed, onBeforeUnmount, reactive, ref } from 'vue'
import { t } from '@/i18n'
const p = (key, params) => t('procurement.' + key, params)
const emit = defineEmits(['notice'])
const asset = (name) => new URL(`../../assets/procurement/${name}.svg`, import.meta.url).href
const form = reactive({})
const preview = ref('')
const viewer = ref(null)
const picker = ref(null)
const uploadError = ref(false)
const total = computed(() =>
  (
    (Math.round((form.price || 0) * 100) * (form.quantity || 0) +
      Math.round((form.shipping || 0) * 100)) /
    100
  ).toFixed(2),
)
function stepMinimum(key) {
  if (key === 'quantity') return 1
  // Native number inputs count steps from min. Preserve the entered cents on each step.
  const cents = Math.round(Math.abs(Number(form[key]) || 0) * 100) % 100
  return cents ? cents / 100 : key === 'price' ? 1 : 0
}
function removeImage() {
  URL.revokeObjectURL(preview.value)
  preview.value = ''
  uploadError.value = false
  picker.value.value = ''
  picker.value.focus()
}
function chooseImage(event) {
  const file = event.target.files[0]
  if (!file) return
  if (
    !['image/gif', 'image/jpeg', 'image/png'].includes(file.type) ||
    file.size > 3 * 1024 * 1024
  ) {
    uploadError.value = true
    event.target.value = ''
    return
  }
  URL.revokeObjectURL(preview.value)
  preview.value = URL.createObjectURL(file)
  uploadError.value = false
}
onBeforeUnmount(() => URL.revokeObjectURL(preview.value))
const benefits = ['shield', 'diamond', 'truck']
const steps = ['infoStep', 'reviewStep', 'payStep']
const groups = [
  {
    title: 'infoTitle',
    icon: 'disclaimer',
    fields: [
      ['link', 'url'],
      ['product', 'text'],
      ['shop', 'text'],
      ['remark', 'text'],
    ],
  },
  {
    title: 'feesTitle',
    icon: 'fees',
    fields: [
      ['price', 'number'],
      ['quantity', 'number'],
      ['shipping', 'number'],
    ],
  },
]
const restrictions = ['packages', 'oversize', 'sensitive', 'restricted']
function localizeValidation(event, key) {
  const input = event.target
  input.setCustomValidity('')
  const validity = input.validity
  if (validity.valid) return
  const error =
    validity.valueMissing && !validity.badInput
      ? 'required'
      : {
          link: 'invalidUrl',
          price: 'invalidPrice',
          quantity: 'invalidQuantity',
          shipping: 'invalidShipping',
        }[key]
  input.setCustomValidity(p(error))
}
</script>
<style scoped>
.procurement {
  background: #f9fafc;
  color: #172333;
  padding-bottom: 20px;
}
.hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: linear-gradient(90deg, #f7fafc, #f0fafc 43%, #d8f0f6 65%);
  height: 330px;
  padding-top: 45px;
}
.hero:before {
  content: '';
  position: absolute;
  z-index: -1;
  right: 0;
  inset-block: 0;
  width: min(51.56%, 990px);
  background:
    url('../../assets/procurement/fade.svg') left center/19.2% 100% no-repeat,
    url('../../assets/procurement/scene.webp') center/cover no-repeat;
}
h1 {
  font-size: 58px;
  line-height: 1.5;
  font-weight: 700;
}
.hero em {
  font-style: normal;
  color: #00a9a5;
}
.hero p {
  font-size: 26px;
  color: #34465b;
}
.benefits {
  display: flex;
  margin-top: 55px;
  gap: clamp(16px, 4vw, 78px);
}
.benefits li,
.limits li {
  display: flex;
  align-items: center;
  gap: 14px;
}
.benefits img {
  width: 54px;
}
.benefits strong,
.limits strong {
  font-size: 20px;
  font-weight: 500;
}
.benefits small,
.upload small,
.limits p,
aside p {
  display: block;
  font-size: 15px;
  color: #52647a;
  line-height: 1.65;
}
.steps {
  display: flex;
  position: relative;
  background: white;
  padding: 5px 0;
  height: 88px;
}
.steps:before {
  content: '';
  position: absolute;
  top: 25px;
  left: 16.667%;
  right: 16.667%;
  height: 2px;
  background: linear-gradient(to right, #00a9a5 12.5%, #d9e0e6 12.5%);
}
.steps li {
  z-index: 1;
  flex: 1;
  text-align: center;
}
.steps b {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: #e5eaf0;
  margin: 0 auto 8px;
  font-size: 18px;
}
.steps li:first-child b {
  background: #00a9a5;
  color: white;
}
.card {
  display: grid;
  grid-template-columns: minmax(0, 1.61fr) minmax(0, 1fr);
  gap: 26px;
  margin: 16px 0;
  padding: 24px 24px 24px 26px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 18px #17304a0d;
}
.card:first-child {
  margin-top: 10px;
}
.card h2,
.card h3 {
  font-size: 23px;
  font-weight: 500;
  color: #008f91;
}
.card h2 {
  border-left: 6px solid #00b9b1;
  padding-left: 12px;
  line-height: 26px;
  margin-bottom: 20px;
}
.field {
  display: grid;
  grid-template-columns: clamp(115px, 8.2vw, 158px) 1fr;
  align-items: center;
  margin-bottom: 12px;
}
.field:last-child {
  margin-bottom: 0;
}
.field label:before {
  content: '*';
  color: #e74646;
  margin-right: 12px;
}
.field input {
  width: 100%;
  min-width: 0;
  border: 1px solid #cbd7e5;
  border-radius: 5px;
  height: 44px;
  padding: 0 14px;
  font-size: 14px;
}
.field input::placeholder {
  color: #8393a7;
}
.upload {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding-left: 20px;
  margin-top: 17px;
}
.picker {
  position: relative;
  flex: none;
  width: 104px;
  height: 104px;
  border: 1px dashed #cbd7e5;
  border-radius: 2px;
  background: white;
  display: grid;
  align-content: center;
  justify-items: center;
  gap: 9px;
  cursor: pointer;
}
.picker input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}
.picker:focus-within {
  outline: 2px solid #008f91;
}
.picker img {
  width: 18px;
}
.thumbnail {
  position: relative;
  flex: 0 0 104px;
  height: 104px;
  border: 1px solid #d9d9d9;
  border-radius: 2px;
  padding: 8px;
  background: white;
}
.thumbnail > img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.image-actions {
  position: absolute;
  inset: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0007;
  opacity: 0;
  pointer-events: none;
}
.thumbnail:hover .image-actions,
.thumbnail:focus-within .image-actions {
  opacity: 1;
  pointer-events: auto;
}
.image-actions button {
  display: grid;
  place-items: center;
  width: 24px;
  height: 32px;
  color: white;
}
@media (hover: none) {
  .image-actions {
    opacity: 1;
    pointer-events: auto;
  }
}
.image-viewer {
  position: fixed;
  margin: auto;
  padding: 0;
  border: 0;
  background: transparent;
}
.image-viewer::backdrop {
  background: #000a;
}
.image-viewer img {
  display: block;
  max-width: 90vw;
  max-height: 85vh;
  object-fit: contain;
}
.image-viewer button {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: #0009;
  color: white;
  font-size: 22px;
}
.upload small span {
  display: block;
  color: #ab2323;
}
aside {
  padding: 18px 24px;
  border-radius: 9px;
  background-color: #eaf9f8;
  background-size: 100% 100%;
}
aside h3 {
  display: flex;
  align-items: center;
  gap: 12px;
}
aside b {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #00a9a5;
  color: white;
  font-family: serif;
}
aside p {
  margin-top: 22px;
}
.total {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 11px 20px 11px 28px;
  background: #e6f6f5;
  border-radius: 8px;
  font-size: 20px;
}
.total output {
  color: #00a9a5;
  font-size: 29px;
}
.total button {
  background: #00666e;
  color: white;
  border-radius: 8px;
  width: min(230px, 45%);
  height: 54px;
}
.limits {
  background: white;
  margin-top: 18px;
  padding: 5px 30px 26px;
}
.limits h2 {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  font-size: 25px;
  font-weight: 500;
}
.limits h2:before,
.limits h2:after {
  content: '';
  width: 50px;
  height: 2px;
  background: #00c7b5;
}
.limits ul {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 30px 0;
  margin-top: 28px;
}
.limits li {
  padding: 0 22px 0 8px;
  min-height: 82px;
  gap: 40px;
}
.limits li:nth-child(even) {
  border-left: 1px solid #e1e7ec;
  padding-left: 40px;
}
.limits img {
  width: 56px;
}
@media (min-width: 901px) {
  .card:first-child {
    padding-bottom: 21px;
  }
  .card:nth-child(2) {
    min-height: 270px;
    margin-bottom: 18px;
  }
  .limits {
    min-height: 302px;
  }
}
@media (max-width: 900px) {
  .card {
    grid-template-columns: 1fr;
  }
  .hero:before {
    opacity: 0.4;
  }
  .benefits {
    gap: 20px;
  }
  .limits li {
    gap: 12px;
  }
}
@media (max-width: 600px) {
  .hero {
    height: auto;
    padding: 24px 0;
  }
  .hero h1 {
    font-size: 40px;
  }
  .hero p {
    font-size: 18px;
  }
  .benefits {
    margin-top: 24px;
    flex-wrap: wrap;
  }
  .benefits img {
    width: 32px;
  }
  .benefits strong {
    font-size: 15px;
  }
  .benefits small {
    font-size: 12px;
  }
  .steps {
    font-size: 13px;
  }
  .card {
    padding: 18px;
  }
  .field {
    grid-template-columns: 1fr;
    gap: 5px;
  }
  .upload {
    padding: 0;
    gap: 8px;
  }
  .limits ul {
    grid-template-columns: 1fr;
  }
  .limits li:nth-child(even) {
    border: 0;
    padding-left: 8px;
  }
  .total output {
    font-size: 21px;
  }
}
.image-actions .local-icon,
.image-viewer button .local-icon {
  filter: brightness(0) invert(1);
}
</style>
