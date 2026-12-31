'use client';

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isBefore,
  isSameDay,
  isWithinInterval,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";

function topicHref(topic, query, dateFrom, dateTo) {
  const params = new URLSearchParams();
  if (topic) params.set("topic", topic);
  if (query) params.set("query", query);
  if (dateFrom) params.set("dateFrom", dateFrom);
  if (dateTo) params.set("dateTo", dateTo);

  const search = params.toString();
  return search ? `/learning-journey?${search}` : "/learning-journey";
}

function buildJourneyUrl(topic, query, dateFrom, dateTo) {
  const params = new URLSearchParams();
  if (topic) params.set("topic", topic);
  if (query) params.set("query", query);
  if (dateFrom) params.set("dateFrom", dateFrom);
  if (dateTo) params.set("dateTo", dateTo);

  const search = params.toString();
  return search ? `/learning-journey?${search}` : "/learning-journey";
}

function CalendarMonth({ month, rangeFrom, rangeTo, onSelect }) {
  const monthStart = startOfMonth(month);
  const monthEnd = endOfMonth(month);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  const weekDays = ["M", "T", "W", "T", "F", "S", "S"];

  return (
    <div className="min-w-0 flex-1">
      <p className="mb-3 text-center text-sm font-semibold text-white">
        {format(month, "MMMM yyyy")}
      </p>
      <div className="grid grid-cols-7 text-center">
        {weekDays.map((day, index) => (
          <span key={`${day}-${index}`} className="pb-2 text-[10px] font-medium text-zinc-500">
            {day}
          </span>
        ))}
        {days.map((day) => {
          const outsideMonth = day.getMonth() !== month.getMonth();
          const selectedFrom = rangeFrom && isSameDay(day, parseISO(rangeFrom));
          const selectedTo = rangeTo && isSameDay(day, parseISO(rangeTo));
          const inRange = rangeFrom && rangeTo && isWithinInterval(day, {
            start: parseISO(rangeFrom),
            end: parseISO(rangeTo),
          });

          return (
            <button
              key={day.toISOString()}
              type="button"
              onClick={() => onSelect(format(day, "yyyy-MM-dd"))}
              className={`relative flex h-9 items-center justify-center text-xs transition ${
                outsideMonth ? "text-zinc-700" : "text-zinc-300"
              } ${inRange && !selectedFrom && !selectedTo ? "bg-cyan-500/10 text-cyan-200" : ""} ${
                selectedFrom || selectedTo
                  ? "rounded-full bg-cyan-500 font-semibold text-neutral-950"
                  : "hover:rounded-full hover:bg-zinc-800"
              }`}
              aria-label={format(day, "d MMMM yyyy")}
            >
              {format(day, "d")}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function JourneySearch({
  query = "",
  topic = "",
  topics = [],
  dateFrom = "",
  dateTo = "",
}) {
  const router = useRouter();
  const [searchFocused, setSearchFocused] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const topicStripRef = useRef(null);
  const activeTopicRef = useRef(null);
  const [rangeFrom, setRangeFrom] = useState(dateFrom);
  const [rangeTo, setRangeTo] = useState(dateTo);
  const [viewMonth, setViewMonth] = useState(() =>
    dateFrom ? startOfMonth(parseISO(dateFrom)) : startOfMonth(new Date())
  );

  useEffect(() => {
    setRangeFrom(dateFrom);
    setRangeTo(dateTo);
    if (dateFrom) setViewMonth(startOfMonth(parseISO(dateFrom)));
  }, [dateFrom, dateTo]);

  useEffect(() => {
    if (activeTopicRef.current) {
      activeTopicRef.current.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  }, [topic]);

  function selectDate(date) {
    if (!rangeFrom || (rangeFrom && rangeTo)) {
      setRangeFrom(date);
      setRangeTo("");
      return;
    }

    const start = parseISO(rangeFrom);
    const end = parseISO(date);

    if (isBefore(end, start)) {
      setRangeFrom(date);
      setRangeTo(rangeFrom);
      return;
    }

    setRangeTo(date);
  }

  function applyRange() {
    router.push(buildJourneyUrl(topic, query, rangeFrom, rangeTo));
    setCalendarOpen(false);
  }

  function clearRange() {
    setRangeFrom("");
    setRangeTo("");
    router.push(buildJourneyUrl(topic, query, "", ""));
    setCalendarOpen(false);
  }

  return (
    <div className="relative">
      <form
        action="/learning-journey"
        method="get"
        className="flex gap-2 sm:gap-3"
      >
        {topic && <input type="hidden" name="topic" value={topic} />}
        {rangeFrom && <input type="hidden" name="dateFrom" value={rangeFrom} />}
        {rangeTo && <input type="hidden" name="dateTo" value={rangeTo} />}

        <label className="relative flex-1">
          <span className="sr-only">Search learning journey</span>
          <input
            type="search"
            name="query"
            defaultValue={query}
            placeholder="Search by title or topic"
            onFocus={() => setSearchFocused(true)}
            onBlur={(event) => {
              if (!event.currentTarget.closest("form")?.contains(event.relatedTarget)) {
                setSearchFocused(false);
              }
            }}
            className="h-11 w-full min-w-0 rounded-md border border-zinc-700 bg-neutral-950 px-3 pr-3 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 sm:px-4 sm:pr-10"
          />
        </label>

        <button
          type="button"
          onClick={() => setCalendarOpen((open) => !open)}
          aria-expanded={calendarOpen}
          className={`h-11 shrink-0 rounded-md border px-3 text-sm transition ${
            dateFrom || dateTo
              ? "border-cyan-500 bg-cyan-500/15 text-cyan-300"
              : "border-zinc-700 text-zinc-300 hover:border-zinc-500"
          }`}
        >
          {rangeFrom && rangeTo
            ? `${format(parseISO(rangeFrom), "d MMM")} – ${format(parseISO(rangeTo), "d MMM")}`
            : "Date"}
        </button>

        {(query || topic || dateFrom || dateTo) && (
          <Link
            href="/learning-journey"
            className="flex h-11 shrink-0 items-center justify-center rounded-md border border-zinc-700 px-2 text-sm text-zinc-300 transition hover:border-zinc-500 hover:text-white sm:px-4"
          >
            Clear
          </Link>
        )}
      </form>

      {calendarOpen && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 rounded-md border border-zinc-800 bg-neutral-950 p-3 shadow-2xl sm:left-auto sm:w-[680px]">
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setViewMonth((month) => subMonths(month, 1))}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-800 text-zinc-300 hover:border-zinc-600"
              aria-label="Previous month"
            >
              ←
            </button>
            <div className="text-center text-xs text-zinc-400">
              {rangeFrom || rangeTo
                ? `${rangeFrom ? format(parseISO(rangeFrom), "d MMM") : "Start"} — ${rangeTo ? format(parseISO(rangeTo), "d MMM") : "End"}`
                : "Select check-in and check-out dates"}
            </div>
            <button
              type="button"
              onClick={() => setViewMonth((month) => addMonths(month, 1))}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-800 text-zinc-300 hover:border-zinc-600"
              aria-label="Next month"
            >
              →
            </button>
          </div>

          <div className="flex gap-4">
            <CalendarMonth
              month={viewMonth}
              rangeFrom={rangeFrom}
              rangeTo={rangeTo}
              onSelect={selectDate}
            />
            <div className="hidden sm:block sm:flex-1">
              <CalendarMonth
                month={addMonths(viewMonth, 1)}
                rangeFrom={rangeFrom}
                rangeTo={rangeTo}
                onSelect={selectDate}
              />
            </div>
          </div>

          <div className="mt-3 flex justify-end gap-2 border-t border-zinc-800 pt-3">
            <button
              type="button"
              onClick={clearRange}
              className="h-9 rounded-md border border-zinc-700 px-3 text-sm text-zinc-300 hover:border-zinc-500"
            >
              Clear
            </button>
            <button
              type="button"
              disabled={!rangeFrom || !rangeTo}
              onClick={applyRange}
              className="h-9 rounded-md border border-cyan-500 bg-cyan-500/15 px-3 text-sm font-medium text-cyan-300 disabled:pointer-events-none disabled:border-zinc-800 disabled:text-zinc-600"
            >
              Apply
            </button>
          </div>
        </div>
      )}

      {searchFocused && topics.length > 0 && (
        <div
          ref={topicStripRef}
          className="absolute left-0 right-0 top-full z-50 mt-2 max-h-44 overflow-y-auto rounded-md border border-zinc-800 bg-neutral-950 p-2 shadow-xl scrollbar-thin"
          aria-label="Filter by topic"
        >
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
          <Link
            href={topicHref("", query, dateFrom, dateTo)}
            ref={!topic ? activeTopicRef : undefined}
            className={`min-w-0 h-8 truncate rounded-md border px-2 py-1.5 text-center text-xs font-medium transition sm:px-3 ${
              !topic
                ? "border-cyan-500 bg-cyan-500/15 text-cyan-300"
                : "border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-white"
            }`}
          >
            All topics
          </Link>
          {topics.map((topicName) => (
            <Link
              key={topicName}
              ref={topic.toLowerCase() === topicName.toLowerCase() ? activeTopicRef : undefined}
              href={topicHref(topicName, query, dateFrom, dateTo)}
              onMouseDown={(event) => event.preventDefault()}
              className={`min-w-0 h-8 truncate rounded-md border px-2 py-1.5 text-center text-xs font-medium transition sm:px-3 ${
                topic.toLowerCase() === topicName.toLowerCase()
                  ? "border-cyan-500 bg-cyan-500/15 text-cyan-300"
                  : "border-zinc-700 text-zinc-400 hover:border-zinc-500 hover:text-white"
              }`}
            >
              {topicName}
            </Link>
          ))}
          </div>
        </div>
      )}
    </div>
  );
}
