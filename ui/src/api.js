/**
 * 백엔드 API 클라이언트
 * base URL: import.meta.env.VITE_API_ORIGIN (예: http://localhost:4000)
 */
const BASE = import.meta.env.VITE_API_ORIGIN || 'http://localhost:4000'

async function request(path, options = {}) {
  const url = `${BASE}${path}`
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw Object.assign(new Error(data.error || res.statusText), { status: res.status, data })
  return data
}

export async function getMenus() {
  return request('/api/menus')
}

export async function postOrder(body) {
  return request('/api/orders', { method: 'POST', body: JSON.stringify(body) })
}

export async function getOrders(query = {}) {
  const q = new URLSearchParams(query).toString()
  return request(q ? `/api/orders?${q}` : '/api/orders')
}

export async function getOrderById(orderId) {
  return request(`/api/orders/${orderId}`)
}

export async function patchOrderStatus(orderId, status) {
  return request(`/api/orders/${orderId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

export async function getInventory() {
  return request('/api/inventory')
}

export async function patchMenuStock(menuId, body) {
  return request(`/api/menus/${menuId}/stock`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  })
}
