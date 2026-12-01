export const todayInDhaka = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' });
export const isOnLeave = (chamber, day = todayInDhaka()) => Boolean(chamber.leaveFrom && chamber.leaveTo && chamber.leaveFrom <= day && day <= chamber.leaveTo);
export const leaveDate = (day, locale) => day ? new Date(day + 'T12:00:00+06:00').toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Dhaka' }) : '';
