import React, { useState, useEffect, useMemo } from "react";

const SAMPLE_GB_ITEMS = [
  {
    id: "gb-101",
    title: "Black Leather Wallet with Oyster Card",
    category: "Wallets & Bags",
    location: "London Underground - Victoria Line",
    city: "London",
    country: "gb",
    foundDate: "2026-11-24",
    organization: "Transport Partner",
    description: "Found near the ticket barrier. Contains transit card and receipts.",
  },
  {
    id: "gb-102",
    title: "Silver MacBook Air 13-inch in Grey Sleeve",
    category: "Electronics",
    location: "Manchester Piccadilly Station",
    city: "Manchester",
    country: "gb",
    foundDate: "2026-11-23",
    organization: "Rail Lost Property",
    description: "Laptop inside a dark grey felt sleeve with a USB-C charger.",
  },
  {
    id: "gb-103",
    title: "Bunch of Keys with Blue Car Fob",
    category: "Keys",
    location: "Edinburgh Waverley Concourse",
    city: "Edinburgh",
    country: "gb",
    foundDate: "2026-11-22",
    organization: "Station Concierge",
    description: "Three house keys on a metal ring with a blue fob.",
  },
  {
    id: "gb-104",
    title: "Burgundy Wool Beanie Hat",
    category: "Clothing",
    location: "Bristol Temple Meads",
    city: "Bristol",
    country: "gb",
    foundDate: "2026-11-21",
    organization: "Customer Service Desk",
    description: "Knit beanie left on a waiting room bench.",
  },
  {
    id: "gb-105",
    title: "Black Hard-Shell Carry-On Suitcase",
    category: "Wallets & Bags",
    location: "Birmingham New Street",
    city: "Birmingham",
    country: "gb",
    foundDate: "2026-11-20",
    organization: "Lost & Found Hub",
    description: "Four-wheel cabin bag with a small yellow luggage tag.",
  },
  {
    id: "gb-106",
    title: "Wireless Over-Ear Headphones (Matte Black)",
    category: "Electronics",
    location: "Leeds City Bus Station",
    city: "Leeds",
    country: "gb",
    foundDate: "2026-11-19",
    organization: "Transit Authority",
    description: "Found on an evening service; includes zippered carry case.",
  },
];

const MAX_ITEMS = 6;

export default function ILostGBSearchPage({ items = SAMPLE_GB_ITEMS }) {
  const getInitialCountry = () => {
    if (typeof window === "undefined") return "gb";
    const params = new URLSearchParams(window.location.search);
    return (params.get("country") || "gb").toLowerCase();
  };

  const [country, setCountry] = useState(getInitialCountry);
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedCity, setSelectedCity] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [activeItem, setActiveItem] = useState(null);
  const [claimEmail, setClaimEmail] = useState("");
  const [claimDetails, setClaimDetails] = useState("");
  const [claimSubmitted, setClaimSubmitted] = useState(false);

  const cappedItems = useMemo(() => items.slice(0, MAX_ITEMS), [items]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("country", country);
    window.history.replaceState({}, "", url.toString());
  }, [country]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(cappedItems.map((item) => item.category)));
    return ["All", ...unique];
  }, [cappedItems]);

  const cities = useMemo(() => {
    const unique = Array.from(new Set(cappedItems.map((item) => item.city)));
    return ["All", ...unique];
  }, [cappedItems]);

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const list = cappedItems.filter((item) => {
      const matchesCountry = country ? item.country === country : true;
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchesCity = selectedCity === "All" || item.city === selectedCity;
      const matchesQuery =
        !normalizedQuery ||
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.location.toLowerCase().includes(normalizedQuery) ||
        item.city.toLowerCase().includes(normalizedQuery) ||
        item.description.toLowerCase().includes(normalizedQuery);

      return matchesCountry && matchesCategory && matchesCity && matchesQuery;
    });

    return list
      .sort((a, b) => {
        if (sortBy === "newest") {
          return new Date(b.foundDate) - new Date(a.foundDate);
        }
        if (sortBy === "oldest") {
          return new Date(a.foundDate) - new Date(b.foundDate);
        }
        return a.title.localeCompare(b.title);
      })
      .slice(0, MAX_ITEMS);
  }, [cappedItems, country, selectedCategory, selectedCity, query, sortBy]);

  const handleOpenClaim = (item) => {
    setActiveItem(item);
    setClaimEmail("");
    setClaimDetails("");
    setClaimSubmitted(false);
  };

  const handleClaimSubmit = (e) => {
    e.preventDefault();
    setClaimSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-teal-600 text-lg font-bold text-white">
              i
            </span>
            <div>
              <h1 className="text-lg font-bold tracking-tight">
                iLost Search —{" "}
                {country === "gb" ? "United Kingdom (GB)" : country.toUpperCase()}
              </h1>
              <p className="text-xs text-slate-500">
                Search found items across partner locations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="country-select"
              className="text-xs font-medium text-slate-600"
            >
              Region:
            </label>
            <select
              id="country-select"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-700 focus:border-teal-600 focus:outline-none"
            >
              <option value="gb">United Kingdom (GB)</option>
              <option value="nl">Netherlands (NL)</option>
              <option value="de">Germany (DE)</option>
              <option value="us">United States (US)</option>
            </select>
          </div>
        </div>
      </header>

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-6">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="md:col-span-5">
              <label htmlFor="search-input" className="sr-only">
                Search lost items
              </label>
              <input
                id="search-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="What did you lose? (e.g., keys, wallet, laptop)"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <label htmlFor="city-select" className="sr-only">
                Filter by city
              </label>
              <select
                id="city-select"
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
              >
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city === "All" ? "All UK Cities" : city}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="category-select" className="sr-only">
                Filter by category
              </label>
              <select
                id="category-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === "All" ? "All Categories" : cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="sort-select" className="sr-only">
                Sort items
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="title">A–Z</option>
              </select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
            <span>
              Showing <strong>{filteredItems.length}</strong> of{" "}
              <strong>{MAX_ITEMS}</strong> featured items
            </span>
            {(query || selectedCategory !== "All" || selectedCity !== "All") && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setSelectedCategory("All");
                  setSelectedCity("All");
                }}
                className="font-medium text-teal-700 hover:underline"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {filteredItems.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
            <h2 className="text-base font-semibold text-slate-800">
              No matching found items
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Try clearing your filters or searching with broader keywords.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredItems.map((item) => (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div className="flex h-36 w-full flex-col items-center justify-center bg-slate-100 px-4 text-center">
                  <span className="text-xs font-semibold uppercase tracking-wider text-teal-700">
                    {item.category}
                  </span>
                  <span className="mt-1 text-xs text-slate-500">
                    Item ID: {item.id.toUpperCase()}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
                      {item.city}
                    </span>
                    <time dateTime={item.foundDate}>Found {item.foundDate}</time>
                  </div>

                  <h2 className="mt-2.5 text-base font-semibold text-slate-900">
                    {item.title}
                  </h2>

                  <p className="mt-1 text-xs font-medium text-teal-700">
                    {item.location}
                  </p>

                  <p className="mt-2 flex-1 text-sm text-slate-600">
                    {item.description}
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-xs text-slate-500">
                      {item.organization}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleOpenClaim(item)}
                      className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
                    >
                      This looks like mine
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {activeItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="claim-modal-title"
        >
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="claim-modal-title" className="text-lg font-bold">
                  Claim Found Item
                </h3>
                <p className="text-sm text-slate-600">{activeItem.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                className="rounded-md px-2 py-1 text-sm text-slate-500 hover:bg-slate-100"
                aria-label="Close modal"
              >
                ✕
              </button>
            </div>

            {claimSubmitted ? (
              <div className="mt-5 rounded-lg bg-teal-50 p-4 text-sm text-teal-900">
                <p className="font-semibold">Claim details recorded</p>
                <p className="mt-1">
                  We have noted your details for{" "}
                  <strong>{activeItem.title}</strong>. Connect this form to your
                  backend API to notify the holding organization.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveItem(null)}
                  className="mt-4 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleClaimSubmit} className="mt-4 space-y-4">
                <div>
                  <label
                    htmlFor="claim-email"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Your Email Address
                  </label>
                  <input
                    id="claim-email"
                    type="email"
                    required
                    value={claimEmail}
                    onChange={(e) => setClaimEmail(e.target.value)}
                    placeholder="you@example.co.uk"
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="claim-details"
                    className="block text-xs font-medium text-slate-700"
                  >
                    Identifying Details (serial number, marks, contents)
                  </label>
                  <textarea
                    id="claim-details"
                    rows={3}
                    required
                    value={claimDetails}
                    onChange={(e) => setClaimDetails(e.target.value)}
                    placeholder="Share unique details to help verify ownership..."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveItem(null)}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                  >
                    Submit Claim
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
