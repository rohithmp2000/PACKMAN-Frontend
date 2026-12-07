export const apiEndpoints = {
  // Auth
  AuthLogin: "/api/auth/login",
  AuthMe: "/api/auth/me",

  // Categories
  CategorySelect: "/api/categories",
  CategoryCreate: "/api/categories",
  CategoryUpdate: (id: number) => `/api/categories/${id}`,
  CategoryDelete: (id: number) => `/api/categories/${id}`,

  // Products
  ProductSelect: "/api/products",
  ProductCreate: "/api/products",
  ProductUpdate: (id: number) => `/api/products/${id}`,
  ProductDelete: (id: number) => `/api/products/${id}`,

  // Orders
  OrderSelect: "/api/orders",
  OrderById: (id: number) => `/api/orders/${id}`,
  OrderCreate: "/api/orders",
} as const;
