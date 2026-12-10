/* global taskSpace */
import assert from 'node:assert/strict'

const task = await taskSpace('登录注册路由回归测试')
const page = task.page('p1')
const tabs = '.tabs button'
const languageSelect = '.header-settings select:has(option[value="es-ES"])'

async function expectTab(path, index, language) {
  await page.waitForFunction(
    ({ path, index, language }) => {
      const buttons = [...document.querySelectorAll('.tabs button')]
      return (
        location.pathname === path &&
        buttons.length === 2 &&
        buttons.every(
          (button, position) => button.getAttribute('aria-pressed') === String(index === position),
        ) &&
        (!language || document.documentElement.lang === language)
      )
    },
    { path, index, language },
    { timeout: 5000 },
  )
}

async function formStyles() {
  return page.evaluate(() =>
    ['.card', '.tabs button', '.submit', '.providers button'].map((selector) => {
      const style = getComputedStyle(document.querySelector(selector))
      return [
        style.width,
        style.minHeight,
        style.borderRadius,
        style.backgroundImage,
        style.fontSize,
      ]
    }),
  )
}

await page.goto('http://127.0.0.1:5187/login')
await expectTab('/login', 0)
const loginStyles = await formStyles()
const loginLabel = await page.evaluate(() => document.querySelector('.submit').textContent)
await page.evaluate(() => {
  document.querySelector('.card').dataset.sharedForm = 'true'
})
await page.click('#account-option')
await page.click(tabs + ':last-child')
await expectTab('/register', 1)
assert.deepEqual(await formStyles(), loginStyles)
assert.equal(await page.evaluate(() => document.querySelector('.card').dataset.sharedForm), 'true')
assert.notEqual(
  await page.evaluate(() => document.querySelector('.submit').textContent),
  loginLabel,
)
assert.equal(
  await page.evaluate(() => document.querySelector('#account-option').validity.valueMissing),
  true,
)
await page.reload()
await expectTab('/register', 1)

const initialLanguage = await page.evaluate(() => document.documentElement.lang)
for (const language of ['en-US', 'es-ES', 'zh-CN'].filter((code) => code !== initialLanguage)) {
  await page.evaluate(() => {
    document.documentElement.dataset.beforeLanguageReload = 'true'
  })
  await page.selectOption(languageSelect, language)
  await page.waitForFunction(() => !document.documentElement.dataset.beforeLanguageReload)
  await expectTab('/register', 1, language)
}

await page.evaluate(() => history.back())
await expectTab('/login', 0)
await page.evaluate(() => history.forward())
await expectTab('/register', 1)
await page.click(tabs + ':first-child')
await expectTab('/login', 0)
await page.reload()
await expectTab('/login', 0)
console.log(
  'PASS: Login and registration share the form and match the route after reload, language changes, back and forward.',
)
