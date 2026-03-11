import { useState } from "react";

const WARD_OPTIONS = [
  "ICU Bed 1",
  "ICU Bed 2",
  "ICU Bed 3",
  "Home Care",
  "General Ward",
  "Cardiology",
  "Neurology",
];

export default function SettingsPage() {
  const [alertThreshold, setAlertThreshold] = useState(5);
  const [pollingInterval, setPollingInterval] = useState(5);
  const [notifications, setNotifications] = useState<
    "email" | "whatsapp" | "both"
  >("email");
  const [doctorName, setDoctorName] = useState("Dr. Admin");
  const [doctorEmail, setDoctorEmail] = useState("admin@hospital.com");
  const [doctorPhone, setDoctorPhone] = useState("+91 98765 43210");
  const [savedMsg, setSavedMsg] = useState(false);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2500);
  }

  return (
    <div className="p-6 flex flex-col gap-6 max-w-2xl">
      <div>
        <h1 className="text-xl font-extrabold text-gray-800">Settings</h1>
        <p className="text-sm text-gray-400 mt-0.5">
          System configuration and preferences
        </p>
      </div>

      <form onSubmit={handleSave} className="flex flex-col gap-5">
        {/* System Settings */}
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h2 className="text-sm font-bold text-gray-800 mb-4">
            System Configuration
          </h2>
          <div className="flex flex-col gap-4">
            {/* Alert threshold */}
            <div>
              <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide block mb-2">
                Alert Threshold (NEWS2 score ≥)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={1}
                  max={9}
                  value={alertThreshold}
                  onChange={(e) => setAlertThreshold(Number(e.target.value))}
                  className="flex-1 accent-violet-600"
                />
                <span className="w-10 text-center text-sm font-bold text-violet-600">
                  {alertThreshold}
                </span>
                <span className="text-xs text-gray-400">
                  {alertThreshold >= 7
                    ? "CRITICAL only"
                    : alertThreshold >= 5
                      ? "HIGH + CRITICAL"
                      : "LOW-MED and above"}
                </span>
              </div>
            </div>

            {/* Polling interval */}
            <div>
              <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide block mb-2">
                Data Polling Interval (seconds)
              </label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={2}
                  max={30}
                  value={pollingInterval}
                  onChange={(e) => setPollingInterval(Number(e.target.value))}
                  className="flex-1 accent-violet-600"
                />
                <span className="w-10 text-center text-sm font-bold text-violet-600">
                  {pollingInterval}s
                </span>
              </div>
            </div>

            {/* Notification preferences */}
            <div>
              <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide block mb-2">
                Notification Preferences
              </label>
              <div className="flex gap-2">
                {(["email", "whatsapp", "both"] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setNotifications(opt)}
                    className={
                      "px-4 py-2 rounded-xl text-sm font-semibold transition-colors border cursor-pointer " +
                      (notifications === opt
                        ? "bg-violet-600 text-white border-violet-600"
                        : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50")
                    }
                  >
                    {opt === "email"
                      ? "📧 Email"
                      : opt === "whatsapp"
                        ? "💬 WhatsApp"
                        : "📲 Both"}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Doctor Profile */}
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h2 className="text-sm font-bold text-gray-800 mb-4">
            Doctor Profile
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                Name
              </label>
              <input
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
                className="w-full bg-gray-50 rounded-xl px-3 py-2 text-sm text-gray-700 outline-none border border-transparent focus:border-violet-300"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                Email
              </label>
              <input
                type="email"
                value={doctorEmail}
                onChange={(e) => setDoctorEmail(e.target.value)}
                className="w-full bg-gray-50 rounded-xl px-3 py-2 text-sm text-gray-700 outline-none border border-transparent focus:border-violet-300"
              />
            </div>
            <div>
              <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                Phone
              </label>
              <input
                value={doctorPhone}
                onChange={(e) => setDoctorPhone(e.target.value)}
                className="w-full bg-gray-50 rounded-xl px-3 py-2 text-sm text-gray-700 outline-none border border-transparent focus:border-violet-300"
              />
            </div>
          </div>
        </div>

        {/* Wards configuration note */}
        <div className="bg-white rounded-2xl shadow-sm p-5">
          <h2 className="text-sm font-bold text-gray-800 mb-2">
            Configured Wards
          </h2>
          <div className="flex flex-wrap gap-2">
            {WARD_OPTIONS.map((w) => (
              <span
                key={w}
                className="text-xs font-semibold bg-gray-100 text-gray-600 px-3 py-1.5 rounded-full"
              >
                {w}
              </span>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="bg-violet-600 hover:bg-violet-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold border-0 cursor-pointer transition-colors shadow-sm w-fit"
        >
          {savedMsg ? "✅ Saved!" : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
