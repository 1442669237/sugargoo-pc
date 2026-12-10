<script setup>
import { toastMessages } from '@/utils/toast'
import { t } from '@/i18n'

/**
 * 使用说明
 * 组件已在 App.vue 全局挂载，业务页面直接导入 showToast 即可。
 * import { showToast } from '@/utils/toast'
 * showToast('已加入购物车！', { type: 'success' })
 * showToast('操作失败，请稍后重试。', { type: 'error', position: 'top-right' })
 *
 * type 支持 success、error、info，默认为 info。
 * position 默认为 center（顶部居中），top-right（右上角）带关闭按钮。
 * duration 单位为毫秒，默认 2000。调用返回一个可提前关闭当前提示的函数。
 */
</script>

<template>
  <Teleport to="body">
    <TransitionGroup
      v-for="position in ['center', 'top-right']"
      :key="position"
      name="toast"
      tag="div"
      class="toast-stack"
      :class="position"
    >
      <div
        v-for="item in toastMessages.filter((toast) => toast.position === position)"
        :key="item.id"
        class="toast"
        :class="item.type"
      >
        <span class="icon" aria-hidden="true">
          <img
            class="local-icon"
            :src="`/iconfont/${item.type}.svg`"
            width="14"
            height="14"
            alt=""
          />
        </span>
        <span class="message" :role="item.type === 'error' ? 'alert' : 'status'">{{
          item.message
        }}</span>
        <button
          v-if="position === 'top-right'"
          type="button"
          :aria-label="t('common.closeDialog')"
          @click="item.close"
        >
          <img class="local-icon" src="/iconfont/close.svg" width="14" height="14" alt="" />
        </button>
      </div>
    </TransitionGroup>
  </Teleport>
</template>

<style scoped>
.toast-stack {
  position: fixed;
  z-index: 4000;
  display: grid;
  gap: 10px;
  max-width: calc(100vw - 32px);
  pointer-events: none;
}
.center {
  top: 140px;
  left: 50%;
  justify-items: center;
  transform: translateX(-50%);
}
.top-right {
  top: 80px;
  right: 16px;
  grid-template-columns: minmax(0, max-content);
}
.toast {
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  width: max-content;
  max-width: min(360px, calc(100vw - 32px));
  gap: 8px;
  min-height: 42px;
  padding: 8px 16px;
  border-radius: 10px;
  background: white;
  box-shadow:
    0 6px 20px rgb(23 64 77 / 18%),
    0 1px 4px rgb(23 64 77 / 10%);
  color: #000;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.5;
}
.top-right .toast {
  min-height: 46px;
  width: auto;
  justify-content: flex-start;
  padding: 8px 36px 8px 14px;
  border: 1px solid #e9eff1;
  border-radius: 12px;
  font-size: 14px;
}
.message {
  min-width: 0;
  overflow-wrap: anywhere;
}
.toast-leave-active {
  transition:
    opacity 220ms ease-out,
    transform 220ms ease-out;
}
.toast-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
.icon {
  display: grid;
  flex: none;
  width: 22px;
  height: 22px;
  place-items: center;
  border-radius: 50%;
  background: #fff3df;
  color: #e88700;
}
.success .icon {
  background: #e4f8ef;
  color: #009e65;
}
.error .icon {
  background: #ffebea;
  color: #ef4444;
}
button {
  display: grid;
  place-items: center;
  position: absolute;
  right: 4px;
  width: 28px;
  height: 28px;
  color: #687c85;
  pointer-events: auto;
}
</style>
