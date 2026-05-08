import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { defaultSettings, type ReminderSettings } from "../../shared/settings";

export function ReminderPage() {
  const [settings, setSettings] = useState<ReminderSettings>(defaultSettings);
  const [secondsLeft, setSecondsLeft] = useState(defaultSettings.displaySeconds);

  useEffect(() => {
    document.documentElement.classList.add("reminder-mode");
    document.body.classList.add("reminder-mode");

    return () => {
      document.documentElement.classList.remove("reminder-mode");
      document.body.classList.remove("reminder-mode");
    };
  }, []);

  useEffect(() => {
    void window.restBell.getSettings().then((nextSettings) => {
      setSettings(nextSettings);
      setSecondsLeft(nextSettings.displaySeconds);
    });
  }, []);

  useEffect(() => {
    if (!settings.showCountdown) {
      return;
    }

    const timer = window.setInterval(() => {
      setSecondsLeft((current) => Math.max(current - 1, 0));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [settings.showCountdown]);

  const screenStyle = {
    "--reminder-bg-opacity": String((settings.backgroundOpacity ?? defaultSettings.backgroundOpacity) / 100),
  } as CSSProperties;

  return (
    <main className={`reminder-screen ${settings.theme}`} style={screenStyle}>
      <section className="reminder-content">
        <p className="reminder-kicker">Rest Bell 休息铃</p>
        <h1>{settings.title}</h1>
        <p>{settings.message}</p>
        {settings.showCountdown ? <span className="countdown">{secondsLeft} 秒后自动关闭</span> : null}
        <div className="reminder-actions">
          <button onClick={() => window.restBell.closeReminder()} type="button">
            我知道了
          </button>
          <button onClick={() => window.restBell.snooze()} type="button">
            5 分钟后再提醒
          </button>
        </div>
      </section>
    </main>
  );
}
