import { createContext, useContext, useEffect, useState } from "react";

const CartCtx = createContext(null);
const KEY = "nl_cart_v1";

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
  });

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(items));
  }, [items]);

  const add = (dish) => {
    setItems((prev) => {
      const f = prev.find((i) => i.dish_id === dish.id);
      if (f) return prev.map((i) => i.dish_id === dish.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { dish_id: dish.id, name: dish.name, price: dish.price, qty: 1, image_url: dish.image_url }];
    });
  };
  const remove = (dish_id) => setItems((p) => p.filter((i) => i.dish_id !== dish_id));
  const setQty = (dish_id, qty) => setItems((p) => p.map((i) => i.dish_id === dish_id ? { ...i, qty: Math.max(1, qty) } : i));
  const clear = () => setItems([]);
  const total = items.reduce((s, i) => s + i.price * i.qty, 0);
  const count = items.reduce((s, i) => s + i.qty, 0);

  return (
    <CartCtx.Provider value={{ items, add, remove, setQty, clear, total, count }}>
      {children}
    </CartCtx.Provider>
  );
}

export const useCart = () => useContext(CartCtx);
