// Persistent through both dawns, reset only by starting a new case.
export const labels = ['Giấy dó', 'Chu sa', 'Chỉ đỏ']
export const recipes = [
  { id: 'seal', name: 'Bùa trấn linh', cost: [1, 1, 1], detail: 'Để thu vong khi tâm ngắm đỏ. Tung trượt không mất bùa.' },
  { id: 'ward', name: 'Nút hộ mệnh', cost: [0, 1, 1], detail: 'Tự đỡ một đòn. Chỉ thắt sau khi đã có bùa.' },
]

export function openCase() {
  return {
    floor: 1, day: true, kills: 0, health: 3,
    bag: [0, 0, 0], crafted: false, ward: false,
    taken: new Set(), clues: new Set(),
  }
}

export const pickupId = (s, room) => 6 * (s.floor - 1) + room
export const clueId = (s, room) => room % 2 ? 0 : 1 + 3 * (s.floor - 1) + room / 2
export function gather(s, room) {
  const id = pickupId(s, room)
  if (!s.day || s.kills === 2 || s.taken.has(id) || !Number.isInteger(room) || room < 0 || room > 5) return false
  s.taken.add(id)
  s.bag[room % 3]++
  const clue = clueId(s, room)
  if (clue) s.clues.add(clue)
  return true
}

export function switchFloor(s) {
  if (!s.day || s.kills !== 1) return false
  s.floor = 3 - s.floor
  return true
}

export function recipeStatus(s, recipe) {
  if (!s.day || s.kills === 2) return 'Chỉ chế tạo ban ngày'
  if (recipe.id === 'seal' ? s.crafted : s.ward) return 'Đã có'
  if (recipe.id === 'ward' && !s.crafted) return 'Cần bùa trước'
  if (recipe.cost.some((n, i) => s.bag[i] < n)) return 'Thiếu vật tư'
  return ''
}
export function craft(s, id) {
  const recipe = recipes.find(r => r.id === id)
  if (!recipe || recipeStatus(s, recipe)) return false
  recipe.cost.forEach((n, i) => s.bag[i] -= n)
  if (id === 'seal') s.crafted = true
  else s.ward = true
  return true
}

export function nightStatus(s, atClock) {
  if (!s.day || s.kills === 2) return 'Nghi lễ đã khép'
  if (s.kills !== s.floor - 1) return 'Lên tầng 2 bằng thang máy cuối hành lang'
  if (s.clues.size < s.floor * 3) return 'Tìm đủ ba manh mối của tầng này'
  if (!s.crafted) return 'Chế Bùa trấn linh trước'
  return atClock ? '' : 'Đến đồng hồ đầu hành lang'
}
export function beginNight(s, atClock) {
  if (nightStatus(s, atClock)) return false
  // Retrying the encounter cannot cost the player their only ingredients.
  s.broughtWard = s.ward
  s.day = false
  return true
}
export function strike(s) {
  if (s.day || !s.health || !s.crafted) return
  if (s.ward) s.ward = false
  else s.health--
}
export function sunrise(s, captured = false) {
  if (s.day || (captured && s.health === 0)) return false
  if (captured) {
    s.kills++
    s.crafted = false
  } else {
    s.ward = s.broughtWard
    s.crafted = true
  }
  s.health = 3
  s.day = true
  return true
}
