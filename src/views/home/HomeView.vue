<template>
  <main id="main-content" class="home-page" tabindex="-1" :style="homeBackgrounds">
    <section class="hero" aria-labelledby="hero-title">
      <img
        class="hero-background"
        :src="wemimiImage('hero.jpg')"
        width="2226"
        height="706"
        alt=""
        fetchpriority="high"
      />
      <div class="wemimi-container hero-content">
        <h1 id="hero-title">
          {{ t('wemimi.hero.title') }} <span>{{ t('wemimi.hero.accent') }}</span>
        </h1>
        <p>{{ t('wemimi.hero.description') }}</p>
        <ProductSearch id="search" @search="(query, type) => emit('search', query, type)" />
      </div>
    </section>

    <div class="wemimi-container shortcuts">
      <a class="shortcut guide" href="#process">
        <img :src="wemimiImage('guide.png')" width="100" height="108" alt="" />
        <div>
          <strong>{{ t('wemimi.shortcuts.guide') }}</strong>
          <p>{{ t('wemimi.shortcuts.guideDescription') }}</p>
        </div>
        <span class="shortcut-arrow" aria-hidden="true">➜</span>
      </a>
      <button class="shortcut discord" type="button" @click="emit('notice', 'Discord')">
        <img :src="wemimiImage('discord-card.png')" width="100" height="108" alt="" />
        <div>
          <strong>{{ t('wemimi.shortcuts.discord') }}</strong>
          <p>{{ t('wemimi.shortcuts.discordDescription') }}</p>
        </div>
        <span class="shortcut-arrow" aria-hidden="true">➜</span>
      </button>
      <button
        class="shortcut welcome"
        type="button"
        @click="emit('notice', t('wemimi.shortcuts.welcome'))"
      >
        <img :src="wemimiImage('welcome.png')" width="100" height="108" alt="" />
        <div>
          <strong><small>¥</small>1000</strong>
          <p>{{ t('wemimi.shortcuts.welcome') }}</p>
        </div>
        <span class="shortcut-arrow" aria-hidden="true">➜</span>
      </button>
      <button class="shortcut estimator" type="button" @click="$router.push({ name: 'shipping-estimate' })">
        <img :src="wemimiImage('estimator.png')" width="100" height="108" alt="" />
        <div>
          <strong>{{ t('wemimi.shortcuts.estimate') }}</strong>
          <p>{{ t('wemimi.shortcuts.estimateDescription') }}</p>
        </div>
        <span class="shortcut-arrow" aria-hidden="true">➜</span>
      </button>
    </div>

    <section id="process" class="wemimi-container process" aria-labelledby="process-title">
      <h2 id="process-title">{{ t('wemimi.process.title') }}</h2>
      <p class="section-description">{{ t('wemimi.process.description') }}</p>
      <ol class="process-steps">
        <li v-for="(step, index) in steps" :key="step" :class="`step-${step}`">
          <span class="step-icon">
            <img :src="wemimiImage(`step-${step}.svg`)" width="42" height="42" alt="" />
          </span>
          <div>
            <span class="step-number" aria-hidden="true">0{{ index + 1 }}</span>
            <h3>{{ t(`wemimi.process.${step}.title`) }}</h3>
            <p>{{ t(`wemimi.process.${step}.description`) }}</p>
          </div>
        </li>
      </ol>
    </section>

    <section id="shipping" class="wemimi-container routes" aria-labelledby="routes-title">
      <h2 id="routes-title">{{ t('wemimi.routes.title') }}</h2>
      <p class="section-description">{{ t('wemimi.routes.description') }}</p>
      <div v-if="loading || loadError || !routes.length" class="route-status" role="status">
        <p>{{ loading ? t('home.loading') : loadError || t('wemimi.routes.empty') }}</p>
        <button v-if="loadError" class="wemimi-button" type="button" @click="loadRoutes">
          {{ t('common.retry') }}
        </button>
      </div>
      <div v-else class="route-carousel">
        <ul class="route-list" :aria-label="t('wemimi.routes.title')" aria-live="polite">
          <li v-for="route in orderedRoutes" :key="route.id">
            <article class="route-card">
              <img
                class="route-photo"
                :src="wemimiImage(`city-${route.id}.jpg`)"
                width="863"
                height="349"
                loading="lazy"
                alt=""
              />
              <div class="route-heading">
                <img :src="wemimiImage(`flag-${route.id}.svg`)" width="42" height="32" alt="" />
                <div>
                  <h3>{{ route.country }}</h3>
                  <p>{{ route.name }}</p>
                </div>
              </div>
              <dl>
                <div>
                  <dt>{{ t('wemimi.routes.firstWeight') }}</dt>
                  <dd class="route-price">{{ routePrice(route.firstWeightUsd) }}</dd>
                </div>
                <div>
                  <dt>{{ t('wemimi.routes.additionalWeight') }}</dt>
                  <dd class="route-price">{{ routePrice(route.additionalWeightUsd) }}</dd>
                </div>
                <div>
                  <dt>{{ t('wemimi.routes.transit') }}</dt>
                  <dd>{{ t('wemimi.routes.days', { days: route.days }) }}</dd>
                </div>
                <div>
                  <dt>{{ t('wemimi.routes.billing') }}</dt>
                  <dd>{{ t(`wemimi.routes.${route.billing}`) }}</dd>
                </div>
              </dl>
            </article>
          </li>
        </ul>
        <template v-if="routes.length > 1">
          <button
            class="route-control previous"
            type="button"
            :aria-label="t('wemimi.routes.previous')"
            @click="rotate(-1)"
          >
            <span aria-hidden="true"></span>
          </button>
          <button
            class="route-control next"
            type="button"
            :aria-label="t('wemimi.routes.next')"
            @click="rotate(1)"
          >
            <span aria-hidden="true"></span>
          </button>
        </template>
      </div>
    </section>

    <section id="transfer" class="transfer" aria-labelledby="transfer-title">
      <img
        class="transfer-background"
        :src="wemimiImage('transfer-banner.jpg')"
        width="2880"
        height="435"
        loading="lazy"
        alt=""
      />
      <div class="wemimi-container transfer-content">
        <div class="transfer-lead">
          <div>
            <h2 id="transfer-title">{{ t('wemimi.transfer.title') }}</h2>
            <p>{{ t('wemimi.transfer.description') }}</p>
          </div>
          <RouterLink class="wemimi-button transfer-button" :to="{ name: 'forwarding' }">
            {{ t('wemimi.transfer.create') }} <span aria-hidden="true">➜</span>
          </RouterLink>
        </div>
        <ul class="transfer-benefits">
          <li v-for="benefit in benefits" :key="benefit">
            <span class="benefit-icon">
              <img :src="wemimiImage(`benefit-${benefit}.svg`)" width="27" height="27" alt="" />
            </span>
            <div>
              <h3>{{ t(`wemimi.transfer.${benefit}.title`) }}</h3>
              <p>{{ t(`wemimi.transfer.${benefit}.description`) }}</p>
            </div>
          </li>
        </ul>
      </div>
    </section>
  </main>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import ProductSearch from '@/components/home/ProductSearch.vue'
import { getHome } from '@/api/home'
import { t } from '@/i18n'
import { useSettingsStore } from '@/stores/settings'
import { wemimiImage } from '@/utils/assets'

const emit = defineEmits(['notice', 'search'])
const homeBackgrounds = {
  '--home-swoosh-teal': `url("${wemimiImage('swoosh-teal.svg')}")`,
  '--home-swoosh-yellow': `url("${wemimiImage('swoosh-yellow.svg')}")`,
}
const settings = useSettingsStore()
const steps = ['order', 'warehouse', 'shipping', 'delivery']
const benefits = ['safety', 'speed', 'care']
const routes = ref([])
const firstRoute = ref(0)
const loading = ref(true)
const loadError = ref('')
const controller = new AbortController()
const orderedRoutes = computed(() => [
  ...routes.value.slice(firstRoute.value),
  ...routes.value.slice(0, firstRoute.value),
])
const usdRate = computed(() =>
  Number(settings.currencies.find((item) => item.code === 'USD')?.rate),
)

async function loadRoutes() {
  loading.value = true
  loadError.value = ''
  try {
    const data = await getHome({ signal: controller.signal })
    routes.value = data.recommendedRoutes ?? []
  } catch (error) {
    if (!controller.signal.aborted) loadError.value = error.message
  } finally {
    loading.value = false
  }
}

function rotate(direction) {
  firstRoute.value = (firstRoute.value + direction + routes.value.length) % routes.value.length
}

function routePrice(amount) {
  return usdRate.value > 0 ? settings.price(amount / usdRate.value) : `$${amount.toFixed(2)}`
}

onMounted(loadRoutes)
onBeforeUnmount(() => controller.abort())
</script>

<style scoped src="./home.css"></style>
