"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  CheckCircleIcon,
  FloppyDiskIcon,
  ImageIcon,
  MagnifyingGlassIcon,
  MinusIcon,
  PackageIcon,
  PlusIcon,
  ShoppingCartSimpleIcon,
  SquaresFourIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useCategory } from "@/hooks/useCategory";
import { useOrderMutations } from "@/hooks/useOrder";
import { useProduct } from "@/hooks/useProduct";
import { getImageUrl } from "@/lib/axios";
import { cn, formatINR } from "@/lib/utils";
import { createOrderSchema } from "@/schemas/order-schema";
import type { CartItem, OrderHeader } from "@/types/order_types";
import type { Product } from "@/types/product_types";

export default function OrderScreenPage() {
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(
    null,
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [savedOrder, setSavedOrder] = useState<OrderHeader | null>(null);

  const { data: categories = [], isLoading: loadingCategories } =
    useCategory(true);

  const { data: products = [], isLoading: loadingProducts } = useProduct({
    categoryId: selectedCategoryId ?? undefined,
    search: searchTerm.trim() || undefined,
    activeOnly: true,
  });

  const { createOrder } = useOrderMutations({
    onSuccess: (order) => {
      setCart([]);
      setSavedOrder(order);
    },
  });

  const cartQtyMap = useMemo(() => {
    const map = new Map<number, number>();
    for (const item of cart) {
      map.set(item.product.id, item.quantity);
    }
    return map;
  }, [cart]);

  const subtotal = useMemo(
    () =>
      cart.reduce(
        (sum, item) =>
          sum + Number((item.product.price * item.quantity).toFixed(2)),
        0,
      ),
    [cart],
  );

  const totalItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.product.id === productId
            ? { ...i, quantity: i.quantity + delta }
            : i,
        )
        .filter((i) => i.quantity > 0),
    );
  };

  const removeFromCart = (productId: number) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const handleSaveOrder = () => {
    const payload = {
      items: cart.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
      })),
    };

    const parsed = createOrderSchema.safeParse(payload);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Cart is invalid.");
      return;
    }

    createOrder.mutate(parsed.data.items);
  };

  return (
    <>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* LEFT SIDE: Categories */}
        <Card className="flex flex-col lg:col-span-3 lg:h-[calc(100vh-7rem)]">
          <CardHeader className="shrink-0 pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <SquaresFourIcon size={20} weight="duotone" />
              Categories
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 space-y-2 overflow-y-auto">
            <button
              type="button"
              onClick={() => setSelectedCategoryId(null)}
              className={cn(
                "flex w-full items-center justify-between rounded-xl border p-2.5 text-left transition-all",
                selectedCategoryId === null
                  ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                  : "border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50",
              )}>
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "flex h-11 w-11 items-center justify-center rounded-lg",
                    selectedCategoryId === null
                      ? "bg-white/15 text-white"
                      : "bg-slate-100 text-slate-600",
                  )}>
                  <SquaresFourIcon size={22} />
                </div>
                <div>
                  <div className="text-sm font-semibold">All Categories</div>
                  <div
                    className={cn(
                      "text-xs",
                      selectedCategoryId === null
                        ? "text-slate-300"
                        : "text-slate-500",
                    )}>
                    Browse full catalog
                  </div>
                </div>
              </div>
            </button>

            {loadingCategories ? (
              <div className="py-6 text-center text-xs text-slate-500">
                Loading categories...
              </div>
            ) : (
              categories.map((cat) => {
                const isSelected = selectedCategoryId === cat.id;
                const imgUrl = getImageUrl(cat.imageUrl);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategoryId(cat.id)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl border p-2.5 text-left transition-all",
                      isSelected
                        ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                        : "border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50",
                    )}>
                    <div className="flex items-center gap-3 overflow-hidden">
                      {imgUrl ? (
                        <Image
                          src={imgUrl}
                          alt={cat.name}
                          width={44}
                          height={44}
                          unoptimized
                          className="h-11 w-11 shrink-0 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-400">
                          <ImageIcon size={20} />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold">
                          {cat.name}
                        </div>
                        <div
                          className={cn(
                            "text-xs",
                            isSelected ? "text-slate-300" : "text-slate-500",
                          )}>
                          {cat.productCount}{" "}
                          {cat.productCount === 1 ? "product" : "products"}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* CENTER: Products Grid */}
        <Card className="flex flex-col lg:col-span-5 lg:h-[calc(100vh-7rem)]">
          <CardHeader className="shrink-0 space-y-3 pb-3">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <PackageIcon size={20} weight="duotone" />
                Products
                <Badge variant="secondary">{products.length}</Badge>
              </CardTitle>
            </div>
            <div className="relative">
              <MagnifyingGlassIcon
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <Input
                placeholder="Search products by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-9"
              />
            </div>
          </CardHeader>

          <CardContent className="flex-1 overflow-y-auto">
            {loadingProducts ? (
              <div className="py-12 text-center text-sm text-slate-500">
                Loading products...
              </div>
            ) : products.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-500">
                No active products found in this category.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {products.map((product) => {
                  const imgUrl = getImageUrl(product.imageUrl);
                  const qtyInCart = cartQtyMap.get(product.id) ?? 0;

                  return (
                    <div
                      key={product.id}
                      className={cn(
                        "flex flex-col justify-between overflow-hidden rounded-xl border bg-white transition-all",
                        qtyInCart > 0
                          ? "border-slate-900 ring-1 ring-slate-900"
                          : "border-slate-200 hover:border-slate-300",
                      )}>
                      <div>
                        <div className="relative aspect-[4/3] w-full bg-slate-100">
                          {imgUrl ? (
                            <Image
                              src={imgUrl}
                              alt={product.name}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-slate-300">
                              <ImageIcon size={36} />
                            </div>
                          )}
                          <Badge
                            variant="secondary"
                            className="absolute left-2 top-2 bg-white/90 text-[11px] backdrop-blur">
                            {product.categoryName}
                          </Badge>
                        </div>

                        <div className="p-3">
                          <div className="font-semibold text-slate-900">
                            {product.name}
                          </div>
                          {product.description && (
                            <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                              {product.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-100 px-3 py-2.5">
                        <span className="text-base font-bold text-slate-900">
                          {formatINR(product.price)}
                        </span>

                        {qtyInCart === 0 ? (
                          <Button
                            size="sm"
                            onClick={() => addToCart(product)}
                            className="gap-1.5">
                            <PlusIcon size={15} weight="bold" />
                            Add
                          </Button>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <Button
                              size="icon"
                              variant="outline"
                              className="h-8 w-8"
                              onClick={() => updateQuantity(product.id, -1)}
                              aria-label="Decrease quantity">
                              <MinusIcon size={14} weight="bold" />
                            </Button>
                            <span className="w-7 text-center text-sm font-semibold">
                              {qtyInCart}
                            </span>
                            <Button
                              size="icon"
                              variant="outline"
                              className="h-8 w-8"
                              onClick={() => updateQuantity(product.id, 1)}
                              aria-label="Increase quantity">
                              <PlusIcon size={14} weight="bold" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* RIGHT SIDE: Shopping Cart */}
        <Card className="flex flex-col lg:col-span-4 lg:h-[calc(100vh-7rem)]">
          <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <ShoppingCartSimpleIcon size={20} weight="duotone" />
              Shopping Cart
              {totalItems > 0 && <Badge>{totalItems}</Badge>}
            </CardTitle>
            {cart.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
                onClick={() => setCart([])}>
                Clear Cart
              </Button>
            )}
          </CardHeader>

          <CardContent className="flex flex-1 flex-col justify-between gap-4 overflow-y-auto pt-4">
            {cart.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
                <ShoppingCartSimpleIcon
                  size={44}
                  weight="duotone"
                  className="mb-2 text-slate-300"
                />
                <p className="text-sm font-medium text-slate-600">
                  Your cart is empty
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Select a category and add products to start an order.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {cart.map((item) => {
                  const lineTotal = item.product.price * item.quantity;
                  return (
                    <div
                      key={item.product.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-semibold text-slate-900">
                          {item.product.name}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500">
                          {formatINR(item.product.price)} each
                        </div>

                        <div className="mt-2 flex items-center gap-1.5">
                          <Button
                            size="icon"
                            variant="outline"
                            className="h-7 w-7 bg-white"
                            onClick={() => updateQuantity(item.product.id, -1)}
                            aria-label="Decrease quantity">
                            <MinusIcon size={12} weight="bold" />
                          </Button>
                          <span className="w-7 text-center text-sm font-semibold">
                            {item.quantity}
                          </span>
                          <Button
                            size="icon"
                            variant="outline"
                            className="h-7 w-7 bg-white"
                            onClick={() => updateQuantity(item.product.id, 1)}
                            aria-label="Increase quantity">
                            <PlusIcon size={12} weight="bold" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="ml-1 h-7 w-7 text-red-500 hover:bg-red-50 hover:text-red-700"
                            onClick={() => removeFromCart(item.product.id)}
                            aria-label="Remove item">
                            <TrashIcon size={14} />
                          </Button>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-sm font-bold text-slate-900">
                          {formatINR(lineTotal)}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {item.quantity} × {formatINR(item.product.price)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="space-y-3 border-t border-slate-200 pt-4">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold text-slate-900">
                  <span>Grand Total</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
              </div>

              <Button
                className="w-full gap-2"
                size="lg"
                disabled={cart.length === 0 || createOrder.isPending}
                onClick={handleSaveOrder}>
                <FloppyDiskIcon size={18} weight="bold" />
                {createOrder.isPending ? "Saving Order..." : "Save Order"}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Order Confirmation Modal */}
      <Dialog
        open={savedOrder !== null}
        onOpenChange={(open) => !open && setSavedOrder(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-emerald-700">
              <CheckCircleIcon size={24} weight="fill" />
              Order Saved Successfully
            </DialogTitle>
            <DialogDescription>
              Order header and item details have been recorded in the database.
            </DialogDescription>
          </DialogHeader>

          {savedOrder && (
            <div className="space-y-4">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Order Number</span>
                  <span className="font-mono font-semibold text-slate-900">
                    {savedOrder.orderNumber}
                  </span>
                </div>
                <div className="mt-1 flex justify-between">
                  <span className="text-slate-500">Date &amp; Time</span>
                  <span className="text-slate-800">
                    {new Date(savedOrder.orderDateTime).toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="max-h-60 space-y-2 overflow-y-auto">
                {savedOrder.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between border-b border-slate-100 pb-2 text-sm">
                    <div>
                      <div className="font-medium text-slate-900">
                        {item.productName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {item.quantity} × {formatINR(item.unitPrice)}
                      </div>
                    </div>
                    <div className="font-semibold text-slate-900">
                      {formatINR(item.lineTotal)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-900">
                <span>Grand Total</span>
                <span>{formatINR(savedOrder.grandTotal)}</span>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button onClick={() => setSavedOrder(null)} className="w-full">
              Start New Order
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
