// Swaps English place and hotel text for the Arabic content in content.js.
// When a string has no Arabic version, the English one stays.
import { citiesAr, areasAr, tagsAr, fieldAr, priceAr, placesAr, hotelsAr } from './content.js'

const isAr = (lang) => lang === 'ar'

export const cityName = (city, lang) => (isAr(lang) && citiesAr[city]) || city
export const tagName = (tag, lang) => (isAr(lang) && tagsAr[tag]) || tag
// A day area is either one of the generator's groups or a plain city name,
// and a day can cover two areas joined with " + ".
export const areaName = (area, lang) => {
  if (!isAr(lang) || !area) return area
  return String(area)
    .split(' + ')
    .map((part) => areasAr[part] || citiesAr[part] || part)
    .join(' و')
}

export function localizePlace(place, lang) {
  if (!place || !isAr(lang)) return place
  const ar = placesAr[place.title || place.name]
  if (!ar) return place
  const field = (key) => ar[key] || (fieldAr[key] && fieldAr[key][place[key]]) || place[key]
  return {
    ...place,
    name: ar.title || place.name,
    title: ar.title || place.title,
    description: ar.about || place.description,
    about: ar.about || place.about,
    location: ar.location || place.location,
    value: ar.value || place.value,
    tips: ar.tips || place.tips,
    bestTime: field('bestTime'),
    crowdedTime: field('crowdedTime'),
    ticket: field('ticket'),
    kids: field('kids'),
    facilities: field('facilities'),
    warnings: field('warnings'),
    tags: Array.isArray(place.tags) ? place.tags.map((tag) => tagName(tag, lang)) : place.tags
  }
}

export function localizeHotel(hotel, lang) {
  if (!hotel || !isAr(lang)) return hotel
  const ar = hotelsAr[hotel.name]
  if (!ar) return hotel
  return {
    ...hotel,
    name: ar.name,
    description: ar.about,
    about: ar.about,
    location: ar.location,
    facilities: Array.isArray(ar.facilities) ? ar.facilities.join('، ') : ar.facilities,
    price: priceAr[hotel.price] || hotel.price,
    priceText: priceAr[hotel.priceText] || hotel.priceText
  }
}

export function localizePlan(plan, lang) {
  if (!plan || !isAr(lang)) return plan
  return {
    ...plan,
    hotel: plan.hotel ? localizeHotel(plan.hotel, lang) : plan.hotel,
    itinerary: (plan.itinerary || []).map((day) => ({
      ...day,
      slots: (day.slots || []).map((slot) => ({ ...slot, place: localizePlace(slot.place, lang) }))
    }))
  }
}
