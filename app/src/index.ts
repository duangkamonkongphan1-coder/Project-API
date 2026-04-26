import { Elysia, t } from "elysia";
import { staticPlugin } from "@elysiajs/static";
import { cors } from "@elysiajs/cors";
import { pool, initDB } from "./db";

// Initialize Database on startup
initDB();

const app = new Elysia()
  .use(cors())
  .use(staticPlugin({ assets: "public", prefix: "/" }))
  .get("/", () => Bun.file("public/index.html"))
  
  // API Routes
  .group("/api", (app) => 
    app
      // Get all products
      .get("/products", async () => {
        try {
          const [rows] = await pool.query("SELECT * FROM products ORDER BY id DESC");
          return { success: true, data: rows };
        } catch (error: any) {
          return { success: false, message: error.message };
        }
      })
      
      // Get a single product
      .get("/products/:id", async ({ params: { id } }) => {
        try {
          const [rows] = await pool.query("SELECT * FROM products WHERE id = ?", [id]);
          const products = rows as any[];
          if (products.length === 0) return { success: false, message: "Product not found" };
          return { success: true, data: products[0] };
        } catch (error: any) {
          return { success: false, message: error.message };
        }
      })
      
      // Create product
      .post("/products", async ({ body }) => {
        try {
          const { name, description, price, stock } = body as any;
          const [result] = await pool.query(
            "INSERT INTO products (name, description, price, stock) VALUES (?, ?, ?, ?)",
            [name, description || "", price || 0, stock || 0]
          );
          const insertId = (result as any).insertId;
          const [newProduct] = await pool.query("SELECT * FROM products WHERE id = ?", [insertId]);
          return { success: true, message: "Product created successfully", data: (newProduct as any)[0] };
        } catch (error: any) {
          return { success: false, message: error.message };
        }
      }, {
        body: t.Object({
          name: t.String(),
          description: t.Optional(t.String()),
          price: t.Numeric(),
          stock: t.Numeric()
        })
      })
      
      // Update product
      .put("/products/:id", async ({ params: { id }, body }) => {
        try {
          const { name, description, price, stock } = body as any;
          const [result] = await pool.query(
            "UPDATE products SET name = ?, description = ?, price = ?, stock = ? WHERE id = ?",
            [name, description || "", price || 0, stock || 0, id]
          );
          
          if ((result as any).affectedRows === 0) {
            return { success: false, message: "Product not found" };
          }
          
          const [updatedProduct] = await pool.query("SELECT * FROM products WHERE id = ?", [id]);
          return { success: true, message: "Product updated successfully", data: (updatedProduct as any)[0] };
        } catch (error: any) {
          return { success: false, message: error.message };
        }
      }, {
        body: t.Object({
          name: t.String(),
          description: t.Optional(t.String()),
          price: t.Numeric(),
          stock: t.Numeric()
        })
      })
      
      // Delete product
      .delete("/products/:id", async ({ params: { id } }) => {
        try {
          const [result] = await pool.query("DELETE FROM products WHERE id = ?", [id]);
          if ((result as any).affectedRows === 0) {
            return { success: false, message: "Product not found" };
          }
          return { success: true, message: "Product deleted successfully" };
        } catch (error: any) {
          return { success: false, message: error.message };
        }
      })
  )
  .listen(3000);

console.log(
  `🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`
);
