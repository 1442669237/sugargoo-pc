<script setup>
import { t } from '@/i18n'

defineProps({ announcement: { type: Object, default: null } })

const steps = ['order', 'warehouse', 'shipping', 'delivery']
</script>

<template>
  <main id="main-content" class="landing">
    <article>
      <h1>{{ t(announcement?.title ?? 'nav.guide') }}</h1>
      <template v-if="announcement">
        <p v-for="paragraph in announcement.body" :key="paragraph" class="announcement-paragraph">
          {{ t(paragraph) }}
        </p>
        <RouterLink class="back-home" :to="{ name: 'home' }">{{
          t('notFound.backHome')
        }}</RouterLink>
      </template>
      <template v-else>
        <p>{{ t('wemimi.footer.description') }}</p>
        <h2>{{ t('wemimi.process.title') }}</h2>
        <ol>
          <li v-for="step in steps" :key="step">
            <strong>{{ t(`wemimi.process.${step}.title`) }}</strong>
            <p>{{ t(`wemimi.process.${step}.description`) }}</p>
          </li>
        </ol>
      </template>
    </article>
  </main>
</template>

<style scoped>
.landing {
  width: min(720px, 100% - 40px);
  margin-inline: auto;
  padding-block: clamp(32px, 7vw, 80px);
  line-height: 1.7;
}
h1 {
  font-size: 2rem;
  font-weight: 700;
}
.announcement-paragraph {
  margin-block-start: 1rem;
}
.back-home {
  display: inline-block;
  margin-block-start: 2rem;
  color: var(--color-primary);
}
h2 {
  margin-block: 2rem 1rem;
  font-size: 1.4rem;
  font-weight: 600;
}
ol {
  padding-inline-start: 1.5rem;
  list-style: decimal;
}
li + li {
  margin-block-start: 1rem;
}
</style>
