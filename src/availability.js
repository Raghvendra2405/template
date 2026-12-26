import { clinicians } from './content'

const times = ['9:00 am', '10:30 am', '11:30 am', '1:00 pm', '2:30 pm', '4:00 pm']

export function availableDays(doctor, now = new Date()) {
  const days = []
  for (let offset = 1; offset <= 28; offset++) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset)
    if (!doctor.days.includes(date.getDay())) continue
    const slots = times.filter((_, index) => (date.getDate() + index + doctor.experience) % 3 !== 0)
    const label = date.toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })
    days.push({ label, slots, date })
  }
  return days
}

export function providersFor(service, branch) {
  return clinicians.filter(doctor => doctor.services.includes(service) && doctor.branch === branch)
}

export function nextOpening(service) {
  const options = clinicians.filter(doctor => doctor.services.includes(service))
    .map(doctor => ({ doctor, day: availableDays(doctor)[0] }))
  return options.sort((a, b) => a.day.date - b.day.date ||
    times.indexOf(a.day.slots[0]) - times.indexOf(b.day.slots[0]))[0]
}
