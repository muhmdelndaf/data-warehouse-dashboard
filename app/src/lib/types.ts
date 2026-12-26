export type Monthly = { order_year: number; order_month: number; total_sales: number; total_orders: number; total_quantity: number };
export type Yearly = { order_year: number; total_sales: number; total_orders: number; purchasing_customers: number };
export type Customer = { customer_key: number; customer_number: string; customer_name: string; country: string | null; total_sales: number; total_orders: number };
export type Country = { country: string; total_customers: number };
export type Product = { product_key: number; product_number: string; product_name: string; category: string; subcategory: string; total_sales: number; total_quantity: number };
export type Category = { category: string; total_sales: number; total_quantity: number; total_orders: number };
export type Line = { product_line: string; total_sales: number; total_quantity: number };
export type Split = { gender: string; customers: number; total_sales: number };
export type Marital = { marital_status: string; customers: number; total_sales: number };
export type NewCustomers = { yr: number; new_customers: number };
export type Subcat = { category: string; subcategory: string; total_sales: number };

export type Dashboard = {
  meta: {
    generated_at: string;
    source_repo: string;
    order_date_range: { min_date: string | null; max_date: string | null };
    row_counts: Record<string, number>;
  };
  kpi: {
    total_sales: number; total_quantity: number; avg_price: number; total_orders: number;
    products_sold: number; purchasing_customers: number; total_customers: number;
    total_products: number; avg_order_value: number; revenue_per_customer: number;
  };
  monthly: Monthly[]; yearly: Yearly[]; top_customers: Customer[]; countries: Country[];
  top_products: Product[]; categories: Category[]; product_lines: Line[];
  gender: Split[]; marital: Marital[]; new_customers: NewCustomers[]; subcategories: Subcat[];
};
