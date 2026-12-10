<template>
  <dialog ref="dialog" aria-labelledby="services-title" @click="backdrop">
    <div class="panel">
      <header>
        <h2 id="services-title">选择服务</h2>
        <p>为商品添加增值服务，可按需选择，服务费用将在提交订单时一并结算。</p>
        <button class="close" aria-label="关闭" @click="dialog.close()">
          <img src="/iconfont/close.svg" alt="" />
        </button>
      </header>
      <div class="body">
        <div ref="list" class="list" aria-label="服务列表">
          <div
            v-for="service in services"
            :key="service.key"
            class="card"
            :class="{ active: active.key === service.key }"
          >
            <input
              v-model="draft.keys"
              type="checkbox"
              :value="service.key"
              :aria-label="'选择' + service.name"
              @change="active = service"
            />
            <button
              class="preview"
              :aria-label="'查看' + service.name + '明细'"
              @click="active = service"
            >
              <img class="tile" :src="service.icon" alt="" />
              <span class="copy"
                ><strong
                  >{{ service.name }} <img src="/iconfont/service-question.svg" alt="" /></strong
                ><small>{{ service.description }}</small></span
              >
              <span class="price">{{ price(service.cents) }}</span>
            </button>
          </div>
        </div>
        <section class="detail" aria-label="服务明细">
          <div class="banner">
            <h3>
              <img
                :src="active.key === 'photo' ? '/iconfont/service-camera.svg' : active.icon"
                alt=""
              />{{ active.name }}
            </h3>
            <p>
              {{ active.description
              }}{{ active.key === 'photo' ? '，帮助您在发货前确认商品细节。' : '。' }}
            </p>
            <img v-if="active.key === 'photo'" class="art" :src="cameraArt" alt="" />
          </div>
          <div v-if="active.key === 'photo'" class="content">
            <h4>拍照示例</h4>
            <div class="gallery">
              <img
                v-for="(pic, index) in examples"
                :key="pic"
                :src="pic"
                :alt="photoLabels[index]"
              />
            </div>
            <div class="controls">
              <span>拍照数量</span>
              <div class="stepper">
                <button
                  :disabled="draft.quantity <= 1"
                  aria-label="减少拍照数量"
                  @click="draft.quantity--"
                >
                  <img src="/iconfont/minus.svg" alt="" /></button
                ><output>{{ draft.quantity }}</output
                ><button aria-label="增加拍照数量" @click="draft.quantity++">
                  <img src="/iconfont/add.svg" alt="" />
                </button>
              </div>
              <small>张</small><label for="photo-note">备注（可选）</label>
            </div>
            <div class="note">
              <textarea
                id="photo-note"
                v-model="draft.note"
                maxlength="200"
                placeholder="请输入您的拍照需求，如：拍一张正面、细节、标签等"
              ></textarea
              ><small>{{ draft.note.length }} / 200</small>
            </div>
          </div>
          <div v-else-if="active.key === 'inspect'" class="content">
            <fieldset>
              <legend>是否打开原包装验货拍照？</legend>
              <label v-for="answer in ['是', '否']" :key="answer"
                ><input v-model="draft.unpack" type="radio" :value="answer" />{{ answer }}</label
              >
            </fieldset>
          </div>
          <div v-else class="content">
            <h4>服务示例</h4>
            <img class="example" :src="serviceImage(active.key)" :alt="active.name + '示例'" />
          </div>
        </section>
      </div>
      <footer>
        <span>已选服务：{{ draft.keys.length }} 项</span
        ><span class="cost"
          >服务费用： <b>{{ price(serviceCost(draft)) }}</b></span
        >
        <div>
          <button @click="dialog.close()">取消</button
          ><button class="confirm" @click="confirm">确定</button>
        </div>
      </footer>
    </div>
  </dialog>
</template>
<script setup>
import { nextTick, ref } from 'vue'
import { services, serviceCost } from '@/views/cart/service-options'
import { useSettingsStore } from '@/stores/settings'
import cameraArt from '@/assets/service/camera-art.svg'
const emit = defineEmits(['confirm'])
const settings = useSettingsStore()
const price = (cents) => settings.price(cents / 100)
const dialog = ref(null)
const list = ref(null)
const active = ref(services[0])
const draft = ref({ keys: [], quantity: 1, note: '', unpack: '是' })
const serviceImage = (key) => new URL(`../assets/service/${key}.webp`, import.meta.url).href
const examples = ['front', 'badge', 'collar', 'inside', 'sleeve'].map((key) =>
  serviceImage('jacket-' + key),
)
const photoLabels = ['商品正面', '胸前标志', '衣领', '衣身内侧', '袖口']
async function open(selection) {
  draft.value = {
    quantity: 1,
    note: '',
    unpack: '是',
    ...selection,
    keys: [...(selection?.keys || [])],
  }
  active.value = services[0]
  dialog.value.showModal()
  await nextTick()
  list.value.scrollTop = 0
}
function confirm() {
  emit('confirm', draft.value)
  dialog.value.close()
}
function backdrop(event) {
  if (event.target === dialog.value) dialog.value.close()
}
defineExpose({ open })
</script>
<style scoped>
dialog {
  position: fixed;
  inset: 0;
  margin: auto;
  padding: 0;
  border: 0;
  border-radius: 20px;
  color: #172333;
  font-size: 15px;
  font-weight: 400;
  width: min(1280px, calc(100vw - 40px));
  max-width: none;
  max-height: calc(100dvh - 32px);
  box-shadow: 0 14px 40px #12213038;
  background: white;
}
dialog::backdrop {
  background: rgb(17 28 38 / 48%);
}
.panel {
  display: flex;
  flex-direction: column;
  max-height: calc(100dvh - 32px);
}
header {
  position: relative;
  padding: 25px 36px 0;
}
h2,
h3,
h4,
p {
  margin: 0;
}
h2 {
  font-size: 22px;
  font-weight: 500;
  line-height: 34px;
}
header p {
  line-height: 22px;
  color: #748196;
  font-size: 14px;
  margin-top: 3px;
}
.close {
  position: absolute;
  right: 25px;
  top: 18px;
  padding: 10px;
}
.close img {
  width: 24px;
}
.body {
  display: grid;
  grid-template-columns: minmax(0, 510fr) minmax(0, 670fr);
  gap: 28px;
  padding: 22px 36px;
  overflow: auto;
  min-height: 0;
}
.list {
  align-self: start;
  max-height: 478px;
  overflow: auto;
  scrollbar-width: thin;
  margin-top: 12px;
  display: grid;
  gap: 10px;
}
.card {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 0 16px;
  border: 1px solid #dce5eb;
  border-radius: 12px;
  min-height: 86px;
}
.card.active {
  border-color: #00b4ad;
  background: #e5faf8;
}
.preview {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  text-align: left;
  gap: 16px;
  align-self: stretch;
}
.tile {
  width: 60px;
  height: 60px;
}
.copy {
  flex: 1;
  min-width: 0;
}
.copy strong {
  display: block;
  font-size: 16px;
  font-weight: 400;
}
.copy strong img {
  display: inline;
  width: 14px;
  vertical-align: middle;
  margin: 3px;
}
.copy small {
  display: block;
  color: #748196;
  font-size: 14px;
}
.price {
  font-size: 16px;
}
.active .price,
.cost b {
  color: #00a99f;
}
.card input {
  width: 24px;
  height: 24px;
  accent-color: #00b4ad;
  flex-shrink: 0;
}
.detail {
  border: 1px solid #e3edf0;
  border-radius: 14px;
  overflow: hidden;
  min-height: 550px;
}
.banner {
  position: relative;
  background: linear-gradient(105deg, #f4fbfb, #dcfaf7);
  padding: 18px 116px 16px 22px;
  min-height: 112px;
}
.banner h3 {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 18px;
  font-weight: 500;
}
.banner h3 img {
  width: 32px;
}
.banner p {
  color: #52697c;
  font-size: 15px;
  margin-top: 8px;
}
.art {
  position: absolute;
  width: 104px;
  right: 20px;
  top: 12px;
}
.content {
  padding: 14px 18px 16px;
}
.content h4 {
  font-size: 16px;
  font-weight: 400;
  margin-bottom: 10px;
}
.gallery {
  display: grid;
  grid-template-columns: 350fr 128fr 128fr;
  gap: 12px;
  height: 220px;
  grid-template-rows: 1fr 1fr;
}
.gallery img {
  width: 100%;
  height: 100%;
  min-height: 0;
  border-radius: 12px;
  background: #f1f3f4;
  object-fit: cover;
}
.gallery img:first-child {
  grid-row: span 2;
}
.example {
  display: block;
  width: min(316px, 100%);
  margin: 24px auto;
  border-radius: 10px;
}
.controls,
.stepper,
.stepper button,
footer,
footer div {
  display: flex;
  align-items: center;
}
.controls {
  gap: 12px;
  margin: 17px 0 14px;
}
.controls label {
  border-left: 1px solid #dce5eb;
  padding-left: 20px;
  margin-left: 10px;
}
.stepper {
  border: 1px solid #cbd7e1;
  border-radius: 8px;
  overflow: hidden;
}
.stepper button {
  justify-content: center;
  width: 36px;
  height: 32px;
}
.stepper img {
  width: 16px;
}
.stepper output {
  min-width: 56px;
  text-align: center;
  border-inline: 1px solid #dce5eb;
}
.stepper button:disabled {
  opacity: 0.35;
}
.note {
  position: relative;
}
.note textarea {
  padding: 10px 14px 25px;
  border: 1px solid #ccd8e2;
  border-radius: 8px;
  width: 100%;
  height: 78px;
  resize: none;
  display: block;
}
.note small {
  position: absolute;
  bottom: 6px;
  right: 14px;
  color: #748196;
  font-size: 12px;
}
footer {
  border-top: 1px solid #e2e8ed;
  gap: 26px;
  padding: 20px 36px;
  min-height: 90px;
  font-size: 15px;
}
.cost {
  border-left: 1px solid #dce5eb;
  padding-left: 20px;
}
.cost b {
  font-size: 20px;
  font-weight: 500;
}
footer div {
  margin-left: auto;
  gap: 14px;
}
footer button {
  width: 114px;
  height: 48px;
  border: 1px solid #cad6df;
  border-radius: 9px;
}
footer .confirm {
  color: white;
  background: #00aaa5;
  border-color: #00aaa5;
}
button {
  cursor: pointer;
  color: inherit;
}
fieldset {
  border: 0;
  padding: 0;
}
fieldset label {
  display: inline-flex;
  gap: 6px;
  margin: 14px 24px 0 0;
}
fieldset input {
  accent-color: #00aaa5;
}
@media (min-width: 851px) {
  dialog {
    zoom: 0.9;
  }
  header {
    min-height: 96px;
  }
}
@media (max-width: 850px) {
  .body {
    grid-template-columns: 1fr;
    padding: 14px 18px;
    gap: 14px;
  }
  .list {
    max-height: 190px;
  }
  .detail {
    min-height: 0;
  }
  .card {
    min-height: 60px;
  }
  .tile {
    width: 42px;
    height: 42px;
  }
  .gallery {
    height: auto;
    aspect-ratio: 630/220;
  }
  .banner {
    min-height: 92px;
  }
  .controls,
  footer {
    flex-wrap: wrap;
  }
  .panel header,
  footer {
    padding: 15px 18px;
  }
  .close {
    right: 8px;
    top: 7px;
  }
  footer {
    gap: 8px;
  }
  footer div {
    margin-left: auto;
  }
  footer button {
    width: 80px;
    height: 38px;
  }
}
@media (max-width: 500px) {
  dialog {
    width: calc(100vw - 16px);
  }
  .list {
    max-height: 146px;
  }
  .price,
  .copy strong {
    font-size: 15px;
  }
  .banner {
    padding-right: 68px;
  }
  .art {
    width: 56px;
    right: 6px;
  }
  .controls {
    gap: 5px;
  }
  .controls label {
    padding-left: 6px;
    margin: 0;
  }
  .stepper output {
    min-width: 32px;
  }
  footer div {
    width: 100%;
    justify-content: flex-end;
  }
  .cost b {
    font-size: 18px;
  }
}
</style>
