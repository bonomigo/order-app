const KRW = new Intl.NumberFormat('ko-KR')

export function formatKRW(amount) {
  return `${KRW.format(amount)}원`
}

export function formatKoreanDateTime(date) {
  const d = new Date(date)
  const month = d.getMonth() + 1
  const day = d.getDate()
  const hours = d.getHours().toString().padStart(2, '0')
  const minutes = d.getMinutes().toString().padStart(2, '0')
  return `${month}월 ${day}일 ${hours}:${minutes}`
}
