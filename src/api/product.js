import { get } from '@/utils/request'

export const getProductDetail = (query, config) => get('/products/detail', { q: query }, config)
