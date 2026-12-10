<template>
  <footer id="about" class="site-footer">
    <div class="wemimi-container footer-content">
      <div class="footer-brand">
        <RouterLink :to="{ name: 'home' }">
          <img :src="wemimiImage('logo.svg')" width="137" height="33" :alt="t('nav.homeLabel')" />
        </RouterLink>
        <p>{{ t('wemimi.footer.tagline') }}<br />{{ t('wemimi.footer.description') }}</p>
        <div class="social-links">
          <button
            v-for="social in socials"
            :key="social"
            type="button"
            :aria-label="social"
            @click="emit('notice', social)"
          >
            <img :src="wemimiImage(social.toLowerCase() + '.svg')" width="22" height="22" alt="" />
          </button>
        </div>
      </div>
      <section v-for="group in groups" :key="group.id">
        <h2>{{ t('wemimi.footer.' + group.id) }}</h2>
        <ul>
          <li v-for="item in group.items" :key="item.label">
            <RouterLink v-if="item.hash" :to="{ name: 'home', hash: item.hash }">
              {{ t('wemimi.footer.' + item.label) }}
            </RouterLink>
            <button v-else type="button" @click="emit('notice', t('wemimi.footer.' + item.label))">
              {{ t('wemimi.footer.' + item.label) }}
            </button>
          </li>
        </ul>
      </section>
      <section>
        <h2>{{ t('wemimi.footer.socials') }}</h2>
        <ul>
          <li v-for="social in socials" :key="social">
            <button type="button" @click="emit('notice', social)">{{ social }}</button>
          </li>
        </ul>
      </section>
    </div>
    <div class="footer-legal">
      <div class="wemimi-container">
        <p>{{ t('wemimi.footer.legal') }}</p>
        <p>{{ t('wemimi.footer.copyright') }}</p>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { t } from '@/i18n'
import { wemimiImage } from '@/utils/assets'

const emit = defineEmits(['notice'])
const socials = ['Reddit', 'Discord', 'YouTube']
const groups = [
  {
    id: 'guides',
    items: [
      { label: 'registration' },
      { label: 'fees' },
      { label: 'moreGuides', hash: '#process' },
    ],
  },
  {
    id: 'service',
    items: [
      { label: 'payment' },
      { label: 'storage' },
      { label: 'inspection' },
      { label: 'tracking' },
    ],
  },
  {
    id: 'membership',
    items: [{ label: 'welcome' }, { label: 'freeServices' }, { label: 'moreBenefits' }],
  },
  {
    id: 'about',
    items: [
      { label: 'contact' },
      { label: 'onlineSupport' },
      { label: 'terms' },
      { label: 'privacy' },
      { label: 'disclaimer' },
    ],
  },
]
</script>

<style scoped>
.site-footer {
  /* background: #fbfbfc; */
  background: white;
  color: #26313e;
}
.footer-content {
  display: grid;
  width: min(100% - 48px, 1250px);
  min-height: 190px;
  grid-template-columns: 2fr 1.4fr 1.2fr 1.35fr 1.1fr 0.75fr;
  align-items: start;
  gap: 16px;
  padding-block: 19px 20px;
}
.footer-brand p {
  margin-block: 9px 12px;
  line-height: 1.7;
}
.social-links {
  display: flex;
  gap: 24px;
}
h2 {
  margin-block: 4px 12px;
  color: #101419;
  font-size: 16px;
  font-weight: 500;
}
li {
  margin-block-end: 6px;
  line-height: 1.3;
}
button {
  text-align: start;
}
a:hover,
button:hover {
  color: #008a80;
}
.footer-legal {
  padding-block: 6px;
  background: #f0f3f9;
  text-align: center;
  font-size: 12px;
  line-height: 1.7;
}

@media (max-width: 1000px) {
  .footer-content {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 24px;
  }
}

@media (max-width: 560px) {
  .footer-content {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .footer-brand {
    grid-column: 1 / -1;
  }
}
</style>
