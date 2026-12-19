import { createContext, useContext, useEffect, useState } from "react";
import { api } from "./api";

const StoresCtx = createContext({ stores: [], settings: {} });

export function StoresProvider({ children }) {
  const [stores, setStores] = useState([]);
  const [settings, setSettings] = useState({ delivery_fee: 15, whatsapp_country: "+52" });

  useEffect(() => {
    Promise.all([api.get("/stores"), api.get("/settings/public")])
      .then(([s, st]) => { setStores(s.data || []); setSettings(st.data || {}); })
      .catch(() => {});
  }, []);

  return <StoresCtx.Provider value={{ stores, settings }}>{children}</StoresCtx.Provider>;
}

export const useStores = () => useContext(StoresCtx);

export const STORE_COLORS = {
  local1: "bg-leonel-blue text-white",
  local2: "bg-leonel-red text-white",
};

export const STORE_DOTS = {
  local1: "bg-leonel-blue",
  local2: "bg-leonel-red",
};

export function StoreLabel({ stores, store_id, withDot = true }) {
  const s = stores.find((x) => x.id === store_id);
  if (!s) return null;
  return (
    <span className="inline-flex items-center gap-1.5 text-xs">
      {withDot && <span className={`w-2 h-2 rounded-full ${STORE_DOTS[store_id] || "bg-leonel-slate"}`} />}
      <span className="text-leonel-slate">{s.location}</span>
    </span>
  );
}
