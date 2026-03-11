import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppContext } from "../context/AppContext";
import { createPatient, deletePatient } from "../api/client";
import type { PatientCreate } from "../types";
import { getRisk, AVATAR_COLORS, initials } from "../utils/helpers";

const WARD_OPTIONS = [
  "ICU Bed 1",
  "ICU Bed 2",
  "ICU Bed 3",
  "Home Care",
  "General Ward",
  "Cardiology",
  "Neurology",
];

function generatePatientId(): string {
  const d = new Date();
  const datePart = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `VW-${datePart}-${rand}`;
}

const EMPTY_FORM: PatientCreate = {
  patient_id: "",
  name: "",
  age: 0,
  ward: "ICU Bed 1",
  patient_condition: "",
  doctor_email: "",
  doctor_phone: "",
  attender_phone: "",
};

export default function PatientsPage() {
  const navigate = useNavigate();
  const { patients, selectedPatientId, setSelectedPatientId, latestVitalsMap } =
    useAppContext();
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState<PatientCreate>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  function openModal() {
    setForm({ ...EMPTY_FORM, patient_id: generatePatientId() });
    setShowModal(true);
  }

  function regenerateId() {
    setForm((f) => ({ ...f, patient_id: generatePatientId() }));
  }

  function copyId() {
    if (form.patient_id) {
      navigator.clipboard.writeText(form.patient_id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 1500);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await createPatient(form);
      setShowModal(false);
      setForm(EMPTY_FORM);
      window.location.reload(); // refresh patients list
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    await deletePatient(id);
    if (selectedPatientId === id) setSelectedPatientId(null);
    window.location.reload();
  }

  return (
    <div className="p-6 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-gray-800">
            Patient Management
          </h1>
          <p className="text-sm text-gray-400 mt-0.5">
            {patients.length} patients being monitored
          </p>
        </div>
        <button
          onClick={() => openModal()}
          className="flex items-center gap-2 bg-violet-600 hover:bg-violet-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold border-0 cursor-pointer transition-colors shadow-sm"
        >
          + Add Patient
        </button>
      </div>

      {/* Patient Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider border-b border-gray-100">
              <th className="px-5 py-3 text-left">Patient</th>
              <th className="px-4 py-3 text-left">Patient ID</th>
              <th className="px-4 py-3 text-left">Age</th>
              <th className="px-4 py-3 text-left">Ward</th>
              <th className="px-4 py-3 text-left">Condition</th>
              <th className="px-4 py-3 text-left">NEWS2</th>
              <th className="px-4 py-3 text-left">Risk</th>
              <th className="px-4 py-3 text-left">Doctor Email</th>
              <th className="px-4 py-3 text-left">Attender Phone</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {patients.map((p) => {
              const pScore = latestVitalsMap[p.id]?.news2_score ?? 0;
              const pRisk = getRisk(pScore);
              const ci = p.id % AVATAR_COLORS.length;
              return (
                <tr
                  key={p.id}
                  className="border-b border-gray-50 hover:bg-violet-50 transition-colors"
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={
                          "w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 " +
                          AVATAR_COLORS[ci]
                        }
                      >
                        {initials(p.name)}
                      </div>
                      <span className="text-sm font-semibold text-gray-800">
                        {p.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-[11px] font-mono font-semibold text-violet-600 bg-violet-50 px-2 py-0.5 rounded-lg">
                      {p.patient_id ?? "—"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{p.age}y</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{p.ward}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {p.patient_condition}
                  </td>
                  <td className="px-4 py-3">
                    <span className={"text-base font-extrabold " + pRisk.text}>
                      {pScore}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        "text-[10px] font-bold px-2.5 py-0.5 rounded-full " +
                        pRisk.badge
                      }
                    >
                      {pRisk.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {p.doctor_email}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {p.attender_phone ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          setSelectedPatientId(p.id);
                          navigate("/");
                        }}
                        className="text-[10px] font-semibold text-violet-600 border border-violet-200 rounded-lg px-2.5 py-1 hover:bg-violet-50 transition-colors cursor-pointer bg-transparent"
                      >
                        View
                      </button>
                      {deleteConfirm === p.id ? (
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleDelete(p.id)}
                            className="text-[10px] font-semibold text-white bg-rose-500 border-0 rounded-lg px-2.5 py-1 hover:bg-rose-600 cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(null)}
                            className="text-[10px] font-semibold text-gray-500 border border-gray-200 rounded-lg px-2.5 py-1 hover:bg-gray-50 cursor-pointer bg-transparent"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirm(p.id)}
                          className="text-[10px] font-semibold text-rose-500 border border-rose-200 rounded-lg px-2.5 py-1 hover:bg-rose-50 transition-colors cursor-pointer bg-transparent"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add Patient Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-extrabold text-gray-800">
                Add New Patient
              </h2>
              <button
                onClick={() => {
                  setShowModal(false);
                  setCopiedId(false);
                }}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-500 border-0 cursor-pointer text-lg leading-none"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleCreate} className="flex flex-col gap-3">
              {/* Patient ID */}
              <div className="bg-violet-50 rounded-xl px-4 py-3 flex items-center justify-between gap-2">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] font-semibold text-violet-400 uppercase tracking-wide">
                    Patient ID (Auto-generated)
                  </span>
                  <span className="text-sm font-mono font-bold text-violet-700 tracking-widest">
                    {form.patient_id}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={copyId}
                    title="Copy ID"
                    className="w-7 h-7 flex items-center justify-center rounded-lg bg-white border border-violet-200 hover:bg-violet-100 text-violet-500 cursor-pointer text-xs transition-colors"
                  >
                    {copiedId ? "✓" : "⧉"}
                  </button>
                  <button
                    type="button"
                    onClick={regenerateId}
                    title="Regenerate ID"
                    className="w-7 h-7 flex items-center justify-center rounded-lg bg-white border border-violet-200 hover:bg-violet-100 text-violet-500 cursor-pointer text-xs transition-colors"
                  >
                    ↻
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                    Full Name *
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. John Smith"
                    className="w-full bg-gray-50 rounded-xl px-3 py-2 text-sm text-gray-700 outline-none border border-transparent focus:border-violet-300"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                    Age *
                  </label>
                  <input
                    required
                    type="number"
                    min={1}
                    max={120}
                    value={form.age || ""}
                    onChange={(e) =>
                      setForm({ ...form, age: Number(e.target.value) })
                    }
                    placeholder="45"
                    className="w-full bg-gray-50 rounded-xl px-3 py-2 text-sm text-gray-700 outline-none border border-transparent focus:border-violet-300"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                    Ward *
                  </label>
                  <select
                    required
                    value={form.ward}
                    onChange={(e) => setForm({ ...form, ward: e.target.value })}
                    className="w-full bg-gray-50 rounded-xl px-3 py-2 text-sm text-gray-700 outline-none border border-transparent focus:border-violet-300 cursor-pointer"
                  >
                    {WARD_OPTIONS.map((w) => (
                      <option key={w}>{w}</option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                    Condition *
                  </label>
                  <input
                    required
                    value={form.patient_condition}
                    onChange={(e) =>
                      setForm({ ...form, patient_condition: e.target.value })
                    }
                    placeholder="e.g. Post-operative recovery"
                    className="w-full bg-gray-50 rounded-xl px-3 py-2 text-sm text-gray-700 outline-none border border-transparent focus:border-violet-300"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                    Doctor Email
                  </label>
                  <input
                    type="email"
                    value={form.doctor_email}
                    onChange={(e) =>
                      setForm({ ...form, doctor_email: e.target.value })
                    }
                    placeholder="doctor@hospital.com"
                    className="w-full bg-gray-50 rounded-xl px-3 py-2 text-sm text-gray-700 outline-none border border-transparent focus:border-violet-300"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                    Doctor Phone
                  </label>
                  <input
                    value={form.doctor_phone}
                    onChange={(e) =>
                      setForm({ ...form, doctor_phone: e.target.value })
                    }
                    placeholder="+91 98765 43210"
                    className="w-full bg-gray-50 rounded-xl px-3 py-2 text-sm text-gray-700 outline-none border border-transparent focus:border-violet-300"
                  />
                </div>
                <div className="col-span-2">
                  <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide block mb-1">
                    Attender Phone (Guardian)
                  </label>
                  <input
                    type="tel"
                    value={form.attender_phone}
                    onChange={(e) =>
                      setForm({ ...form, attender_phone: e.target.value })
                    }
                    placeholder="+91 91234 56789"
                    className="w-full bg-gray-50 rounded-xl px-3 py-2 text-sm text-gray-700 outline-none border border-transparent focus:border-violet-300"
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setCopiedId(false);
                  }}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer bg-transparent"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold border-0 cursor-pointer transition-colors disabled:opacity-60"
                >
                  {saving ? "Adding..." : "Add Patient"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
