
export type CartItem = {
  _id: string;
  title: string;
  price: number;
  oldPrice?: number;
  discount?: string;
  image?: string;
  desc?: string;
  category?: string;
  qty: number;
};

const KEY = "cart_v1";

const getId = (p: any): string => {
  const pid = p?._id || p?.id || p?.productId;
  return pid ? String(pid) : "";
};

export const getCart = (): CartItem[] => {
  if (typeof window === "undefined") return [];

  try {
    const raw = localStorage.getItem(KEY);
    const arr = raw ? JSON.parse(raw) : [];

    if (!Array.isArray(arr)) return [];

    return arr
      .map((x: any) => ({
        _id: String(x?._id || ""),
        title: String(x?.title || ""),
        price: Number(x?.price || 0),
        oldPrice: x?.oldPrice ? Number(x.oldPrice) : undefined,
        discount: x?.discount,
        image: x?.image,
        desc: x?.desc,
        category: x?.category,
        qty: Number(x?.qty || 1),
      }))
      .filter((x: CartItem) => !!x._id);
  } catch {
    return [];
  }
};

export const setCart = (items: CartItem[]) => {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(items));
};

export const clearCart = () => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(KEY);
};

export const addToCart = (p: any) => {
  const cart = getCart();

  const pid = getId(p);

  if (!pid) {
    console.error("addToCart: Missing product id", p);
    throw new Error("Product id missing. Please reload and try again.");
  }

  const item: CartItem = {
    _id: pid,
    title: p?.title || "Product",
    price: Number(p?.price || 0),
    oldPrice: p?.oldPrice ? Number(p.oldPrice) : undefined,
    discount: p?.discount,
    image: p?.image,
    desc: p?.desc,
    category: p?.category,
    qty: 1,
  };

  const exists = cart.find((x) => String(x._id) === pid);

  const next = exists
    ? cart.map((x) =>
        String(x._id) === pid
          ? { ...x, qty: Number(x.qty || 1) + 1 }
          : x
      )
    : [...cart, item];

  setCart(next);
  return next;
};

export const updateQty = (_id: string, qty: number) => {
  const cart = getCart();
  const id = String(_id || "");
  const q = Number(qty);

  const next =
    q <= 0
      ? cart.filter((x) => String(x._id) !== id)
      : cart.map((x) =>
          String(x._id) === id ? { ...x, qty: q } : x
        );

  setCart(next);
  return next;
};

export const cartTotal = (items: CartItem[]) => {
  return items.reduce(
    (sum, x) => sum + Number(x.price || 0) * Number(x.qty || 1),
    0
  );
};
