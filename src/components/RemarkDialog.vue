<template>
  <dialog ref="dialog" class="remark-dialog" :aria-labelledby="titleId">
    <header>
      <h2 :id="titleId">{{ t('remarkDialog.title') }}</h2>
      <button
        type="button"
        class="close"
        :aria-label="t('common.closeDialog')"
        @click="dialog.close()"
      >
        <img class="local-icon" src="/iconfont/close.svg" width="18" height="18" alt="" />
      </button>
    </header>
    <form @submit.prevent="confirm">
      <div class="editor">
        <textarea
          ref="input"
          v-model="draft"
          :aria-label="t('remarkDialog.title')"
          :placeholder="t('remarkDialog.hint')"
          maxlength="200"
        ></textarea>
        <p>{{ draft.length }} / 200</p>
      </div>
      <footer>
        <button type="button" @click="dialog.close()">{{ t('remarkDialog.cancel') }}</button>
        <button class="confirm" type="submit" :disabled="draft.length > 200">
          {{ t('remarkDialog.confirm') }}
        </button>
      </footer>
    </form>
  </dialog>
</template>

<script setup>
import { ref, useId } from 'vue'
import { t } from '@/i18n'

const emit = defineEmits(['confirm'])
const titleId = useId()
const dialog = ref(null)
const input = ref(null)
const draft = ref('')

function open(note = '') {
  draft.value = note
  dialog.value.showModal()
  input.value.focus()
}

function confirm() {
  if (draft.value.length > 200) return
  emit('confirm', draft.value.trim())
  dialog.value.close()
}

defineExpose({ open })
</script>

<style scoped>
.remark-dialog {
  position: fixed;
  inset: 0;
  margin: auto;
  transform: translateY(clamp(-40px, calc(210px - 50dvh), 0px));
  width: min(600px, calc(100% - 32px));
  max-height: calc(100dvh - 32px);
  padding: 0;
  border: 0;
  border-radius: 10px;
  background: white;
  color: #111b2d;
  box-shadow: 0 12px 32px #15233333;
  font-size: 14px;
  font-weight: 400;
}
.remark-dialog::backdrop {
  background: rgb(0 0 0 / 40%);
}
header,
footer {
  display: flex;
  align-items: center;
  padding-inline: 24px;
}
header {
  justify-content: space-between;
  height: 56px;
  border-bottom: 1px solid #e6eaf0;
}
h2 {
  font-size: 18px;
  font-weight: 700;
}
.close {
  font-size: 23px;
  color: #607592;
  line-height: 1;
  width: 24px;
}
.editor {
  padding: 24px 24px 0;
}
textarea {
  display: block;
  width: 100%;
  height: 188px;
  max-width: 100%;
  min-height: 80px;
  resize: vertical;
  border: 1px solid #c8d2e0;
  border-radius: 7px;
  padding: 10px 12px;
  color: #111b2d;
  line-height: 1.5;
}
textarea:focus {
  outline: 0;
  border-color: #92a6c2;
}
textarea::placeholder,
.editor p {
  color: #8191a9;
}
.editor p {
  text-align: right;
  font-size: 13px;
  line-height: 24px;
  margin: 0;
}
footer {
  justify-content: flex-end;
  gap: 12px;
  height: 50px;
  border-top: 1px solid #e6eaf0;
}
footer button {
  min-width: 72px;
  height: 32px;
  padding-inline: 12px;
  border: 1px solid #dce3ed;
  border-radius: 5px;
  background: white;
}
footer .confirm {
  background: #111;
  color: white;
  border-color: #111;
}
.confirm:disabled {
  opacity: 0.45;
}
</style>
