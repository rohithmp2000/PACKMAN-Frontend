"use client";

import Image from "next/image";
import { useState } from "react";
import {
  ImageIcon,
  MagnifyingGlassIcon,
  PackageIcon,
  PencilSimpleIcon,
  PlusIcon,
  TrashIcon,
  UploadSimpleIcon,
  XIcon,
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
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useCategory } from "@/hooks/useCategory";
import { useProduct, useProductMutations } from "@/hooks/useProduct";
import { fileToBase64, getImageUrl } from "@/lib/axios";
import { formatINR } from "@/lib/utils";
import { productSchema } from "@/schemas/product-schema";
import type { Product } from "@/types/product_types";

export default function ProductsPage() {
  const [filterCategoryId, setFilterCategoryId] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: categories = [] } = useCategory(false);

  const { data: products = [], isLoading } = useProduct({
    categoryId:
      filterCategoryId !== "all" ? Number(filterCategoryId) : undefined,
    search: searchTerm.trim() || undefined,
    activeOnly: false,
  });

  const { saveProduct, deleteProduct } = useProductMutations();

  const openCreate = () => {
    setEditing(null);
    setName("");
    setDescription("");
    setPrice("");
    setCategoryId(categories[0] ? String(categories[0].id) : "");
    setIsActive(true);
    setImageFile(null);
    setPreviewUrl(null);
    setRemoveImage(false);
    setErrors({});
    setDialogOpen(true);
  };

  const openEdit = (prod: Product) => {
    setEditing(prod);
    setName(prod.name);
    setDescription(prod.description ?? "");
    setPrice(prod.price.toFixed(2));
    setCategoryId(String(prod.categoryId));
    setIsActive(prod.isActive);
    setImageFile(null);
    setPreviewUrl(getImageUrl(prod.imageUrl));
    setRemoveImage(false);
    setErrors({});
    setDialogOpen(true);
  };

  const closeDialog = () => {
    setDialogOpen(false);
    setEditing(null);
    setImageFile(null);
    setPreviewUrl(null);
    setRemoveImage(false);
    setErrors({});
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;
    setImageFile(file);
    setRemoveImage(false);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleClearImage = () => {
    setImageFile(null);
    setPreviewUrl(null);
    setRemoveImage(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    const parsed = productSchema.safeParse({
      name,
      description,
      price,
      categoryId,
      isActive,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    let imageBase64: string | null = null;
    let imageFileName: string | null = null;
    if (imageFile) {
      imageBase64 = await fileToBase64(imageFile);
      imageFileName = imageFile.name;
    }

    saveProduct.mutate(
      {
        id: editing?.id,
        payload: {
          name: parsed.data.name,
          description: parsed.data.description ?? "",
          price: Number(parsed.data.price.toFixed(2)),
          categoryId: parsed.data.categoryId,
          isActive: parsed.data.isActive,
          removeImage: editing ? removeImage : false,
          imageBase64,
          imageFileName,
        },
      },
      {
        onSuccess: () => {
          toast.success(
            editing
              ? "Product updated successfully"
              : "Product created successfully"
          );
          closeDialog();
        },
      }
    );
  };

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900">
              <PackageIcon size={26} weight="duotone" />
              Product Master
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage products, pricing, linked categories, and product images.
            </p>
          </div>
          <Button
            onClick={openCreate}
            disabled={categories.length === 0}
            className="gap-2">
            <PlusIcon size={18} weight="bold" />
            Add Product
          </Button>
        </div>

        <Card>
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-base">
              All Products ({products.length})
            </CardTitle>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-64">
                <MagnifyingGlassIcon
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <Input
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>

              <Select
                value={filterCategoryId}
                onValueChange={(val) => setFilterCategoryId(val ?? "all")}>
                <SelectTrigger className="w-full sm:w-48">
                  <SelectValue placeholder="Filter by category">
                    {filterCategoryId === "all"
                      ? "All Categories"
                      : (categories.find(
                          (c) => String(c.id) === filterCategoryId,
                        )?.name ?? "All Categories")}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={String(cat.id)}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>

          <CardContent>
            {isLoading ? (
              <div className="py-10 text-center text-sm text-slate-500">
                Loading products...
              </div>
            ) : products.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500">
                No products found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-20">Image</TableHead>
                      <TableHead>Product Name</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead className="text-right">Price</TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((prod) => {
                      const imgUrl = getImageUrl(prod.imageUrl);
                      return (
                        <TableRow key={prod.id}>
                          <TableCell>
                            {imgUrl ? (
                              <Image
                                src={imgUrl}
                                alt={prod.name}
                                width={48}
                                height={48}
                                unoptimized
                                className="h-12 w-12 rounded-lg border border-slate-200 object-cover"
                              />
                            ) : (
                              <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                                <ImageIcon size={20} />
                              </div>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="font-medium text-slate-900">
                              {prod.name}
                            </div>
                            {prod.description && (
                              <div className="max-w-xs truncate text-xs text-slate-500">
                                {prod.description}
                              </div>
                            )}
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">
                              {prod.categoryName}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-semibold text-slate-900">
                            {formatINR(prod.price)}
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge
                              variant={prod.isActive ? "default" : "outline"}>
                              {prod.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => openEdit(prod)}
                                className="gap-1">
                                <PencilSimpleIcon size={15} />
                                Edit
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                className="gap-1 text-red-600 hover:bg-red-50 hover:text-red-700"
                                disabled={deleteProduct.isPending}
                                onClick={() => {
                                  if (
                                    window.confirm(
                                      `Delete product "${prod.name}"?`,
                                    )
                                  ) {
                                    deleteProduct.mutate(prod.id);
                                  }
                                }}>
                                <TrashIcon size={15} />
                                Delete
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Product" : "Add New Product"}
            </DialogTitle>
            <DialogDescription>
              {editing
                ? "Update product details, category, price, or image."
                : "Create a new product and link it to a category."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="prod-name">Product Name *</Label>
              <Input
                id="prod-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Iced Latte"
              />
              {errors.name && (
                <p className="text-xs text-red-600">{errors.name}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Category *</Label>
                <Select
                  value={categoryId}
                  onValueChange={(val) => setCategoryId(val ?? "")}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select category">
                      {categories.find((c) => String(c.id) === categoryId)
                        ?.name ?? "Select category"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat.id} value={String(cat.id)}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.categoryId && (
                  <p className="text-xs text-red-600">{errors.categoryId}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="prod-price">Price (₹) *</Label>
                <Input
                  id="prod-price"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                />
                {errors.price && (
                  <p className="text-xs text-red-600">{errors.price}</p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="prod-desc">Description</Label>
              <Textarea
                id="prod-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional short description"
                rows={2}
              />
              {errors.description && (
                <p className="text-xs text-red-600">{errors.description}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label>Product Image</Label>
              <div className="flex items-center gap-4">
                {previewUrl ? (
                  <div className="relative h-20 w-20 shrink-0">
                    <Image
                      src={previewUrl}
                      alt="Preview"
                      width={80}
                      height={80}
                      unoptimized
                      className="h-20 w-20 rounded-lg border border-slate-200 object-cover"
                    />
                    <button
                      type="button"
                      onClick={handleClearImage}
                      className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-white shadow hover:bg-red-700"
                      title="Remove image">
                      <XIcon size={12} weight="bold" />
                    </button>
                  </div>
                ) : (
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                    <ImageIcon size={24} />
                  </div>
                )}

                <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  <UploadSimpleIcon size={16} />
                  <span>{previewUrl ? "Change Image" : "Upload Image"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </label>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
              <div>
                <Label htmlFor="prod-active" className="cursor-pointer">
                  Active Status
                </Label>
                <p className="text-xs text-slate-500">
                  Available for selection on the ordering screen
                </p>
              </div>
              <Switch
                id="prod-active"
                checked={isActive}
                onCheckedChange={setIsActive}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog}>
                Cancel
              </Button>
              <Button type="submit" disabled={saveProduct.isPending}>
                {saveProduct.isPending
                  ? "Saving..."
                  : editing
                    ? "Save Changes"
                    : "Create Product"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
