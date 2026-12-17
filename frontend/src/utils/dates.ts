const FORMAT = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

/** Turns "2027-03-12" from the API into "12 Mar 2027". */
export const formatDate = (date: string): string => {
  const [year, month, day] = date.split('-').map(Number)

  // new Date('2027-03-12') would mean midnight UTC, which is the day before in some time zones.
  return FORMAT.format(new Date(year, month - 1, day))
}
