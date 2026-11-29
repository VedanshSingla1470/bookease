
import { useCallback, useEffect, useState } from "react";
import {
  CalendarClock,
  Clock,
  Plus,
  Trash2,
  Save,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import { useOrganization } from "../../context/OrganizationContext";
import { getStaff } from "../../services/staff.service";
import {
  getWeeklySchedule,
  saveWeeklySchedule,
  getAvailabilityOverrides,
  createAvailabilityOverride,
  deleteAvailabilityOverride,
} from "../../services/availability.service";

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const DEFAULT_DAYS = WEEKDAYS.map((_, dayOfWeek) => ({
  dayOfWeek,
  isWorkingDay: dayOfWeek >= 1 && dayOfWeek <= 5,
  intervals:
    dayOfWeek >= 1 && dayOfWeek <= 5
      ? [{ startTime: "09:00", endTime: "17:00" }]
      : [],
}));

function getErrorMessage(error) {
  const errors = error.response?.data?.errors;

  if (Array.isArray(errors)) {
    return errors.map((item) => item.message).join(", ");
  }

  return error.response?.data?.message || "Something went wrong.";
}

function unwrap(response) {
  return response?.data ?? response;
}

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getMonthRange() {
  const now = new Date();

  return {
    from: formatDate(new Date(now.getFullYear(), now.getMonth(), 1)),
    to: formatDate(new Date(now.getFullYear(), now.getMonth() + 1, 0)),
  };
}

export default function AvailabilityPage() {
  const { selectedOrganization } = useOrganization();

  const organizationId =
    selectedOrganization?._id || selectedOrganization?.id;

  const [staffMembers, setStaffMembers] = useState([]);
  const [staffId, setStaffId] = useState("");

  const [days, setDays] = useState(DEFAULT_DAYS);
  const [overrides, setOverrides] = useState([]);

  const [overrideForm, setOverrideForm] = useState({
    date: formatDate(new Date()),
    type: "CLOSED",
    startTime: "09:00",
    endTime: "17:00",
    reason: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [creatingOverride, setCreatingOverride] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadStaff = useCallback(async () => {
    if (!organizationId) return;

    const response = unwrap(
      await getStaff(organizationId, {
        page: 1,
        limit: 100,
        status: "ACTIVE",
      })
    );

    const result = response?.data ?? response;
    const list = result?.staff ?? [];

    setStaffMembers(list);

    setStaffId((current) => {
      if (current && list.some((member) => member._id === current)) {
        return current;
      }

      return list[0]?._id || "";
    });
  }, [organizationId]);

  const loadSchedule = useCallback(async () => {
    if (!organizationId || !staffId) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const weeklyResponse = unwrap(
        await getWeeklySchedule(organizationId, staffId)
      );

      const weeklyData = weeklyResponse?.data ?? weeklyResponse;

      if (Array.isArray(weeklyData?.days)) {
        const normalized = WEEKDAYS.map((_, dayOfWeek) => {
          const existing = weeklyData.days.find(
            (day) => day.dayOfWeek === dayOfWeek
          );

          return existing
            ? {
                dayOfWeek,
                isWorkingDay: existing.isWorkingDay,
                intervals: existing.intervals || [],
              }
            : {
                dayOfWeek,
                isWorkingDay: false,
                intervals: [],
              };
        });

        setDays(normalized);
      } else {
        setDays(DEFAULT_DAYS);
      }

      const { from, to } = getMonthRange();

      const overrideResponse = unwrap(
        await getAvailabilityOverrides(
          organizationId,
          staffId,
          from,
          to
        )
      );

      const overrideData = overrideResponse?.data ?? overrideResponse;

      setOverrides(
        Array.isArray(overrideData)
          ? overrideData
          : overrideData?.overrides || []
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [organizationId, staffId]);

  useEffect(() => {
    loadStaff().catch((err) => {
      setError(getErrorMessage(err));
      setLoading(false);
    });
  }, [loadStaff]);

  useEffect(() => {
    if (staffId) {
      loadSchedule();
    } else {
      setLoading(false);
    }
  }, [staffId, loadSchedule]);

  const updateDay = (dayIndex, updates) => {
    setDays((previous) =>
      previous.map((day, index) =>
        index === dayIndex ? { ...day, ...updates } : day
      )
    );
  };

  const addInterval = (dayIndex) => {
    setDays((previous) =>
      previous.map((day, index) =>
        index === dayIndex
          ? {
              ...day,
              intervals: [
                ...day.intervals,
                { startTime: "09:00", endTime: "17:00" },
              ],
            }
          : day
      )
    );
  };

  const updateInterval = (dayIndex, intervalIndex, field, value) => {
    setDays((previous) =>
      previous.map((day, index) =>
        index === dayIndex
          ? {
              ...day,
              intervals: day.intervals.map((interval, i) =>
                i === intervalIndex
                  ? { ...interval, [field]: value }
                  : interval
              ),
            }
          : day
      )
    );
  };

  const removeInterval = (dayIndex, intervalIndex) => {
    setDays((previous) =>
      previous.map((day, index) =>
        index === dayIndex
          ? {
              ...day,
              intervals: day.intervals.filter(
                (_, i) => i !== intervalIndex
              ),
            }
          : day
      )
    );
  };

  const handleSaveSchedule = async () => {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      await saveWeeklySchedule(organizationId, staffId, { days });
      setSuccess("Weekly schedule saved successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleCreateOverride = async (event) => {
    event.preventDefault();
    setCreatingOverride(true);
    setError("");
    setSuccess("");

    const payload = {
      date: overrideForm.date,
      type: overrideForm.type,
    };

    if (overrideForm.type === "CUSTOM") {
      payload.intervals = [
        {
          startTime: overrideForm.startTime,
          endTime: overrideForm.endTime,
        },
      ];
    }

    if (overrideForm.reason.trim()) {
      payload.reason = overrideForm.reason.trim();
    }

    try {
      await createAvailabilityOverride(
        organizationId,
        staffId,
        payload
      );

      setSuccess("Availability override created.");
      setOverrideForm((previous) => ({
        ...previous,
        reason: "",
      }));

      await loadSchedule();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setCreatingOverride(false);
    }
  };

  const handleDeleteOverride = async (overrideId) => {
    setDeletingId(overrideId);
    setError("");
    setSuccess("");

    try {
      await deleteAvailabilityOverride(
        organizationId,
        staffId,
        overrideId
      );

      setOverrides((previous) =>
        previous.filter((item) => item._id !== overrideId)
      );

      setSuccess("Availability override removed.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  if (!organizationId) {
    return (
      <p className="text-slate-300">
        Select a business workspace first.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Availability & Scheduling
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Configure weekly working hours and date-specific exceptions.
          </p>
        </div>

        <button
          type="button"
          onClick={loadSchedule}
          disabled={!staffId || loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
        <label className="mb-2 block text-sm font-medium text-slate-300">
          Select staff member
        </label>

        <select
          value={staffId}
          onChange={(event) => setStaffId(event.target.value)}
          className="w-full max-w-md rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none focus:border-indigo-500"
        >
          {staffMembers.length === 0 && (
            <option value="">No active staff members found</option>
          )}

          {staffMembers.map((member) => (
            <option key={member._id} value={member._id}>
              {member.user?.firstName} {member.user?.lastName}
              {" — "}
              {member.user?.email}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {success}
        </div>
      )}

      {!staffId ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center text-slate-400">
          Add an active staff member before configuring availability.
        </div>
      ) : loading ? (
        <div className="flex min-h-64 items-center justify-center gap-3 text-slate-400">
          <LoaderCircle className="animate-spin" size={22} />
          Loading availability...
        </div>
      ) : (
        <>
          <section className="space-y-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Weekly working hours
                </h2>
                <p className="text-sm text-slate-400">
                  Define the times customers can book this staff member.
                </p>
              </div>

              <button
                type="button"
                onClick={handleSaveSchedule}
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
              >
                {saving ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                Save schedule
              </button>
            </div>

            <div className="space-y-3">
              {days.map((day, dayIndex) => (
                <div
                  key={day.dayOfWeek}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={day.isWorkingDay}
                        onChange={(event) => {
                          updateDay(dayIndex, {
                            isWorkingDay: event.target.checked,
                            intervals: event.target.checked
                              ? day.intervals.length
                                ? day.intervals
                                : [{ startTime: "09:00", endTime: "17:00" }]
                              : [],
                          });
                        }}
                        className="h-4 w-4 accent-indigo-500"
                      />

                      <span className="font-medium text-white">
                        {WEEKDAYS[day.dayOfWeek]}
                      </span>
                    </label>

                    {day.isWorkingDay && (
                      <button
                        type="button"
                        onClick={() => addInterval(dayIndex)}
                        className="inline-flex items-center gap-1 text-sm text-indigo-400 hover:text-indigo-300"
                      >
                        <Plus size={15} />
                        Add interval
                      </button>
                    )}

                    {!day.isWorkingDay && (
                      <span className="text-sm text-slate-500">
                        Day off
                      </span>
                    )}
                  </div>

                  {day.isWorkingDay && (
                    <div className="mt-4 space-y-3">
                      {day.intervals.map((interval, intervalIndex) => (
                        <div
                          key={intervalIndex}
                          className="flex flex-wrap items-center gap-3"
                        >
                          <Clock size={16} className="text-slate-500" />

                          <input
                            type="time"
                            value={interval.startTime}
                            onChange={(event) =>
                              updateInterval(
                                dayIndex,
                                intervalIndex,
                                "startTime",
                                event.target.value
                              )
                            }
                            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                          />

                          <span className="text-slate-500">to</span>

                          <input
                            type="time"
                            value={interval.endTime}
                            onChange={(event) =>
                              updateInterval(
                                dayIndex,
                                intervalIndex,
                                "endTime",
                                event.target.value
                              )
                            }
                            className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                          />

                          <button
                            type="button"
                            onClick={() =>
                              removeInterval(dayIndex, intervalIndex)
                            }
                            aria-label="Remove interval"
                            className="rounded-lg p-2 text-slate-500 hover:bg-red-500/10 hover:text-red-400"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))}

                      {day.intervals.length === 0 && (
                        <p className="text-sm text-amber-400">
                          Add at least one working interval or mark this day off.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-4 pt-4">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Date-specific overrides
              </h2>
              <p className="text-sm text-slate-400">
                Close a day or define custom hours for a particular date.
              </p>
            </div>

            <form
              onSubmit={handleCreateOverride}
              className="space-y-4 rounded-xl border border-slate-800 bg-slate-900 p-5"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={overrideForm.date}
                    onChange={(event) =>
                      setOverrideForm((previous) => ({
                        ...previous,
                        date: event.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-white"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-slate-300">
                    Override type
                  </label>
                  <select
                    value={overrideForm.type}
                    onChange={(event) =>
                      setOverrideForm((previous) => ({
                        ...previous,
                        type: event.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-white"
                  >
                    <option value="CLOSED">Closed all day</option>
                    <option value="CUSTOM">Custom working hours</option>
                  </select>
                </div>
              </div>

              {overrideForm.type === "CUSTOM" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm text-slate-300">
                      Start time
                    </label>
                    <input
                      type="time"
                      required
                      value={overrideForm.startTime}
                      onChange={(event) =>
                        setOverrideForm((previous) => ({
                          ...previous,
                          startTime: event.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-white"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm text-slate-300">
                      End time
                    </label>
                    <input
                      type="time"
                      required
                      value={overrideForm.endTime}
                      onChange={(event) =>
                        setOverrideForm((previous) => ({
                          ...previous,
                          endTime: event.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-white"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm text-slate-300">
                  Reason (optional)
                </label>
                <input
                  value={overrideForm.reason}
                  onChange={(event) =>
                    setOverrideForm((previous) => ({
                      ...previous,
                      reason: event.target.value,
                    }))
                  }
                  maxLength={250}
                  placeholder="e.g. Public holiday, personal leave..."
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-white"
                />
              </div>

              <button
                type="submit"
                disabled={creatingOverride}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
              >
                {creatingOverride ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Plus size={16} />
                )}
                Add override
              </button>
            </form>

            <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
              <div className="border-b border-slate-800 px-5 py-4">
                <h3 className="font-medium text-white">
                  This month's overrides
                </h3>
              </div>

              {overrides.length === 0 ? (
                <p className="p-6 text-sm text-slate-500">
                  No overrides found for this month.
                </p>
              ) : (
                <div className="divide-y divide-slate-800">
                  {overrides.map((item) => (
                    <div
                      key={item._id}
                      className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
                    >
                      <div className="flex items-start gap-3">
                        <CalendarClock
                          size={18}
                          className="mt-0.5 text-indigo-400"
                        />

                        <div>
                          <p className="font-medium text-white">
                            {item.date}
                          </p>
                          <p className="mt-1 text-sm text-slate-400">
                            {item.type === "CLOSED"
                              ? "Closed all day"
                              : (item.intervals || [])
                                  .map(
                                    (interval) =>
                                      `${interval.startTime} – ${interval.endTime}`
                                  )
                                  .join(", ")}
                          </p>
                          {item.reason && (
                            <p className="mt-1 text-xs text-slate-500">
                              {item.reason}
                            </p>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteOverride(item._id)}
                        disabled={deletingId === item._id}
                        className="rounded-lg p-2 text-slate-500 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                        aria-label="Delete override"
                      >
                        {deletingId === item._id ? (
                          <LoaderCircle
                            size={17}
                            className="animate-spin"
                          />
                        ) : (
                          <Trash2 size={17} />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
