import * as calendars from "@hyunbinseo/holidays-kr/all"

const seoul = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
})

function dateParts(formatter, date) {
  return Object.fromEntries(formatter.formatToParts(date).map(({ type, value }) => [type, value]))
}

// For years still missing from the published calendar, include recurring and observed holidays.
function recurringHolidays(year) {
  const days = new Map()
  function add(date, observed = false) {
    const key = date.toISOString().slice(0, 10)
    const weekday = date.getUTCDay()
    const substitute = observed && (weekday === 0 || (weekday === 6 && observed !== "lunar") || days.has(key))
    days.set(key, substitute || days.get(key) || false)
  }
  for (const md of ["01-01", "06-06"]) add(new Date(year + "-" + md))
  for (const md of ["03-01", "05-01", "05-05", "07-17", "08-15", "10-03", "10-09", "12-25"])
    add(new Date(year + "-" + md), true)
  const lunar = new Intl.DateTimeFormat("en-US-u-ca-dangi", {
    timeZone: "Asia/Seoul",
    month: "numeric",
    day: "numeric",
  })
  const day = 86400000
  for (let t = Date.UTC(year, 0, 20); t < Date.UTC(year, 9, 12); t += day) {
    const { month, day: lunarDay } = dateParts(lunar, t)
    const md = month + "/" + lunarDay
    if (md === "1/1" || md === "8/15") {
      for (const offset of [-day, 0, day]) add(new Date(t + offset), "lunar")
    } else if (md === "4/8") add(new Date(t), true)
  }
  for (const [key, substitute] of days) {
    if (!substitute) continue
    let t = Date.parse(key)
    do {
      t += day
    } while ([0, 6].includes(new Date(t).getUTCDay()) || days.has(new Date(t).toISOString().slice(0, 10)))
    add(new Date(t))
  }
  return new Set(days.keys())
}

const holidays = new Map()
export function schedule(now) {
  const { year, month, day, hour, minute } = dateParts(seoul, now)
  const h = Number(hour)
  const date = year + "-" + month + "-" + day
  const time = hour + ":" + minute
  if (h < 8) return { date, time, scene: "sleep" }
  if (h >= 20) return { date, time, scene: "evening" }
  if (!holidays.has(year)) {
    const data = calendars["y" + year]
    holidays.set(year, data ? new Set(Object.keys(data)) : recurringHolidays(year))
  }
  const weekday = new Date(date).getUTCDay()
  const off = weekday === 0 || weekday === 6 || holidays.get(year).has(date)
  if (off) return { date, time, scene: "play" }
  if (h < 10) return { date, time, scene: "toWork" }
  if (h < 18) return { date, time, scene: "work" }
  return { date, time, scene: "toIsland" }
}
