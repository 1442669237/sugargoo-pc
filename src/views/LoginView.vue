<template>
  <main id="main-content" class="login-hero" :class="{ registering }" :style="loginBackgrounds">
    <div class="inner">
      <section v-if="registering" class="campaign">
        <div class="promotion">
          <h1>{{ t('auth.welcome') }}</h1>
          <span class="verb">{{ t('auth.rewardVerb') }}</span>
          <span class="coin" aria-hidden="true">¥</span>
          <strong>1000</strong><span class="currency">CNY</span>
          <span class="reward">{{ t('auth.reward') }}</span>
        </div>
      </section>
      <section v-else class="intro">
        <div class="copy">
          <h1>
            {{ t('auth.discover') }} <span>wemimi<img :src="ossImage('star.svg')" alt="" /></span>
          </h1>
          <p>{{ t('auth.subtitle') }}</p>
          <button class="offer" type="button" @click="selectMode('register')">
            <img :src="ossImage('gift.svg')" alt="" />{{ t('auth.offer') }}
          </button>
        </div>
        <img class="art" :src="ossImage('shopping.webp')" alt="" />
      </section>
      <form class="card" :class="{ resetting }" @submit.prevent="submit" @input="checkResetForm">
        <div v-if="resetting" class="reset-heading">
          <h2>{{ t('auth.reset') }}</h2>
          <button
            type="button"
            :aria-label="t('auth.backLogin')"
            :title="t('auth.backLogin')"
            @click="selectMode('login')"
          >
            ←
          </button>
        </div>
        <div v-else class="tabs">
          <button
            v-for="tab in ['login', 'register']"
            :key="tab"
            type="button"
            :aria-pressed="mode === tab"
            @click="selectMode(tab)"
          >
            {{ t('nav.' + tab) }}
          </button>
        </div>
        <label v-if="registering" class="field">
          <img :src="ossImage('user.svg')" alt="" /><input
            required
            autocomplete="username"
            :placeholder="t('auth.username')"
            :aria-label="t('auth.username')"
          />
        </label>
        <label class="field"
          ><img :src="ossImage('mail.svg')" alt="" /><input
            ref="emailInput"
            type="email"
            autocomplete="email"
            required
            :placeholder="t(registering ? 'auth.registerEmail' : 'auth.email')"
            :aria-label="t(registering ? 'auth.registerEmail' : 'auth.email')"
        /></label>
        <div class="field">
          <img :src="ossImage('lock.svg')" alt="" />
          <input
            :key="mode"
            :type="visible ? 'text' : 'password'"
            :autocomplete="registering || resetting ? 'new-password' : 'current-password'"
            required
            :pattern="
              registering || resetting
                ? '(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])[A-Za-z0-9]{6,20}'
                : undefined
            "
            :aria-describedby="registering ? 'register-password-help' : undefined"
            :placeholder="t(resetting ? 'auth.newPassword' : 'auth.password')"
            :aria-label="t(resetting ? 'auth.newPassword' : 'auth.password')"
          />
          <button
            type="button"
            :aria-label="t(visible ? 'auth.hide' : 'auth.show')"
            @click="visible = !visible"
          >
            <img
              v-if="visible"
              class="local-icon password-eye"
              src="/iconfont/eye.svg"
              width="20"
              height="20"
              alt=""
            />
            <img
              v-else
              class="local-icon password-eye"
              src="/iconfont/eye-off.svg"
              width="20"
              height="20"
              alt=""
            />
          </button>
        </div>
        <p v-if="registering" id="register-password-help" class="password-help">
          {{ t('auth.passwordRule') }}
        </p>
        <div v-if="resetting" class="field code-field">
          <input
            required
            autocomplete="one-time-code"
            :placeholder="t('auth.code')"
            :aria-label="t('auth.code')"
          />
          <button type="button" @click="sendCode">{{ t('auth.sendCode') }}</button>
        </div>
        <div v-else class="options">
          <div class="checkbox-option">
            <input id="account-option" :key="mode" type="checkbox" :required="registering" />
            <div>
              <label for="account-option">{{
                t(registering ? 'auth.consent' : 'auth.remember')
              }}</label>
              <template v-if="registering">
                <button type="button" @click="emit('notice', t('wemimi.footer.terms'))">
                  {{ t('wemimi.footer.terms') }}
                </button>
                {{ t('auth.and') }}
                <button type="button" @click="emit('notice', t('wemimi.footer.privacy'))">
                  {{ t('wemimi.footer.privacy') }}
                </button>
              </template>
            </div>
          </div>
          <button v-if="!registering" type="button" @click="selectMode('reset-password')">
            {{ t('auth.forgot') }}
          </button>
        </div>
        <button class="submit" type="submit" :disabled="resetting && !resetReady">
          {{ t(resetting ? 'auth.submitReset' : registering ? 'auth.registerNow' : 'nav.login') }}
        </button>
        <div v-if="!resetting" class="divider">{{ t('auth.or') }}</div>
        <div v-if="!resetting" class="providers">
          <button
            v-for="provider in providers"
            :key="provider.name"
            type="button"
            @click="notice(provider.label)"
          >
            <img :src="provider.icon" alt="" />{{ provider.label }}
          </button>
        </div>
      </form>
    </div>
    <dialog ref="challenge" class="challenge" :aria-label="t('auth.slide')">
      <label
        >{{ t('auth.slide')
        }}<input v-model="progress" type="range" min="0" max="100" @change="finishSlide"
      /></label>
      <form method="dialog">
        <button>{{ t('common.closeDialog') }}</button>
      </form>
    </dialog>
  </main>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { t } from '@/i18n'
import { ossImage } from '@/utils/assets'

const emit = defineEmits(['notice'])
const authProviders = [
  { name: 'Google', icon: ossImage('google.svg') },
  { name: 'Apple', icon: ossImage('apple.svg') },
]
const loginBackgrounds = {
  '--waves-background': `url("${ossImage('waves.svg')}")`,
  '--register-background': `url("${ossImage('register.webp')}")`,
}
const route = useRoute()
const router = useRouter()
const mode = computed(() => route.name)
const registering = computed(() => mode.value === 'register')
const resetting = computed(() => mode.value === 'reset-password')
const resetReady = ref(false)
function checkResetForm(event) {
  if (resetting.value) resetReady.value = event.currentTarget.matches(':valid')
}
const emailInput = ref(null)
function sendCode() {
  if (emailInput.value.reportValidity()) notice(t('auth.sendCode'))
}
const providers = computed(() => {
  const labelKey = registering.value ? 'auth.registerProvider' : 'auth.provider'
  return authProviders.map(({ name, icon }) => ({
    name,
    icon,
    label: t(labelKey, { provider: name }),
  }))
})
const visible = ref(false)
const challenge = ref(null)
const progress = ref(0)
function selectMode(next) {
  router.push({ name: next, query: route.query })
}
watch(mode, () => {
  resetReady.value = false
  visible.value = false
  challenge.value?.close()
})
function notice(title) {
  emit('notice', title, t('auth.unavailable'))
}
function submit() {
  if (resetting.value) return notice(t('auth.reset'))
  if (mode.value === 'register') return notice(t('nav.register'))
  progress.value = 0
  challenge.value.showModal()
}
function finishSlide() {
  if (Number(progress.value) !== 100) return
  challenge.value.close()
  notice(t('nav.login'))
}
</script>

<style scoped>
.login-hero {
  --hero-width: clamp(1440px, 100vw, 1920px);
  --hero-height: calc(var(--hero-width) * 0.36875);
  position: relative;
  isolation: isolate;
  min-width: 1440px;
  background: #f4f9fc var(--waves-background) center / var(--hero-width) var(--hero-height)
    no-repeat;
  color: #102139;
}
.inner {
  width: var(--hero-width);
  height: var(--hero-height);
  padding-inline: max(32px, calc((var(--hero-width) - 1440px) / 2));
  margin: auto;
  display: grid;
  grid-template-columns: minmax(0, 765px) 520px;
  justify-content: space-between;
  gap: 4%;
  align-items: center;
}
.intro {
  align-self: stretch;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 0;
  padding: calc(var(--hero-width) * 0.0276) 0 calc(var(--hero-width) * 0.03125);
}
.copy {
  padding-inline-start: 5.23%;
}
h1 {
  font-size: calc(var(--hero-width) * 0.0323);
  line-height: 1.42;
  font-weight: 700;
  margin: 0;
}
h1 span {
  position: relative;
  font-size: 1.065em;
  line-height: 1;
  background: linear-gradient(90deg, #0561cc, #00c7a1);
  background-clip: text;
  color: transparent;
}
h1 img {
  position: absolute;
  width: 0.68em;
  left: 102%;
  top: 0;
}
.copy p {
  font-size: calc(var(--hero-width) * 0.01875);
  line-height: 1.5;
  text-wrap: balance;
  font-weight: 500;
  margin: 0;
}
.offer,
.providers button,
.field {
  display: flex;
  align-items: center;
  gap: 12px;
}
.offer {
  margin-top: 11px;
  min-height: 52px;
  width: min(555px, 100%);
  border: 1px solid #00c9b4;
  border-radius: 30px;
  background: white;
  color: #009d8c;
  padding: 8px 20px;
  font-size: 20px;
  text-align: start;
}
.offer img {
  width: 28px;
}
.art {
  width: min(100%, calc(var(--hero-width) * 0.39844));
  min-height: 0;
  object-fit: contain;
  object-position: left bottom;
  height: auto;
}
.card {
  align-self: start;
  margin-top: max(12px, calc((var(--hero-height) - 508px) / 2));
  container-type: inline-size;
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 35px #1f78911f;
  padding: 14px 36px 28px;
  font-size: 15px;
  color: #26354a;
}
.tabs,
.providers {
  display: flex;
}
.tabs {
  position: relative;
  border-bottom: 1px solid #e9edf1;
  margin-bottom: 17px;
}
.tabs button {
  flex: 1 1 0;
  min-height: 55px;
  font-size: 24px;
  color: #7e8796;
}
.tabs button[aria-pressed='true'] {
  color: #152130;
  font-weight: 500;
}
.tabs::after {
  content: '';
  position: absolute;
  bottom: 0;
  height: 4px;
  inset-inline-start: 9%;
  width: 32%;
  pointer-events: none;
  transition: inset-inline-start 220ms ease;
  border-radius: 2px;
  background: #00c4b4;
}
.registering .tabs::after {
  inset-inline-start: 59%;
}
@media (prefers-reduced-motion: reduce) {
  .tabs::after {
    transition: none;
  }
}
.field,
.providers button {
  min-height: 44px;
  border: 1px solid #d7dfe8;
  border-radius: 10px;
  padding: 0 14px;
}
.field {
  gap: 12px;
}
.field + .field {
  margin-top: 12px;
}
.field:focus-within {
  outline: 2px solid #008f84;
}
.field input {
  min-width: 0;
  flex: 1;
  border: 0;
  outline: 0;
  font: inherit;
}
.password-eye {
  display: block;
  color: #647287;
}
.password-eye,
.field img,
.providers img {
  width: 20px;
  height: 20px;
}
.options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 16px;
}
.checkbox-option {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  color: #465469;
}
.checkbox-option button {
  margin-inline: 0.2em;
}
.password-help {
  margin: 6px 0 0;
  color: #465469;
  font-size: 13px;
  line-height: 1.45;
}
.options input {
  flex: none;
  width: 18px;
  height: 18px;
  accent-color: #009c99;
}
.options button {
  color: #008e80;
}
.submit {
  width: 100%;
  min-height: 48px;
  margin-top: 18px;
  color: white;
  background: linear-gradient(90deg, #00cfad, #009c99);
  border-radius: 9px;
  font-size: 20px;
}
.divider {
  display: flex;
  align-items: center;
  gap: 24px;
  margin: 12px 0;
  color: #647287;
  font-size: 15px;
  line-height: 24px;
}
.divider::before,
.divider::after {
  content: '';
  height: 1px;
  background: #dce3eb;
  flex: 1;
}
.providers {
  gap: 20px;
}
.providers button {
  flex: 1;
  justify-content: flex-start;
  line-height: 1.3;
  padding: 8px clamp(12px, 1.6vw, 30px);
}
.providers button:lang(en),
.providers button:lang(es) {
  padding-inline: 8px;
  justify-content: center;
}
@container (max-width: 420px) {
  .providers {
    flex-direction: column;
  }
  .providers button {
    justify-content: center;
  }
}
.challenge {
  margin: auto;
  border: 0;
  border-radius: 16px;
  padding: 28px;
}
.challenge input {
  display: block;
  width: 100%;
  margin: 20px 0;
  accent-color: #00a99a;
}
.challenge::backdrop {
  background: #10213955;
}
.login-hero::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background: #4a0088 var(--register-background) center / var(--hero-width) var(--hero-height)
    no-repeat;
  opacity: 0;
  transition: opacity 300ms ease-in-out;
}
.registering::before {
  opacity: 1;
}
@media (prefers-reduced-motion: reduce) {
  .login-hero::before {
    transition: none;
  }
}
.registering .inner {
  padding-inline-start: 0;
  grid-template-columns: minmax(0, 1fr) 520px;
  gap: 0;
}
.campaign {
  max-width: 1133px;
  container-type: inline-size;
  color: white;
}
.promotion {
  position: relative;
  margin-left: 21.186%;
  width: 75.92%;
  aspect-ratio: 860 / 350;
  transform: translateY(-1.68cqw);
  font-weight: 700;
  text-shadow: 0 4px 8px #21004da6;
}
.promotion > * {
  position: absolute;
}
.promotion h1 {
  left: 19.42%;
  width: 60.47%;
  text-align: center;
  font-size: 6cqw;
  line-height: 1.45;
}
.verb {
  left: 1.86%;
  top: 36.29%;
  width: 13.95%;
  text-align: center;
  font-size: 7.5cqw;
}
.promotion strong {
  left: 15.12%;
  top: 22.29%;
  width: 49.65%;
  text-align: center;
  font-size: 12.53cqw;
  color: #eaffff;
  line-height: 1.45;
}
.currency {
  left: 65.7%;
  top: 30%;
  font-size: 3.18cqw;
}
.reward {
  left: 65%;
  top: 48.29%;
  color: #ffd22b;
  font-size: 6.35cqw;
  white-space: nowrap;
}
.coin {
  left: 13.37%;
  top: 31.43%;
  width: 4.65%;
  aspect-ratio: 1;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: white;
  color: #630c97;
  font-size: 2.2cqw;
  text-shadow: none;
}
.promotion h1:not(:lang(zh)) {
  font-size: 4.75cqw;
}
.verb:not(:lang(zh)),
.reward:not(:lang(zh)) {
  font-size: 3.2cqw;
}
.reset-heading {
  position: relative;
  text-align: center;
  margin: 12px 0 24px;
}
.reset-heading h2 {
  font-size: 22px;
  font-weight: 700;
}
.reset-heading button {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 44px;
  height: 44px;
  font-size: 24px;
}
.resetting .field {
  border-radius: 4px;
}
.resetting .field + .field {
  margin-top: 20px;
}
.resetting .field > img {
  display: none;
}
.code-field {
  padding-right: 0;
}
.code-field button {
  align-self: stretch;
  background: #151515;
  color: white;
  padding-inline: 14px;
  border-radius: 3px;
}
.resetting:invalid .submit {
  background: #ccc;
  cursor: not-allowed;
}
</style>
