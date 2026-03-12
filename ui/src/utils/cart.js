export function cartKey(menuId, optionIds) {
  const normalized = [...optionIds].sort().join(',')
  return `${menuId}__${normalized}`
}

export function calcUnitPrice(menu, optionIds) {
  const addOn = optionIds.reduce((sum, optId) => {
    const opt = menu.options.find((o) => o.id === optId)
    return sum + (opt?.price ?? 0)
  }, 0)
  return menu.price + addOn
}

export function buildDisplayName(menu, optionIds) {
  const optionNames = optionIds
    .map((id) => menu.options.find((o) => o.id === id)?.name)
    .filter(Boolean)

  return optionNames.length > 0 ? `${menu.name} (${optionNames.join(', ')})` : menu.name
}

export function summarizeCart(cartEntries) {
  // cartEntries: [{menuId, displayName, qty, amount}]
  const byMenuId = new Map()

  for (const it of cartEntries) {
    byMenuId.set(it.menuId, (byMenuId.get(it.menuId) ?? 0) + it.qty)
  }

  return { byMenuId }
}
