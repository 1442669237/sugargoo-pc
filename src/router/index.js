import { createRouter, createWebHistory } from 'vue-router'
import { announcements } from './announcements'
import DefaultLayout from '@/layouts/DefaultLayout.vue'
import { t } from '@/i18n'

const richTextView = () => import('@/views/RichTextLandingView.vue')
const accountView = () => import('@/views/LoginView.vue')

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // 富文本落地页使用独立的顶层路由，其他页面放在 DefaultLayout 的 children 中，共用页头和页脚。
    {
      path: '/rich-text',
      name: 'rich-text',
      component: richTextView,
      meta: { title: 'nav.guide' },
    },
    ...announcements.map((announcement) => ({
      path: `/announcements/${announcement.slug}`,
      name: announcement.slug,
      component: richTextView,
      props: { announcement },
      meta: { title: announcement.title },
    })),
    {
      path: '/',
      component: DefaultLayout,
      children: [
        {
          path: '',
          name: 'home',
          component: () => import('@/views/home/HomeView.vue'),
          meta: { title: 'nav.home' },
        },
        {
          path: 'shipping-estimate',
          name: 'shipping-estimate',
          component: () => import('@/views/shipping/ShippingEstimateView.vue'),
          meta: { title: 'estimate.title' },
        },
        {
          path: 'cart',
          name: 'cart',
          component: () => import('@/views/cart/CartView.vue'),
          meta: { title: 'nav.cart' },
        },
        {
          path: 'checkout/services',
          name: 'checkout-services',
          component: () => import('@/views/cart/CheckoutServicesView.vue'),
          meta: { title: 'cart.service' },
        },
        {
          path: 'product',
          name: 'product',
          component: () => import('@/views/product/ProductDetailView.vue'),
          meta: { title: 'detail.details' },
        },
        {
          path: 'shop',
          name: 'shop',
          component: () => import('@/views/shop/ShopView.vue'),
          meta: { title: 'search.shopSubmit' },
        },
        {
          path: 'procurement',
          name: 'procurement',
          component: () => import('@/views/procurement/ProcurementView.vue'),
          meta: { title: 'wemimi.procurement' },
        },
        {
          path: 'forwarding',
          name: 'forwarding',
          component: () => import('@/views/forwarding/ForwardingView.vue'),
          meta: { title: 'wemimi.forwarding' },
        },
        {
          path: 'login',
          name: 'login',
          component: accountView,
          meta: { title: 'nav.login' },
        },
        {
          path: 'register',
          name: 'register',
          component: accountView,
          meta: { title: 'nav.register' },
        },
        {
          path: 'reset-password',
          name: 'reset-password',
          component: accountView,
          meta: { title: 'auth.reset' },
        },
        {
          path: ':pathMatch(.*)*',
          name: 'not-found',
          component: () => import('@/views/NotFoundView.vue'),
          meta: { title: 'notFound.title' },
        },
      ],
    },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (
      ['login', 'register', 'reset-password'].includes(to.name) &&
      ['login', 'register', 'reset-password'].includes(from.name)
    ) {
      return false
    }
    return savedPosition || (to.hash ? { el: to.hash, top: 12 } : { top: 0 })
  },
})

router.afterEach((to, from, failure) => {
  if (failure) return
  const appName = import.meta.env.VITE_APP_NAME || 'Wemimi'
  document.title = to.meta.title ? t(to.meta.title) + ' · ' + appName : appName
})

export default router
