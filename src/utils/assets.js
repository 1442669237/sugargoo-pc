const OSS_BASE_URL = 'https://jianrongzaixian.oss-cn-hangzhou.aliyuncs.com'

/** @param {string} file @param {string} directory */
export const ossImage = (file, directory = 'wemimi-web/login') =>
  `${OSS_BASE_URL}/${directory}/${file}`

export const image = (file) => ossImage(file, 'wemimi-web/figma-home')

export const wemimiImage = (file) => ossImage(file, 'wemimi-web/home')
