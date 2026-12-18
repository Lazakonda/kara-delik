import assert from 'node:assert/strict';
import {calendarDayRange,shiftCalendarDate} from '../src/calendar-istanbul-range.js';
import {calendarLocalDay} from '../src/economic-calendar.js';
assert.deepEqual(calendarDayRange('2026-12-18'),{
 day:'2026-12-18',from:'2026-12-17T21:00:00.000Z',to:'2026-12-18T21:00:00.000Z',
 start:Date.parse('2026-12-17T21:00:00Z'),end:Date.parse('2026-12-18T21:00:00Z')
});
for(const key of ['2014-01-01','2014-07-01','2024-02-29','2026-12-31']){
 const t=calendarDayRange(key);
 assert.equal(calendarLocalDay(t.start),key);
 assert.equal(calendarLocalDay(t.end-1),key);
 assert.equal(calendarLocalDay(t.start-1),shiftCalendarDate(key,-1));
 assert.equal(calendarLocalDay(t.end),shiftCalendarDate(key,1));
}
assert.equal(calendarDayRange('2025-02-29'),null);
assert.equal(shiftCalendarDate('2026-12-31',1),'2027-01-01');
console.log('Istanbul calendar civil bounds, leap day, midnight and historic IANA offsets passed.');
