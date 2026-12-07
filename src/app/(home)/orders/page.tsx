"use client";

import { useState } from "react";
import { EyeIcon, ReceiptIcon } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useOrder } from "@/hooks/useOrder";
import { formatINR } from "@/lib/utils";
import type { OrderHeader } from "@/types/order_types";

export default function OrdersHistoryPage() {
  const [selectedOrder, setSelectedOrder] = useState<OrderHeader | null>(null);

  const { data: orders = [], isLoading } = useOrder();

  return (
    <>
      <div className="space-y-6">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900">
            <ReceiptIcon size={26} weight="duotone" />
            Saved Orders
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View saved order headers and line-item details.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Order History ({orders.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="py-10 text-center text-sm text-slate-500">
                Loading saved orders...
              </div>
            ) : orders.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500">
                No orders saved yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order Number</TableHead>
                      <TableHead>Order Date &amp; Time</TableHead>
                      <TableHead>Created By</TableHead>
                      <TableHead className="text-center">Items</TableHead>
                      <TableHead className="text-right">Grand Total</TableHead>
                      <TableHead className="text-right">Details</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-mono font-semibold text-slate-900">
                          {order.orderNumber}
                        </TableCell>
                        <TableCell className="text-slate-600">
                          {new Date(order.orderDateTime).toLocaleString()}
                        </TableCell>
                        <TableCell className="text-slate-600">
                          {order.createdByUsername ?? "—"}
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant="secondary">
                            {order.items.reduce(
                              (sum, i) => sum + i.quantity,
                              0,
                            )}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right font-bold text-slate-900">
                          {formatINR(order.grandTotal)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-1.5"
                            onClick={() => setSelectedOrder(order)}>
                            <EyeIcon size={15} />
                            View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog
        open={selectedOrder !== null}
        onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-mono">
              {selectedOrder?.orderNumber}
            </DialogTitle>
            <DialogDescription>
              {selectedOrder
                ? `Placed on ${new Date(
                    selectedOrder.orderDateTime,
                  ).toLocaleString()}`
                : ""}
            </DialogDescription>
          </DialogHeader>

          {selectedOrder && (
            <div className="space-y-4">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead className="text-right">Unit Price</TableHead>
                    <TableHead className="text-center">Qty</TableHead>
                    <TableHead className="text-right">Line Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedOrder.items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">
                        {item.productName}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatINR(item.unitPrice)}
                      </TableCell>
                      <TableCell className="text-center">
                        {item.quantity}
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {formatINR(item.lineTotal)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-900">
                <span>Grand Total</span>
                <span>{formatINR(selectedOrder.grandTotal)}</span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
