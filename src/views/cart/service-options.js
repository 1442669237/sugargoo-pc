// CNY minor units. Photo pricing is per requested image.
export const services = [
  {
    key: 'photo',
    name: '个性化拍照',
    description: '按您的需求提供商品实拍照片',
    cents: 200,
    icon: 'photo',
  },
  {
    key: 'fragile',
    name: '易碎商品加固服务',
    description: '为易碎商品增加缓冲保护',
    cents: 1000,
    icon: 'fragile',
  },
  {
    key: 'model',
    name: '模特试穿拍照服务',
    description: '通过模特试穿查看商品上身效果',
    cents: 5000,
    icon: 'model',
  },
  {
    key: 'board',
    name: '硬纸板加固',
    description: '使用硬纸板保护商品外包装',
    cents: 500,
    icon: 'board',
  },
  {
    key: 'bubble',
    name: '气泡膜加固',
    description: '使用气泡膜包裹商品',
    cents: 1000,
    icon: 'bubble',
  },
  {
    key: 'shoes',
    name: '移除鞋盒并加鞋撑保护',
    description: '不支持退货',
    cents: 500,
    icon: 'shoes',
  },
  {
    key: 'inspect',
    name: '标准验货',
    description: '可选择是否打开原包装验货拍照',
    cents: 0,
    icon: 'inspect',
  },
].map((service) => ({ ...service, icon: '/iconfont/service-' + service.icon + '-tile.svg' }))

export function serviceCost(selection) {
  return services.reduce(
    (sum, service) =>
      sum +
      (selection?.keys.includes(service.key)
        ? service.cents * (service.key === 'photo' ? selection.quantity : 1)
        : 0),
    0,
  )
}
