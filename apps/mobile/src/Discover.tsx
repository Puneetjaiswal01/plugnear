import { randomUUID } from "expo-crypto";
import { useEffect, useState } from "react";
import { View, Text, Pressable, Linking, Platform } from "react-native";
import * as Location from "expo-location";
import { db } from "./client";
import { Button, Field, Card, s, palette } from "./ui";
import ChargerMap from "./ChargerMap";
import type { MapPoint } from "./map-types";
const indiaOverview = { lat: 22.9734, lon: 78.6569 };
import { type Charger, inr } from "@plugnear/core/domain";
import { earliestStart, sessionEstimate, indiaTime } from "./session-plan";
const connectors = ["All", "Type 2", "CCS2", "Bharat AC", "CHAdeMO"];
function entryConnector() {
  if (Platform.OS !== "web" || typeof window === "undefined") return "All";
  const value = new URLSearchParams(window.location.search).get("connector");
  return value && connectors.includes(value) ? value : "All";
}
export function Discover({ onHost }: { onHost?: () => void }) {
  const [point, setPoint] = useState<MapPoint | null>(null),
    [mapCenter, setMapCenter] = useState<MapPoint>(indiaOverview),
    [showUserLocation, setShowUserLocation] = useState(false),
    [mapError, setMapError] = useState(""),
    [items, setItems] = useState<Charger[]>([]),
    [connector, setConnector] = useState(entryConnector),
    [availableOnly, setAvailableOnly] = useState(false),
    [sort, setSort] = useState<"distance" | "price" | "power">("distance"),
    [radius, setRadius] = useState("10"),
    [maxPrice, setMaxPrice] = useState("30"),
    [minPower, setMinPower] = useState("0"),
    [selected, setSelected] = useState<Charger | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [start, setStart] = useState(() =>
      new Date(Date.now() + 5 * 60000).toISOString(),
    ),
    [hours, setHours] = useState("1"),
    [kwh, setKwh] = useState("5"),
    [message, setMessage] = useState(""),
    [slots, setSlots] = useState<{ starts_at: string; ends_at: string }[]>([]),
    [requestKey, setRequestKey] = useState<string | null>(null),
    [connection, setConnection] = useState("Not connected"),
    [updated, setUpdated] = useState("");
  async function locate() {
    setBusy(true);
    setError("");
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== "granted") {
        setShowUserLocation(false);
        throw Error(
          "Location permission is off. Move the map and choose Search this map area, or enable location in your browser/device settings.",
        );
      }
      setShowUserLocation(true);
      let timer: ReturnType<typeof setTimeout> | undefined;
      const p = await Promise.race([
        Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        }),
        new Promise<never>((_, reject) => {
          timer = setTimeout(
            () =>
              reject(
                new Error(
                  "Location took too long. Search a map area instead, or try GPS again.",
                ),
              ),
            15000,
          );
        }),
      ]).finally(() => {
        if (timer) clearTimeout(timer);
      });
      setPoint({ lat: p.coords.latitude, lon: p.coords.longitude });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    if (!point || !db) return;
    const client = db;
    let alive = true,
      sequence = 0;
    let pending: ReturnType<typeof setTimeout> | undefined;
    async function load() {
      const seq = ++sequence;
      setBusy(true);
      try {
        const km = Number(radius),
          price = Number(maxPrice),
          power = Number(minPower);
        if (
          !Number.isFinite(km) ||
          km < 1 ||
          km > 100 ||
          !Number.isFinite(price) ||
          price < 0 ||
          price > 100 ||
          !Number.isFinite(power) ||
          power < 0 ||
          power > 500
        )
          throw new Error(
            "Check radius (1–100 km), price (0–100) and power (0–500 kW).",
          );
        if (typeof navigator !== "undefined" && navigator.onLine === false)
          throw new Error(
            "You are offline. Live availability and requests need an internet connection.",
          );
        const { data, error } = await client.rpc("get_nearby_chargers", {
          p_lat: point!.lat,
          p_lon: point!.lon,
          p_radius_km: km,
          p_connector: connector === "All" ? null : connector,
          p_max_price: price,
          p_min_power: power,
          p_limit: 50,
        });
        if (error) throw error;
        if (alive && seq === sequence) {
          const next = data as Charger[];
          setItems(next);
          setSelected((old) =>
            old ? next.find((c) => c.id === old.id) || null : null,
          );
          setUpdated(new Date().toLocaleTimeString());
          setError("");
        }
      } catch (e) {
        if (alive && seq === sequence) {
          setError((e as Error).message);
          setItems([]);
          setSelected(null);
        }
      } finally {
        if (alive && seq === sequence) setBusy(false);
      }
    }
    const schedule = () => {
      if (pending) clearTimeout(pending);
      pending = setTimeout(() => void load(), 250);
    };
    void load();
    const channel = client
      .channel("nearby-charger-availability")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "chargers" },
        schedule,
      )
      .subscribe((status) => {
        if (alive) {
          setConnection(
            status === "SUBSCRIBED"
              ? "Live updates connected"
              : "Reconnecting · periodic refresh active",
          );
          if (status === "SUBSCRIBED") schedule();
        }
      });
    const interval = setInterval(() => void load(), 15000);
    if (typeof window !== "undefined") {
      window.addEventListener("online", schedule);
      window.addEventListener("focus", schedule);
      window.addEventListener("offline", schedule);
    }
    return () => {
      alive = false;
      clearInterval(interval);
      if (pending) clearTimeout(pending);
      void client.removeChannel(channel);
      if (typeof window !== "undefined") {
        window.removeEventListener("online", schedule);
        window.removeEventListener("focus", schedule);
        window.removeEventListener("offline", schedule);
      }
    };
  }, [point, connector, radius, maxPrice, minPower]);
  useEffect(() => {
    setSlots([]);
    setRequestKey(null);
    setMessage("");
    if (!selected || !db) return;
    let alive = true;
    void db
      .from("availability")
      .select("starts_at,ends_at")
      .eq("charger_id", selected.id)
      .gt("ends_at", new Date().toISOString())
      .order("starts_at")
      .then(({ data, error }) => {
        if (alive) {
          if (error) setError(error.message);
          else {
            const windows = data || [];
            setSlots(windows);
            const first = windows.find((slot) => {
              try {
                earliestStart(slot);
                return true;
              } catch {
                return false;
              }
            });
            if (first) setStart(earliestStart(first));
          }
        }
      });
    return () => {
      alive = false;
    };
  }, [selected?.id]);
  async function book() {
    if (!db || !selected) return;
    setBusy(true);
    setError("");
    try {
      if (typeof navigator !== "undefined" && navigator.onLine === false)
        throw new Error("Connect to the internet before requesting a charger.");
      if (selected.availability_status !== "available")
        throw new Error(
          "This charger is not available now. Refresh nearby chargers.",
        );
      const window = sessionEstimate(
        start,
        Number(hours),
        Number(kwh),
        selected.price_per_kwh,
        slots,
      );
      const key = requestKey || randomUUID();
      setRequestKey(key);
      const { error } = await db.rpc("reserve_charger", {
        p_charger: selected.id,
        p_start: window.starts_at,
        p_end: window.ends_at,
        p_kwh: Number(kwh),
        p_key: key,
      });
      if (error) throw error;
      setMessage(
        "Request sent. Your slot is reserved while the host reviews it. View progress in Bookings.",
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  let estimate: ReturnType<typeof sessionEstimate> | null = null;
  let planningError = "";
  if (selected && slots.length) {
    try {
      estimate = sessionEstimate(
        start,
        Number(hours),
        Number(kwh),
        selected.price_per_kwh,
        slots,
      );
    } catch (e) {
      planningError = (e as Error).message;
    }
  }
  // These controls only refine this fetched set; they do not promise network-wide coverage.
  const visibleItems = items
    .filter((c) => !availableOnly || c.availability_status === "available")
    .slice()
    .sort((a, b) => {
      const delta =
        sort === "price"
          ? a.price_per_kwh - b.price_per_kwh
          : sort === "power"
            ? b.power_kw - a.power_kw
            : (a.distance_km ?? Infinity) - (b.distance_km ?? Infinity);
      return (Number.isNaN(delta) ? 0 : delta) || a.id.localeCompare(b.id);
    });
  const visibleSelected =
    selected && visibleItems.some((c) => c.id === selected.id)
      ? selected
      : null;
  return (
    <>
      <View>
        <Text style={s.text}>YOUR NEXT STOP, SORTED</Text>
        <Text style={s.title}>{"Find a charger.\nPlan your next stop."}</Text>
        <Text style={s.text}>
          Search approved listings by connector, power and price. Availability
          depends on verified hosts.
        </Text>
      </View>
      <Button disabled={busy} onPress={() => void locate()}>
        {busy
          ? "Finding your next charge…"
          : point
            ? "Refresh my location"
            : "Find chargers near me"}
      </Button>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {connectors.map((c) => (
          <Pressable
            key={c}
            accessibilityRole="button"
            accessibilityState={{ selected: connector === c }}
            onPress={() => setConnector(c)}
            style={[
              s.pill,
              connector === c && { backgroundColor: palette.lime },
            ]}
          >
            <Text style={s.label}>{c}</Text>
          </Pressable>
        ))}
      </View>
      <View style={s.row}>
        <View style={{ flex: 1 }}>
          <Field
            label="Within (km)"
            keyboardType="numeric"
            value={radius}
            onChangeText={setRadius}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Field
            label="Max ₹/kWh"
            keyboardType="numeric"
            value={maxPrice}
            onChangeText={setMaxPrice}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Field
            label="Min kW"
            keyboardType="numeric"
            value={minPower}
            onChangeText={setMinPower}
          />
        </View>
      </View>
      <Text style={s.text}>
        {point
          ? "Blue marks the search location. Move the map to explore another area."
          : "Map starts with an India overview, not your GPS location. Move it to an area and search, or use the location button above."}
      </Text>
      <View style={{ gap: 10 }}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: availableOnly }}
          onPress={() => setAvailableOnly((value) => !value)}
          style={s.pill}
        >
          <Text style={s.label}>
            {availableOnly ? "☑" : "☐"} Available now only
          </Text>
        </Pressable>
        <Text style={s.label}>Sort search results</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {(
            [
              ["distance", "Nearest"],
              ["price", "Lowest rate"],
              ["power", "Highest power"],
            ] as const
          ).map(([value, label]) => (
            <Pressable
              key={value}
              accessibilityRole="button"
              accessibilityState={{ selected: sort === value }}
              onPress={() => setSort(value)}
              style={[
                s.pill,
                sort === value && { backgroundColor: palette.lime },
              ]}
            >
              <Text style={s.label}>{label}</Text>
            </Pressable>
          ))}
        </View>
        <Text style={s.text}>
          Refines up to 50 listings returned for this search. Available now is
          host/booking status, not a future slot guarantee.
        </Text>
      </View>
      <ChargerMap
        lat={point?.lat ?? indiaOverview.lat}
        lon={point?.lon ?? indiaOverview.lon}
        chargers={visibleItems}
        selectedId={visibleSelected?.id}
        showSearchLocation={!!point}
        showUserLocation={showUserLocation}
        onSelect={setSelected}
        onCenterChange={setMapCenter}
        onMapError={setMapError}
      />
      <Button
        quiet
        disabled={busy}
        onPress={() => {
          if (
            !Number.isFinite(mapCenter.lat) ||
            !Number.isFinite(mapCenter.lon) ||
            Math.abs(mapCenter.lat) > 90 ||
            Math.abs(mapCenter.lon) > 180
          ) {
            setError("Choose a map area within the supported coordinates.");
            return;
          }
          setError("");
          setPoint({ ...mapCenter });
        }}
      >
        Search this map area
      </Button>
      {!!mapError && (
        <Text accessibilityRole="alert" style={s.error}>
          {mapError}
        </Text>
      )}
      <Text style={s.text}>
        {connection}
        {updated ? ` · Checked ${updated}` : ""}. Green: available · amber: busy
        · grey: offline. Status reflects host settings and bookings, not live
        electrical telemetry.
      </Text>
      <Text style={s.h2}>
        {busy
          ? "Searching for chargers…"
          : error
            ? "Charger search unavailable"
            : point
              ? `${visibleItems.length} chargers nearby`
              : "Choose an area to search"}
      </Text>
      {point && !busy && !error && visibleItems.length === 0 && (
        <Card>
          <Text style={s.h2}>Room for a new connection.</Text>
          <Text style={s.text}>
            No approved chargers match these filters. Try another connector, a
            wider area or turn off Available now only. You have not made a
            booking or payment. Hosts across India can apply to list a charger.
          </Text>
          {Number(radius) < 100 && (
            <Button
              quiet
              onPress={() =>
                setRadius(
                  String(Math.min(100, Math.max(25, Number(radius) * 2))),
                )
              }
            >
              Search a wider area
            </Button>
          )}
          {onHost && (
            <Button quiet onPress={onHost}>
              I have a charger to share
            </Button>
          )}
          <Button
            quiet
            onPress={() =>
              void Linking.openURL(
                "https://www.plugnear.in/#pilot-enquiry",
              ).catch(() =>
                setError(
                  "Open www.plugnear.in and choose Charging enquiry to contact the team.",
                ),
              )
            }
          >
            Tell us where you need charging
          </Button>
        </Card>
      )}
      {visibleItems.map((c) => (
        <Pressable
          key={c.id}
          onPress={() => setSelected(c)}
          accessibilityRole="button"
        >
          <Card>
            <View style={s.row}>
              <Text style={s.h2}>{c.title}</Text>
              <Text style={s.label}>₹{c.price_per_kwh}/kWh</Text>
            </View>
            <Text style={s.text}>
              {c.connector} · {c.power_kw} kW · {c.distance_km?.toFixed(1)} km
              away (straight-line distance)
            </Text>
            <Text style={s.text}>{c.address}</Text>
            <Text style={s.label}>
              {c.availability_status || "Check availability"} · View charger →
            </Text>
          </Card>
        </Pressable>
      ))}
      {visibleSelected && (
        <Card>
          <Text style={s.h2}>{visibleSelected.title}</Text>
          <Text style={s.label}>CHARGER DETAILS</Text>
          <Text style={s.text}>
            {visibleSelected.connector} · {visibleSelected.power_kw} kW
            advertised · {inr(visibleSelected.price_per_kwh * 100)}/kWh
          </Text>
          <Text style={s.text}>{visibleSelected.address}</Text>
          <Text style={s.text}>
            Approved listing · host verification reviewed. This is not a
            guarantee of electrical safety or vehicle compatibility. No
            community reliability score is available.
          </Text>
          <Button
            quiet
            onPress={() =>
              void Linking.openURL(
                `https://www.google.com/maps/dir/?api=1&destination=${visibleSelected.latitude},${visibleSelected.longitude}&travelmode=driving`,
              ).catch(() =>
                setError(
                  "Directions could not open. Use the listed address in your navigation app.",
                ),
              )
            }
          >
            Get directions ↗
          </Button>
          <Text style={s.label}>Host availability</Text>
          {slots.map((a, i) => (
            <Button
              key={`${a.starts_at}-${i}`}
              quiet
              onPress={() => {
                try {
                  setStart(earliestStart(a));
                  setRequestKey(null);
                  setMessage("");
                  setError("");
                } catch (e) {
                  setError((e as Error).message);
                }
              }}
            >
              {`Start in window: ${indiaTime(a.starts_at)} – ${indiaTime(a.ends_at)} IST`}
            </Button>
          ))}
          {slots.length === 0 && (
            <Text style={s.text}>
              The host has not published an upcoming slot.
            </Text>
          )}
          <Text style={s.text}>
            Choose a host window above. All times below are India Standard Time
            (IST). The server rechecks the slot before reserving.
          </Text>
          <Field
            label="Session duration (hours)"
            value={hours}
            keyboardType="decimal-pad"
            onChangeText={(v) => {
              setHours(v);
              setRequestKey(null);
              setMessage("");
            }}
          />
          <Field
            label="Energy to reserve (kWh)"
            value={kwh}
            keyboardType="decimal-pad"
            onChangeText={(v) => {
              setKwh(v);
              setRequestKey(null);
              setMessage("");
            }}
          />
          {estimate && (
            <>
              <Text style={s.label}>
                {indiaTime(estimate.starts_at)} – {indiaTime(estimate.ends_at)}{" "}
                IST
              </Text>
              <Text style={s.text}>
                Estimate {inr(estimate.amount_paise)} = {kwh} kWh ×{" "}
                {inr(visibleSelected.price_per_kwh * 100)}/kWh. The server
                confirms the booking amount; this is not a metered bill.
              </Text>
              {Number(kwh) > Number(hours) * visibleSelected.power_kw && (
                <Text style={s.error}>
                  Your requested energy exceeds the advertised power × time.
                  Allow more time or reduce your energy estimate. Your vehicle’s
                  charging limit and losses may reduce delivery further.
                </Text>
              )}
            </>
          )}
          {!!planningError && (
            <Text accessibilityRole="alert" style={s.error}>
              {planningError}
            </Text>
          )}
          <Text style={s.text}>
            Before requesting: check your vehicle’s connector and charging
            limit, parking/site access and the host’s instructions. Do not
            travel or pay before the host accepts. UPI receipt is manually
            host-confirmed; refunds require manual resolution.
          </Text>
          <Button
            disabled={
              busy ||
              !!message ||
              !estimate ||
              slots.length === 0 ||
              visibleSelected.availability_status !== "available"
            }
            onPress={() => void book()}
          >
            Request this charger
          </Button>
          {!!message && <Text style={s.text}>{message}</Text>}
          <Button quiet onPress={() => setSelected(null)}>
            Close
          </Button>
        </Card>
      )}
      {!!error && (
        <Text accessibilityRole="alert" style={s.error}>
          {error}
        </Text>
      )}
    </>
  );
}
