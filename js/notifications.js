/* =========================================================================
   DAILY 20:00 REMINDER & PWA SERVICE WORKER NOTIFICATIONS
   ========================================================================= */
const ReminderService = (function () {
  'use strict';

  let intervalId = null;

  function registerServiceWorker() {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return;
    if (window.location.protocol !== 'https:' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      return;
    }
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Ignore SW registration failure on unsupported local preview environments
    });
  }

  function hasLoggedToday() {
    if (typeof state === 'undefined' || !Array.isArray(state.transactions)) return false;
    const todayKey = toDateKey(new Date());
    return state.transactions.some(tx => String(tx.date || '').slice(0, 10) === todayKey);
  }

  function getPermissionStatus() {
    if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
    return Notification.permission; // 'default' | 'granted' | 'denied'
  }

  async function requestPermission() {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      showToast('Trình duyệt này chưa hỗ trợ thông báo đẩy hệ thống.', 'warning');
      return 'unsupported';
    }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') {
      state.settings.daily_reminder_enabled = true;
      saveState();
      if (typeof SoundEngine !== 'undefined') SoundEngine.playIncome();
      showToast('Đã bật thông báo nhắc ghi chi tiêu lúc ' + (state.settings.daily_reminder_time || '20:00') + '!', 'success');
      fireNotification('Ví Sinh Viên — Đã bật nhắc nhở!', 'Mình sẽ nhắc bạn lúc ' + (state.settings.daily_reminder_time || '20:00') + ' mỗi tối nếu hôm đó bạn chưa ghi chi tiêu.');
    } else if (perm === 'denied') {
      showToast('Bạn đã chặn quyền thông báo. Hãy bật lại trong Cài đặt trình duyệt.', 'warning');
    }
    return perm;
  }

  async function fireNotification(title, body) {
    if (typeof window === 'undefined' || !('Notification' in window)) return false;
    if (Notification.permission !== 'granted') return false;
    const options = {
      body,
      icon: './assets/brand/icon-192.png',
      badge: './assets/brand/favicon.png',
      tag: 'vi-sinh-vien-daily-reminder',
      renotify: true,
    };
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.ready;
        if (reg && typeof reg.showNotification === 'function') {
          await reg.showNotification(title, options);
          return true;
        }
      }
      new Notification(title, options);
      return true;
    } catch {
      try {
        new Notification(title, options);
        return true;
      } catch {
        return false;
      }
    }
  }

  function checkAndTriggerReminder() {
    if (typeof state === 'undefined' || !state.settings) return;
    if (!state.settings.daily_reminder_enabled) return;

    const now = new Date();
    const todayKey = toDateKey(now);
    if (state.settings.last_reminded_date === todayKey) return;
    if (hasLoggedToday()) return;

    const [hStr, mStr] = String(state.settings.daily_reminder_time || '20:00').split(':');
    const targetH = parseInt(hStr, 10);
    const targetM = parseInt(mStr, 10) || 0;
    if (isNaN(targetH)) return;

    const currentMins = now.getHours() * 60 + now.getMinutes();
    const targetMins = targetH * 60 + targetM;

    if (currentMins >= targetMins) {
      state.settings.last_reminded_date = todayKey;
      saveState();

      const petName = (typeof PetService !== 'undefined' && state.pet)
        ? (state.pet.nickname || PetService.getEvolutionStage(state.pet.petId, state.pet.level).title)
        : 'thú cưng';
      const title = 'Ví Sinh Viên — Nhắc ghi chi tiêu 20:00';
      const body = `Hôm nay bạn chưa ghi khoản thu/chi nào! Dành 5 giây ghi nhanh để cho ${petName} ăn +40 XP nhé!`;

      fireNotification(title, body);
      showToast(`Đã ${state.settings.daily_reminder_time || '20:00'}! Hôm nay bạn chưa ghi chi tiêu nào.`, 'warning');
      if (typeof SoundEngine !== 'undefined') SoundEngine.playWarning();
    }
  }

  // Generate a 1-click daily recurring .ics calendar reminder for guaranteed mobile OS alarm
  function downloadDailyIcsReminder() {
    const [hStr, mStr] = String((state.settings && state.settings.daily_reminder_time) || '20:00').split(':');
    const hh = String(parseInt(hStr, 10) || 20).padStart(2, '0');
    const mm = String(parseInt(mStr, 10) || 0).padStart(2, '0');
    const todayCompact = toDateKey(new Date()).replace(/-/g, '');
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Vi Sinh Vien//Daily Reminder//VI',
      'BEGIN:VEVENT',
      `UID:visinhvien-daily-${todayCompact}@app`,
      `DTSTART:${todayCompact}T${hh}${mm}00`,
      `DTEND:${todayCompact}T${hh}${mm}00`,
      'RRULE:FREQ=DAILY',
      'SUMMARY:Ghi chi tiêu Ví Sinh Viên (6 hũ + cho Pet ăn)',
      'DESCRIPTION:Dành 5 giây ghi nhanh thu chi hôm nay vào Ví Sinh Viên để chia 6 chiếc lọ và tăng cấp thú cưng!',
      'BEGIN:VALARM',
      'TRIGGER:-PT0M',
      'ACTION:DISPLAY',
      'DESCRIPTION:Nhắc ghi chi tiêu Ví Sinh Viên',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    downloadFile('nhac-ghi-chi-tieu-20h-vi-sinh-vien.ics', ics, 'text/calendar;charset=utf-8');
    showToast('Đã tải lịch nhắc 20:00 hằng ngày (.ics) — mở tệp để thêm vào Lịch điện thoại!', 'success');
  }

  function init() {
    registerServiceWorker();
    checkAndTriggerReminder();
    if (intervalId) clearInterval(intervalId);
    intervalId = setInterval(checkAndTriggerReminder, 60000);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') checkAndTriggerReminder();
      });
    }
  }

  return {
    init,
    hasLoggedToday,
    getPermissionStatus,
    requestPermission,
    fireNotification,
    checkAndTriggerReminder,
    downloadDailyIcsReminder,
  };
})();
