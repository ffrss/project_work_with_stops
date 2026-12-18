/** Форматирует число с двумя знаками после запятой (число). */
const numberFormat = new Intl.NumberFormat('ru-RU', {
  maximumFractionDigits: 2,
})

/** Форматирует число с двумя знаками после запятой (число). */
export const formatNumber = (value: number): string => numberFormat.format(value)

/** Форматирует число минут с указанием единиц измерения (минуты). */
export const formatMinutes = (value: number): string => `${numberFormat.format(value)} мин`
