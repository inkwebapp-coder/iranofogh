export interface PrayerTimes {
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  sunset: string;
  maghrib: string;
  isha: string;
  midnight: string;
}

export class PrayerTimesCalculator {
  private static dtr(d: number): number {
    return (d * Math.PI) / 180.0;
  }

  private static rtd(r: number): number {
    return (r * 180.0) / Math.PI;
  }

  private static fix_angle(a: number): number {
    a = a - 360.0 * Math.floor(a / 360.0);
    return a < 0 ? a + 360.0 : a;
  }

  private static fix_hour(h: number): number {
    h = h - 24.0 * Math.floor(h / 24.0);
    return h < 0 ? h + 24.0 : h;
  }

  public static getTimes(
    date: Date,
    lat: number,
    lng: number,
    timezoneOffset = 3.5
  ): PrayerTimes {
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();

    let y = year;
    let m = month;
    if (m <= 2) {
      y -= 1;
      m += 12;
    }
    const A = Math.floor(y / 100);
    const B = 2 - A + Math.floor(A / 4);
    const JD = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + B - 1524.5;

    const D = JD - 2451545.0;
    const g = this.fix_angle(357.529 + 0.98560028 * D);
    const q = this.fix_angle(280.459 + 0.98564736 * D);
    const L = this.fix_angle(q + 1.915 * Math.sin(this.dtr(g)) + 0.02 * Math.sin(this.dtr(2 * g)));

    const e = 23.439 - 0.00000036 * D;
    const dec = this.rtd(Math.sin(this.dtr(e)) * Math.sin(this.dtr(L)));
    const Ra = this.rtd(Math.atan2(Math.cos(this.dtr(e)) * Math.sin(this.dtr(L)), Math.cos(this.dtr(L)))) / 15.0;
    const EqT = q / 15.0 - this.fix_hour(Ra);

    const baseMidday = 12.0 - lng / 15.0 - EqT + timezoneOffset;
    const dhuhr = this.fix_hour(baseMidday);

    const sunAngleFactor = (angle: number): number => {
      const cosH = (Math.sin(this.dtr(angle)) - Math.sin(this.dtr(lat)) * Math.sin(this.dtr(dec))) /
                   (Math.cos(this.dtr(lat)) * Math.cos(this.dtr(dec)));
      if (cosH < -1 || cosH > 1) return NaN;
      return this.rtd(Math.acos(cosH)) / 15.0;
    };

    let hSunset = sunAngleFactor(-0.833);
    if (isNaN(hSunset)) hSunset = 6.0;

    const sunrise = this.fix_hour(dhuhr - hSunset);
    const sunset = this.fix_hour(dhuhr + hSunset);

    let hFajr = sunAngleFactor(-17.7);
    if (isNaN(hFajr)) hFajr = 1.5;
    const fajr = this.fix_hour(dhuhr - hFajr);

    let hMaghrib = sunAngleFactor(-4.5);
    if (isNaN(hMaghrib)) hMaghrib = 0.3;
    const maghrib = this.fix_hour(dhuhr + hMaghrib);

    let hIsha = sunAngleFactor(-14.0);
    if (isNaN(hIsha)) hIsha = 1.3;
    const isha = this.fix_hour(dhuhr + hIsha);

    const asrHours = sunAngleFactor(-18.0) * 0.6;
    const asr = this.fix_hour(dhuhr + (isNaN(asrHours) ? 3.0 : asrHours));

    const sunsetToFajr = this.fix_hour(fajr - sunset);
    const midnight = this.fix_hour(sunset + sunsetToFajr / 2.0);

    const formatTime = (t: number): string => {
      const totalMinutes = Math.round(t * 60);
      const hours = Math.floor(totalMinutes / 60) % 24;
      const minutes = totalMinutes % 60;
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    };

    return {
      fajr: formatTime(fajr),
      sunrise: formatTime(sunrise),
      dhuhr: formatTime(dhuhr),
      asr: formatTime(asr),
      sunset: formatTime(sunset),
      maghrib: formatTime(maghrib),
      isha: formatTime(isha),
      midnight: formatTime(midnight)
    };
  }

  public static calculateQibla(lat: number, lng: number): number {
    const latM = this.dtr(21.4225);
    const lngM = this.dtr(39.8262);
    const latC = this.dtr(lat);
    const lngC = this.dtr(lng);

    const deltaLng = lngM - lngC;

    const numerator = Math.sin(deltaLng);
    const denominator = Math.cos(latC) * Math.tan(latM) - Math.sin(latC) * Math.cos(deltaLng);

    let qibla = this.rtd(Math.atan2(numerator, denominator));
    if (qibla < 0) qibla += 360.0;
    return Math.round(qibla * 10) / 10;
  }
}

export function gregorianToJalali(gy: number, gm: number, gd: number): { jy: number; jm: number; jd: number } {
  const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 335];
  let jy = (gy <= 1600) ? 0 : gy - 1600;
  let j_day_no = 365 * gy + Math.floor((gy + 3) / 4) - Math.floor((gy + 99) / 100) + Math.floor((gy + 399) / 400) - 80;
  j_day_no += g_d_m[gm - 1];
  if (gm > 2 && ((gy % 4 === 0 && gy % 100 !== 0) || (gy % 400 === 0))) {
    j_day_no++;
  }
  j_day_no += gd;
  jy += 33 * Math.floor(j_day_no / 12053);
  j_day_no %= 12053;
  jy += 4 * Math.floor(j_day_no / 1461);
  j_day_no %= 1461;
  if (j_day_no > 365) {
    jy += Math.floor((j_day_no - 1) / 365);
    j_day_no = (j_day_no - 1) % 365;
  }
  let jm = 0;
  let jd = 0;
  if (j_day_no < 186) {
    jm = 1 + Math.floor(j_day_no / 31);
    jd = 1 + (j_day_no % 31);
  } else {
    j_day_no -= 186;
    jm = 7 + Math.floor(j_day_no / 30);
    jd = 1 + (j_day_no % 30);
  }
  return { jy: jy + 979, jm, jd };
}

export const PERS_MONTH_NAMES = [
  'فروردین', 'اردیبهشت', 'خرداد',
  'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر',
  'دی', 'بهمن', 'اسفند'
];

export const PERS_WEEKDAY_NAMES = [
  'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'
];
