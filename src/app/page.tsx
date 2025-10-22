"use client";

import { useMemo, useState } from "react";

type Farmer = {
  id: string;
  name: string;
  village: string;
  phone: string;
  joinedOn: string;
  herdSize: number;
  status: "Active" | "Paused";
};

type Collection = {
  id: string;
  farmerId: string;
  date: string;
  shift: "Morning" | "Evening";
  liters: number;
  fat: number;
  snf: number;
  quality: "A" | "B" | "C";
  temperature: number;
  remarks?: string;
};

type RoutePlan = {
  id: string;
  routeName: string;
  driver: string;
  departure: string;
  cans: number;
  status: "Scheduled" | "Departed" | "Complete";
};

const defaultFarmers: Farmer[] = [
  {
    id: "FRM-001",
    name: "Anita Desai",
    village: "Shivapur",
    phone: "+91 98765 10234",
    joinedOn: "2023-02-18",
    herdSize: 24,
    status: "Active",
  },
  {
    id: "FRM-002",
    name: "Rahul Patil",
    village: "Bhavadi",
    phone: "+91 99220 88990",
    joinedOn: "2022-11-02",
    herdSize: 16,
    status: "Active",
  },
  {
    id: "FRM-003",
    name: "Neha Kulkarni",
    village: "Varale",
    phone: "+91 98909 77661",
    joinedOn: "2021-08-12",
    herdSize: 32,
    status: "Paused",
  },
  {
    id: "FRM-004",
    name: "Imran Shaikh",
    village: "Mundhwa",
    phone: "+91 98221 55342",
    joinedOn: "2020-05-30",
    herdSize: 27,
    status: "Active",
  },
];

const defaultCollections: Collection[] = [
  {
    id: "COL-001",
    farmerId: "FRM-001",
    date: new Date().toISOString(),
    shift: "Morning",
    liters: 148,
    fat: 4.2,
    snf: 8.3,
    quality: "A",
    temperature: 5,
    remarks: "Great consistency today",
  },
  {
    id: "COL-002",
    farmerId: "FRM-002",
    date: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(),
    shift: "Evening",
    liters: 121,
    fat: 3.8,
    snf: 8.9,
    quality: "B",
    temperature: 7,
  },
  {
    id: "COL-003",
    farmerId: "FRM-001",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    shift: "Morning",
    liters: 138,
    fat: 4.1,
    snf: 8.2,
    quality: "A",
    temperature: 6,
  },
  {
    id: "COL-004",
    farmerId: "FRM-004",
    date: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    shift: "Evening",
    liters: 104,
    fat: 3.7,
    snf: 8.0,
    quality: "B",
    temperature: 7,
  },
  {
    id: "COL-005",
    farmerId: "FRM-002",
    date: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    shift: "Morning",
    liters: 133,
    fat: 3.9,
    snf: 8.4,
    quality: "A",
    temperature: 5,
    remarks: "Requested payment advance",
  },
  {
    id: "COL-006",
    farmerId: "FRM-003",
    date: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    shift: "Morning",
    liters: 82,
    fat: 3.5,
    snf: 8.0,
    quality: "C",
    temperature: 9,
    remarks: "Fat content trending down",
  },
];

const defaultRoutes: RoutePlan[] = [
  {
    id: "RTE-101",
    routeName: "North Cluster",
    driver: "Sunil Pawar",
    departure: new Date().toISOString(),
    cans: 42,
    status: "Departed",
  },
  {
    id: "RTE-102",
    routeName: "River Belt",
    driver: "Kavita More",
    departure: new Date(Date.now() + 1000 * 60 * 60 * 5).toISOString(),
    cans: 34,
    status: "Scheduled",
  },
  {
    id: "RTE-103",
    routeName: "East Hills",
    driver: "Marko Solanki",
    departure: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
    cans: 27,
    status: "Complete",
  },
];

type FilterState = {
  farmer: string;
  shift: "All" | "Morning" | "Evening";
  quality: "All" | "A" | "B" | "C";
  days: 7 | 14 | 30 | 365;
};

const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).format(new Date(value));

const formatTime = (value: string) =>
  new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "numeric",
  }).format(new Date(value));

const litersFormat = new Intl.NumberFormat("en-IN", {
  style: "unit",
  unit: "liter",
  unitDisplay: "short",
  maximumFractionDigits: 0,
});

const percentageFormat = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 1,
});

export default function Home() {
  const [farmers, setFarmers] = useState<Farmer[]>(defaultFarmers);
  const [collections, setCollections] =
    useState<Collection[]>(defaultCollections);
  const [routes, setRoutes] = useState<RoutePlan[]>(defaultRoutes);
  const [filters, setFilters] = useState<FilterState>({
    farmer: "All",
    shift: "All",
    quality: "All",
    days: 7,
  });

  const farmerLookup = useMemo(() => {
    const map = new Map<string, Farmer>();
    farmers.forEach((farmer) => {
      map.set(farmer.id, farmer);
    });
    return map;
  }, [farmers]);

  const filteredCollections = useMemo(() => {
    const threshold =
      new Date().getTime() - filters.days * 24 * 60 * 60 * 1000;
    return collections.filter((collection) => {
      const matchesFarmer =
        filters.farmer === "All" || collection.farmerId === filters.farmer;
      const matchesShift =
        filters.shift === "All" || collection.shift === filters.shift;
      const matchesQuality =
        filters.quality === "All" || collection.quality === filters.quality;
      const matchesDate = new Date(collection.date).getTime() >= threshold;
      return matchesFarmer && matchesShift && matchesQuality && matchesDate;
    });
  }, [collections, filters]);

  const totalLiters = useMemo(
    () => collections.reduce((acc, current) => acc + current.liters, 0),
    [collections],
  );

  const todaysLiters = useMemo(() => {
    const todayKey = new Date().toISOString().slice(0, 10);
    return collections
      .filter((collection) => collection.date.slice(0, 10) === todayKey)
      .reduce((acc, current) => acc + current.liters, 0);
  }, [collections]);

  const averageFat = useMemo(() => {
    if (!collections.length) return 0;
    const weighted =
      collections.reduce(
        (acc, current) => acc + current.fat * current.liters,
        0,
      ) / totalLiters;
    return Number.isFinite(weighted) ? weighted : 0;
  }, [collections, totalLiters]);

  const qualityDistribution = useMemo(() => {
    const tally = { A: 0, B: 0, C: 0 };
    collections.forEach((collection) => {
      tally[collection.quality] += collection.liters;
    });
    const total =
      tally.A + tally.B + tally.C === 0
        ? 1
        : tally.A + tally.B + tally.C;
    return {
      percentages: {
        A: (tally.A / total) * 100,
        B: (tally.B / total) * 100,
        C: (tally.C / total) * 100,
      },
      liters: tally,
    };
  }, [collections]);

  const trendByDay = useMemo(() => {
    const byDay = new Map<string, number>();
    filteredCollections.forEach((collection) => {
      const dayKey = collection.date.slice(0, 10);
      byDay.set(dayKey, (byDay.get(dayKey) ?? 0) + collection.liters);
    });
    const sorted = Array.from(byDay.entries()).sort((a, b) =>
      a[0] > b[0] ? 1 : -1,
    );
    return sorted.map(([key, liters]) => ({
      label: new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
      }).format(new Date(key)),
      liters,
    }));
  }, [filteredCollections]);

  const inflightRoutes = useMemo(
    () => routes.filter((route) => route.status !== "Complete"),
    [routes],
  );

  const handleFarmerCreate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const village = String(form.get("village") ?? "").trim();
    const phone = String(form.get("phone") ?? "").trim();
    const herdSize = Number(form.get("herdSize") ?? 0);
    if (!name || !village || !phone || !Number.isFinite(herdSize)) return;

    const newFarmer: Farmer = {
      id: `FRM-${(Math.random() * 100000).toFixed(0)}`,
      name,
      village,
      phone,
      herdSize,
      status: "Active",
      joinedOn: new Date().toISOString(),
    };
    setFarmers((prev) => [newFarmer, ...prev]);
    event.currentTarget.reset();
    setFilters((prev) => ({ ...prev, farmer: "All" }));
  };

  const handleCollectionCreate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const farmerId = String(form.get("collectionFarmer") ?? "");
    const shift = (form.get("shift") as Collection["shift"]) ?? "Morning";
    const liters = Number(form.get("liters") ?? 0);
    const fat = Number(form.get("fat") ?? 0);
    const snf = Number(form.get("snf") ?? 0);
    const quality = (form.get("quality") as Collection["quality"]) ?? "B";
    const remarks = String(form.get("remarks") ?? "").trim();
    const temperature = Number(form.get("temperature") ?? 0);

    if (!farmerId || !Number.isFinite(liters) || liters <= 0) return;
    if (!Number.isFinite(fat) || !Number.isFinite(snf)) return;
    if (!Number.isFinite(temperature)) return;

    const newCollection: Collection = {
      id: `COL-${(Math.random() * 1000000).toFixed(0)}`,
      farmerId,
      date: new Date().toISOString(),
      shift,
      liters,
      fat,
      snf,
      quality,
      temperature,
      remarks: remarks || undefined,
    };

    setCollections((prev) => [newCollection, ...prev]);
    event.currentTarget.reset();
  };

  const handleRouteCreate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const routeName = String(form.get("routeName") ?? "").trim();
    const driver = String(form.get("driver") ?? "").trim();
    const departure = String(form.get("departure") ?? "");
    const cans = Number(form.get("cans") ?? 0);
    if (!routeName || !driver || !departure || !Number.isFinite(cans)) return;

    const newRoute: RoutePlan = {
      id: `RTE-${(Math.random() * 1000000).toFixed(0)}`,
      routeName,
      driver,
      departure: new Date(departure).toISOString(),
      cans,
      status: "Scheduled",
    };
    setRoutes((prev) => [newRoute, ...prev]);
    event.currentTarget.reset();
  };

  return (
    <div className="min-h-screen bg-slate-950 pb-16">
      <header className="bg-gradient-to-r from-emerald-500 via-lime-500 to-cyan-500 py-14 text-slate-900 shadow-xl">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.32em] text-slate-900/70">
                Cooperative HQ
              </p>
              <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
                Milk Collection Control Center
              </h1>
              <p className="mt-2 max-w-xl text-slate-900/80">
                Monitor farmer intake, quality trends, and route readiness in
                one dashboard tailored for collection supervisors.
              </p>
            </div>
            <div className="w-full max-w-xs self-start rounded-2xl bg-white/70 p-4 text-slate-800 shadow-lg backdrop-blur">
              <p className="text-sm font-semibold text-emerald-600">
                Today&apos;s Intake
              </p>
              <p className="mt-3 text-3xl font-bold">
                {litersFormat.format(todaysLiters || 0)}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                Combined output from all farmers captured across shifts.
              </p>
            </div>
          </div>
        </div>
      </header>
      <main className="mx-auto mt-[-72px] flex max-w-6xl flex-col gap-8 px-6 lg:px-8">
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            title="Aggregate Liters"
            value={litersFormat.format(totalLiters)}
            subtitle="From all recorded collections"
          />
          <MetricCard
            title="Registered Farmers"
            value={`${farmers.length}`}
            subtitle="Active + paused producers"
          />
          <MetricCard
            title="Rolling Avg. Fat"
            value={`${percentageFormat.format(averageFat)}%`}
            subtitle="Weighted against intake volume"
          />
          <MetricCard
            title="Routes In Motion"
            value={`${inflightRoutes.length}`}
            subtitle="Scheduled / departing today"
          />
        </section>

        <section className="grid gap-6 lg:grid-cols-[2fr,1fr]">
          <article className="rounded-3xl bg-slate-900/80 p-6 shadow-2xl shadow-emerald-500/5 ring-1 ring-white/10">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">
                  Collection Activity
                </h2>
                <p className="text-sm text-slate-400">
                  Track milk movement by shift, quality, and farmer.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <select
                  name="farmer"
                  value={filters.farmer}
                  onChange={(event) =>
                    setFilters((prev) => ({
                      ...prev,
                      farmer: event.target.value,
                    }))
                  }
                  className="rounded-full border border-emerald-500/40 bg-slate-950 px-4 py-2 text-sm text-white outline-none ring-emerald-400 focus:ring"
                >
                  <option value="All">All farmers</option>
                  {farmers.map((farmer) => (
                    <option key={farmer.id} value={farmer.id}>
                      {farmer.name}
                    </option>
                  ))}
                </select>
                <select
                  name="shift"
                  value={filters.shift}
                  onChange={(event) =>
                    setFilters((prev) => ({
                      ...prev,
                      shift: event.target.value as FilterState["shift"],
                    }))
                  }
                  className="rounded-full border border-emerald-500/40 bg-slate-950 px-4 py-2 text-sm text-white outline-none ring-emerald-400 focus:ring"
                >
                  <option value="All">All shifts</option>
                  <option value="Morning">Morning</option>
                  <option value="Evening">Evening</option>
                </select>
                <select
                  name="quality"
                  value={filters.quality}
                  onChange={(event) =>
                    setFilters((prev) => ({
                      ...prev,
                      quality: event.target.value as FilterState["quality"],
                    }))
                  }
                  className="rounded-full border border-emerald-500/40 bg-slate-950 px-4 py-2 text-sm text-white outline-none ring-emerald-400 focus:ring"
                >
                  <option value="All">All grades</option>
                  <option value="A">Grade A</option>
                  <option value="B">Grade B</option>
                  <option value="C">Grade C</option>
                </select>
                <select
                  name="days"
                  value={filters.days}
                  onChange={(event) =>
                    setFilters((prev) => ({
                      ...prev,
                      days: Number(event.target.value) as FilterState["days"],
                    }))
                  }
                  className="rounded-full border border-emerald-500/40 bg-slate-950 px-4 py-2 text-sm text-white outline-none ring-emerald-400 focus:ring"
                >
                  <option value={7}>Last 7 days</option>
                  <option value={14}>Last 14 days</option>
                  <option value={30}>Last 30 days</option>
                  <option value={365}>Full year</option>
                </select>
              </div>
            </header>

            <TrendChart data={trendByDay} />

            <ul className="mt-6 divide-y divide-slate-800/80 rounded-2xl border border-slate-800/80">
              {filteredCollections.map((collection) => {
                const farmer = farmerLookup.get(collection.farmerId);
                return (
                  <li
                    key={collection.id}
                    className="flex flex-col gap-4 bg-slate-900/40 p-4 transition hover:bg-slate-900/70 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-400">
                          {collection.shift}
                        </span>
                        <span className="text-sm text-slate-400">
                          {formatDate(collection.date)}
                        </span>
                      </div>
                      <h3 className="mt-2 text-lg font-semibold text-white">
                        {farmer?.name ?? "Unknown Farmer"} ·{" "}
                        <span className="text-slate-400">
                          {farmer?.village ?? "No village on file"}
                        </span>
                      </h3>
                      <p className="mt-2 text-sm text-slate-400">
                        Fat {collection.fat}% · SNF {collection.snf}% · Temp{" "}
                        {collection.temperature}°C
                      </p>
                      {collection.remarks ? (
                        <p className="mt-2 text-sm text-emerald-300/80">
                          {collection.remarks}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex flex-col items-end gap-2 text-right">
                      <span className="text-2xl font-semibold text-emerald-300">
                        {litersFormat.format(collection.liters)}
                      </span>
                      <span className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-xs uppercase tracking-wider text-slate-300">
                        Grade {collection.quality}
                        <span
                          className={`h-2 w-2 rounded-full ${
                            collection.quality === "A"
                              ? "bg-emerald-400"
                              : collection.quality === "B"
                                ? "bg-amber-400"
                                : "bg-rose-400"
                          }`}
                        />
                      </span>
                    </div>
                  </li>
                );
              })}
              {!filteredCollections.length ? (
                <li className="rounded-2xl bg-slate-900/40 p-6 text-center text-sm text-slate-500">
                  No collections recorded for the selected filters.
                </li>
              ) : null}
            </ul>
          </article>

          <aside className="flex flex-col gap-6">
            <article className="rounded-3xl bg-slate-900/80 p-6 shadow-2xl shadow-emerald-500/5 ring-1 ring-white/10">
              <header>
                <h2 className="text-lg font-semibold text-white">
                  Quality Mix
                </h2>
                <p className="text-sm text-slate-400">
                  Liters broken down per grade across all cycles.
                </p>
              </header>
              <div className="mt-4 space-y-4">
                <div className="flex h-3 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className="bg-emerald-400 transition-all"
                    style={{ width: `${qualityDistribution.percentages.A}%` }}
                  />
                  <div
                    className="bg-amber-400 transition-all"
                    style={{ width: `${qualityDistribution.percentages.B}%` }}
                  />
                  <div
                    className="bg-rose-400 transition-all"
                    style={{ width: `${qualityDistribution.percentages.C}%` }}
                  />
                </div>
                <dl className="grid gap-3 text-sm text-slate-300">
                  <QualityRow
                    label="Grade A"
                    liters={qualityDistribution.liters.A}
                    color="bg-emerald-400"
                    percentage={qualityDistribution.percentages.A}
                  />
                  <QualityRow
                    label="Grade B"
                    liters={qualityDistribution.liters.B}
                    color="bg-amber-400"
                    percentage={qualityDistribution.percentages.B}
                  />
                  <QualityRow
                    label="Grade C"
                    liters={qualityDistribution.liters.C}
                    color="bg-rose-400"
                    percentage={qualityDistribution.percentages.C}
                  />
                </dl>
              </div>
            </article>

            <article className="rounded-3xl bg-slate-900/80 p-6 shadow-2xl shadow-emerald-500/5 ring-1 ring-white/10">
              <header>
                <h2 className="text-lg font-semibold text-white">
                  Fleet Readiness
                </h2>
                <p className="text-sm text-slate-400">
                  Ensure pickup routes remain on schedule.
                </p>
              </header>
              <ul className="mt-4 space-y-4">
                {routes.map((route) => (
                  <li
                    key={route.id}
                    className="rounded-2xl border border-slate-800/60 bg-slate-900/50 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-slate-200">
                        {route.routeName}
                      </p>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
                          route.status === "Scheduled"
                            ? "bg-sky-500/20 text-sky-300"
                            : route.status === "Departed"
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-slate-500/20 text-slate-300"
                        }`}
                      >
                        {route.status}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-400">
                      Driver {route.driver} · {route.cans} cans loaded ·{" "}
                      {formatTime(route.departure)} departure
                    </p>
                  </li>
                ))}
              </ul>
            </article>
          </aside>
        </section>

        <section className="grid gap-6 lg:grid-cols-[1.35fr,1fr]">
          <article className="rounded-3xl bg-slate-900/80 p-6 shadow-2xl shadow-emerald-500/5 ring-1 ring-white/10">
            <header className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Register New Farmer
                </h2>
                <p className="text-sm text-slate-400">
                  Capture onboarding information to keep records current.
                </p>
              </div>
            </header>
            <form
              onSubmit={handleFarmerCreate}
              className="mt-4 grid gap-4 sm:grid-cols-2"
            >
              <label className="flex flex-col gap-2 text-sm text-slate-300">
                Full Name
                <input
                  required
                  name="name"
                  className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-emerald-400 focus:ring"
                  placeholder="Farmer name"
                  autoComplete="off"
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-slate-300">
                Village / Branch
                <input
                  required
                  name="village"
                  className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-emerald-400 focus:ring"
                  placeholder="Village name"
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-slate-300">
                Contact Number
                <input
                  required
                  name="phone"
                  className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-emerald-400 focus:ring"
                  placeholder="+91 ..."
                />
              </label>
              <label className="flex flex-col gap-2 text-sm text-slate-300">
                Herd Size
                <input
                  required
                  min={1}
                  type="number"
                  name="herdSize"
                  className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-emerald-400 focus:ring"
                  placeholder="Total cattle"
                />
              </label>
              <div className="sm:col-span-2 flex items-center justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-emerald-900 shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
                >
                  Add Farmer
                </button>
              </div>
            </form>

            <div className="mt-6">
              <h3 className="text-sm font-semibold uppercase tracking-[0.32em] text-emerald-400">
                Producers
              </h3>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {farmers.map((farmer) => (
                  <li
                    key={farmer.id}
                    className="rounded-2xl border border-slate-800/70 bg-slate-900/50 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-base font-medium text-slate-200">
                        {farmer.name}
                      </p>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider ${
                          farmer.status === "Active"
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-slate-500/20 text-slate-300"
                        }`}
                      >
                        {farmer.status}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-400">
                      {farmer.village} · Herd size {farmer.herdSize}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Joined {formatDate(farmer.joinedOn)}
                    </p>
                    <p className="mt-2 text-sm text-slate-300">
                      {farmer.phone}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </article>

          <article className="rounded-3xl bg-slate-900/80 p-6 shadow-2xl shadow-emerald-500/5 ring-1 ring-white/10">
            <header>
              <h2 className="text-lg font-semibold text-white">
                Log New Collection
              </h2>
              <p className="text-sm text-slate-400">
                Capture shift-wise intake with quality checkpoints.
              </p>
            </header>
            <form
              onSubmit={handleCollectionCreate}
              className="mt-4 flex flex-col gap-4"
            >
              <label className="flex flex-col gap-2 text-sm text-slate-300">
                Farmer
                <select
                  name="collectionFarmer"
                  required
                  className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-emerald-400 focus:ring"
                  defaultValue=""
                >
                  <option value="" disabled>
                    Select farmer
                  </option>
                  {farmers.map((farmer) => (
                    <option key={farmer.id} value={farmer.id}>
                      {farmer.name} · {farmer.village}
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid gap-4 sm:grid-cols-3">
                <label className="flex flex-col gap-2 text-sm text-slate-300">
                  Shift
                  <select
                    name="shift"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-emerald-400 focus:ring"
                    defaultValue="Morning"
                  >
                    <option value="Morning">Morning</option>
                    <option value="Evening">Evening</option>
                  </select>
                </label>
                <label className="flex flex-col gap-2 text-sm text-slate-300">
                  Liters
                  <input
                    required
                    name="liters"
                    type="number"
                    min={1}
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-emerald-400 focus:ring"
                    placeholder="0"
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm text-slate-300">
                  Quality Grade
                  <select
                    name="quality"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-emerald-400 focus:ring"
                    defaultValue="A"
                  >
                    <option value="A">A</option>
                    <option value="B">B</option>
                    <option value="C">C</option>
                  </select>
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <label className="flex flex-col gap-2 text-sm text-slate-300">
                  Fat %
                  <input
                    required
                    name="fat"
                    type="number"
                    min={0}
                    step="0.1"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-emerald-400 focus:ring"
                    placeholder="4.0"
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm text-slate-300">
                  SNF %
                  <input
                    required
                    name="snf"
                    type="number"
                    min={0}
                    step="0.1"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-emerald-400 focus:ring"
                    placeholder="8.5"
                  />
                </label>
                <label className="flex flex-col gap-2 text-sm text-slate-300">
                  Temperature °C
                  <input
                    required
                    name="temperature"
                    type="number"
                    min={0}
                    step="0.1"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-emerald-400 focus:ring"
                    placeholder="6"
                  />
                </label>
              </div>

              <label className="flex flex-col gap-2 text-sm text-slate-300">
                Observations
                <textarea
                  name="remarks"
                  rows={3}
                  placeholder="Optional notes, quality alerts, etc."
                  className="rounded-2xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-emerald-400 focus:ring"
                />
              </label>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-lime-400 px-4 py-2 text-sm font-semibold text-emerald-900 shadow-lg shadow-lime-500/30 transition hover:bg-lime-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
              >
                Record Collection
              </button>
            </form>

            <div className="mt-8 rounded-3xl border border-slate-800/80 bg-slate-900/50 p-5">
              <h3 className="text-sm font-semibold uppercase tracking-[0.32em] text-emerald-400">
                Route Planner
              </h3>
              <p className="mt-2 text-sm text-slate-400">
                Schedule additional pickups to balance tank capacity.
              </p>
              <form
                onSubmit={handleRouteCreate}
                className="mt-4 grid gap-3 text-sm"
              >
                <label className="flex flex-col gap-2 text-slate-300">
                  Route name
                  <input
                    required
                    name="routeName"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-emerald-400 focus:ring"
                    placeholder="South belt"
                  />
                </label>
                <label className="flex flex-col gap-2 text-slate-300">
                  Driver
                  <input
                    required
                    name="driver"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-emerald-400 focus:ring"
                    placeholder="Driver name"
                  />
                </label>
                <label className="flex flex-col gap-2 text-slate-300">
                  Departure
                  <input
                    required
                    type="datetime-local"
                    name="departure"
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-emerald-400 focus:ring"
                  />
                </label>
                <label className="flex flex-col gap-2 text-slate-300">
                  Cans onboard
                  <input
                    required
                    name="cans"
                    type="number"
                    min={0}
                    className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white outline-none ring-emerald-400 focus:ring"
                    placeholder="42"
                  />
                </label>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-sky-400 px-4 py-2 text-sm font-semibold text-sky-950 shadow-lg shadow-sky-500/30 transition hover:bg-sky-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
                  >
                    Add Route
                  </button>
                </div>
              </form>
            </div>
          </article>
        </section>
      </main>
    </div>
  );
}

type MetricCardProps = {
  title: string;
  value: string;
  subtitle: string;
};

function MetricCard({ title, value, subtitle }: MetricCardProps) {
  return (
    <article className="rounded-3xl bg-slate-900/80 p-6 text-white shadow-2xl shadow-emerald-500/10 ring-1 ring-white/5">
      <p className="text-sm font-semibold uppercase tracking-[0.32em] text-slate-400">
        {title}
      </p>
      <p className="mt-4 text-3xl font-bold">{value}</p>
      <p className="mt-2 text-sm text-slate-400">{subtitle}</p>
    </article>
  );
}

type TrendDatum = {
  label: string;
  liters: number;
};

function TrendChart({ data }: { data: TrendDatum[] }) {
  if (!data.length) {
    return (
      <div className="mt-6 h-40 rounded-2xl border border-slate-800/70 bg-slate-900/40 p-4 text-center text-sm text-slate-500">
        No datapoints captured for the chosen window.
      </div>
    );
  }

  const max = Math.max(...data.map((datum) => datum.liters), 1);

  return (
    <div className="mt-6 flex h-40 items-end gap-3 rounded-2xl border border-slate-800/70 bg-slate-900/40 p-4">
      {data.map((datum) => (
        <div key={datum.label} className="flex flex-1 flex-col items-center">
          <div className="flex w-full flex-1 items-end">
            <div
              className="w-full rounded-t-full bg-gradient-to-t from-emerald-500 via-emerald-400 to-lime-300"
              style={{
                height: `${Math.max((datum.liters / max) * 100, 10)}%`,
              }}
            />
          </div>
          <p className="mt-3 text-xs text-slate-400">{datum.label}</p>
          <p className="mt-1 text-xs font-semibold text-emerald-200">
            {litersFormat.format(datum.liters)}
          </p>
        </div>
      ))}
    </div>
  );
}

type QualityRowProps = {
  label: string;
  liters: number;
  percentage: number;
  color: string;
};

function QualityRow({ label, liters, percentage, color }: QualityRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl bg-slate-900/60 px-3 py-2">
      <div className="flex items-center gap-3 text-sm text-slate-200">
        <span className={`h-2 w-2 rounded-full ${color}`} />
        {label}
      </div>
      <div className="text-xs text-slate-400">
        {litersFormat.format(liters)} · {percentageFormat.format(percentage)}%
      </div>
    </div>
  );
}
