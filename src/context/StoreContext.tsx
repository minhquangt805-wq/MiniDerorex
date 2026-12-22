"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { MAX_ORDER_LINE_QUANTITY, Product, PRODUCTS, getColorById } from "@/data/catalog";

import { orderPhoto } from "@/lib/productImages";

export interface CartItem {
  key: string;
  productId: string;
  variantId?: string;
  name: string;
  slug: string;
  image: string;
  imageIsReference?: boolean;
  imageFocus?: number[];
  basePrice: number;
  extraPrice: number;
  packagingLabel: string;
  colorId: string;
  colorName: string;
  colorHex: string;
  cardMessage: string;
  quantity: number;
  customBouquet?: {
    paperId: string;
    stems: Array<{ id: string; quantity: number }>;
    addonIds: string[];
  };
}

export interface SavedOrder {
  orderCode: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  shippingMethod: string;
  paymentMethod: string;
  paymentStatus: "awaiting_deposit" | "awaiting_transfer" | "cod_due" | "partially_paid" | "paid";
  amountPaid?: number;
  depositRequired: boolean;
  depositAmount: number;
  paymentDueNow: number;
  paymentDueOnDelivery: number;
  isGiftHidePrice: boolean;
  deliveryDate: string;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  items: CartItem[];
}

interface AddToCartPayload {
  product: Product;
  variantId?: string;
  variantName?: string;
  variantPrice?: number;
  colorId?: string;
  packagingLabel?: string;
  extraPrice?: number;
  cardMessage?: string;
  quantity?: number;
  openDrawer?: boolean;
}

interface AddCustomBouquetPayload {
  name: string;
  image: string;
  price: number;
  paperName: string;
  paperColorHex: string;
  recipeSummary: string;
  customBouquet: NonNullable<CartItem["customBouquet"]>;
  cardMessage?: string;
  quantity?: number;
  openDrawer?: boolean;
}

interface StoreContextValue {
  cart: CartItem[];
  wishlist: string[];
  orders: SavedOrder[];
  cartCount: number;
  cartSubtotal: number;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  quickViewProduct: Product | null;
  toastMessage: string | null;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
  addToCart: (payload: AddToCartPayload) => void;
  addCustomBouquetToCart: (payload: AddCustomBouquetPayload) => void;
  updateQuantity: (key: string, quantity: number) => void;
  updateCardMessage: (key: string, message: string) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  saveOrder: (order: SavedOrder) => void;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = "decorex_cart_v3";
const WISHLIST_STORAGE_KEY = "decorex_wishlist_v2";
const ORDERS_STORAGE_KEY = "decorex_orders_v2";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [orders, setOrders] = useState<SavedOrder[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem(CART_STORAGE_KEY);
      if (savedCart) {
        const items: unknown = JSON.parse(savedCart);
        if (Array.isArray(items)) {
          setCart(items.filter((item) =>
            item && typeof item.key === "string" &&
            Number.isInteger(item.quantity) && item.quantity > 0
          ).map((item) => {
            const product = PRODUCTS.find(p => p.id === item.productId);
            const variant = product?.variants.find(v => v.id === item.variantId);
            return {
              ...item,
              ...(product && variant ? { ...orderPhoto(product, variant), colorName: variant.name } : {}),
              quantity: Math.min(item.quantity, MAX_ORDER_LINE_QUANTITY),
            };
          }));
        }
      }
      const savedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
      const savedOrders = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (savedOrders) setOrders(JSON.parse(savedOrders));
    } catch {
      // Ignore storage read errors in restricted environments
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore quota errors
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore quota errors
    }
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore quota errors
    }
  }, [orders, hydrated]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const addToCart = useCallback(
    ({
      product,
      variantId,
      variantName,
      variantPrice,
      colorId,
      packagingLabel,
      extraPrice,
      cardMessage = "",
      quantity = 1,
      openDrawer = true,
    }: AddToCartPayload) => {
      if (!product.inStock || !Number.isInteger(quantity) || quantity < 1) return;
      const safeQuantity = Math.min(quantity, MAX_ORDER_LINE_QUANTITY);
      const selectedVariant =
        product.variants.find((variant) => variant.id === variantId) ||
        product.variants.find((variant) => variant.name === variantName) ||
        product.variants[0];
      const defaultVariant = selectedVariant;
      const chosenVariantId = selectedVariant?.id || variantId;
      const chosenVariantName =
        defaultVariant?.name || variantName || "Mẫu tiêu chuẩn";
      const chosenBasePrice =
        defaultVariant?.price ?? variantPrice ?? product.price;
      const chosenColorId = colorId || product.colors[0] || "kem-sua";
      const colorObj = getColorById(chosenColorId);
      const defaultPkg = product.packagingOptions[0] || {
        label: "Gói tiêu chuẩn DecoreX",
        extraPrice: 0,
      };
      const chosenPkgLabel = packagingLabel ?? defaultPkg.label;
      const chosenExtra = extraPrice ?? defaultPkg.extraPrice;
      const cleanMessage = cardMessage.trim();
      const key = `${product.id}__${chosenVariantId || chosenVariantName}__${chosenPkgLabel}__${cleanMessage}`;

      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key
              ? { ...item, ...orderPhoto(product, selectedVariant), colorName: chosenVariantName, quantity: Math.min(item.quantity + safeQuantity, MAX_ORDER_LINE_QUANTITY) }
              : item
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            variantId: chosenVariantId,
            name: product.name,
            slug: product.slug,
            ...orderPhoto(product, selectedVariant),
            basePrice: chosenBasePrice,
            extraPrice: chosenExtra,
            packagingLabel: chosenPkgLabel,
            colorId: chosenColorId,
            colorName: chosenVariantName,
            colorHex: colorObj?.hex || "#F5EFE6",
            cardMessage: cleanMessage,
            quantity: safeQuantity,
          },
        ];
      });

      showToast(`Đã thêm "${product.name}" vào giỏ hàng`);
      if (openDrawer) {
        setIsCartOpen(true);
      }
    },
    [showToast]
  );

  const addCustomBouquetToCart = useCallback(
    ({
      name,
      image,
      price,
      paperName,
      paperColorHex,
      recipeSummary,
      customBouquet,
      cardMessage = "",
      quantity = 1,
      openDrawer = true,
    }: AddCustomBouquetPayload) => {
      const cleanName = name.trim() || "Bó Hoa Len Tự Thiết Kế";
      const cleanMessage = cardMessage.trim();
      const safeQty = Math.max(1, Math.min(MAX_ORDER_LINE_QUANTITY, Math.round(quantity)));
      const key = `custom-bouquet__${Date.now()}__${Math.random().toString(36).slice(2, 6)}`;

      setCart((prev) => [
        ...prev,
        {
          key,
          productId: "custom-bouquet",
          name: cleanName,
          slug: "custom-bouquet",
          image,
          basePrice: price,
          extraPrice: 0,
          packagingLabel: recipeSummary,
          colorId: "custom",
          colorName: paperName,
          colorHex: paperColorHex,
          cardMessage: cleanMessage,
          quantity: safeQty,
          customBouquet,
        },
      ]);

      showToast(`Đã thêm "${cleanName}" vào giỏ hàng`);
      if (openDrawer) {
        setIsCartOpen(true);
      }
    },
    [showToast]
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    if (!Number.isInteger(quantity)) return;
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCart((prev) =>
      prev.map((item) => item.key === key
        ? { ...item, quantity: Math.min(quantity, MAX_ORDER_LINE_QUANTITY) }
        : item)
    );
  }, []);

  const updateCardMessage = useCallback((key: string, message: string) => {
    setCart((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, cardMessage: message } : item
      )
    );
  }, []);

  const removeFromCart = useCallback(
    (key: string) => {
      setCart((prev) => prev.filter((item) => item.key !== key));
      showToast("Đã xóa sản phẩm khỏi giỏ hàng");
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          showToast("Đã bỏ khỏi danh sách yêu thích");
          return prev.filter((id) => id !== productId);
        }
        showToast("Đã lưu vào danh sách yêu thích");
        return [...prev, productId];
      });
    },
    [showToast]
  );

  const saveOrder = useCallback((order: SavedOrder) => {
    setOrders((prev) => [order, ...prev]);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () =>
      cart.reduce(
        (sum, item) => sum + (item.basePrice + item.extraPrice) * item.quantity,
        0
      ),
    [cart]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      wishlist,
      orders,
      cartCount,
      cartSubtotal,
      isCartOpen,
      isSearchOpen,
      quickViewProduct,
      toastMessage,
      openCart: () => setIsCartOpen(true),
      closeCart: () => setIsCartOpen(false),
      openSearch: () => setIsSearchOpen(true),
      closeSearch: () => setIsSearchOpen(false),
      openQuickView: (product) => setQuickViewProduct(product),
      closeQuickView: () => setQuickViewProduct(null),
      addToCart,
      addCustomBouquetToCart,
      updateQuantity,
      updateCardMessage,
      removeFromCart,
      clearCart,
      toggleWishlist,
      saveOrder,
      showToast,
    }),
    [
      cart,
      wishlist,
      orders,
      cartCount,
      cartSubtotal,
      isCartOpen,
      isSearchOpen,
      quickViewProduct,
      toastMessage,
      addToCart,
      addCustomBouquetToCart,
      updateQuantity,
      updateCardMessage,
      removeFromCart,
      clearCart,
      toggleWishlist,
      saveOrder,
      showToast,
    ]
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
