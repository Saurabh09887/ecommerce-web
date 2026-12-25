
"use client";

import { useState } from "react";
import Styles from "../../../css/adproduct.module.css";
import { useRouter } from "next/navigation";

export default function AddProductPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    title: "",
    price: "",
    oldPrice: "",
    discount: "",
    desc: "",
    category: "general",
    bullets: "",
    stock: "1",
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    setImageFile(file);

    if (file) {
      setPreviewUrl(URL.createObjectURL(file));
    } else {
      setPreviewUrl("");
    }
  };

  const uploadImage = async (): Promise<string> => {
    if (!imageFile) throw new Error("Please select an image");

    const fd = new FormData();
    fd.append("file", imageFile);

    const res = await fetch("/api/upload", {
      method: "POST",
      body: fd,
    });

    const text = await res.text();
    let data: any = {};

    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      throw new Error(`Image upload failed. Status: ${res.status}`);
    }

    if (!res.ok) {
      throw new Error(data?.error || "Image upload failed");
    }

    if (!data?.url) {
      throw new Error("Upload API did not return url");
    }

    return data.url as string;
  };

  const addProduct = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const price = Number(form.price);
      const oldPrice =
        form.oldPrice.trim() === "" ? 0 : Number(form.oldPrice);
      const discount =
        form.discount.trim() === "" ? 0 : Number(form.discount);
      const stock =
        form.stock.trim() === "" ? 1 : Number(form.stock);

      if (!form.price.trim() || !Number.isFinite(price) || price <= 0) {
        throw new Error("Please enter a valid Price");
      }

      if (
        !Number.isFinite(oldPrice) ||
        !Number.isFinite(discount) ||
        !Number.isFinite(stock)
      ) {
        throw new Error("Please enter valid numeric values");
      }

      const imageUrl = await uploadImage();

      const payload = {
        ...form,
        price,
        oldPrice,
        discount,
        stock,
        image: imageUrl,
        bullets: form.bullets
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
      };

      console.log("PRODUCT PAYLOAD:", payload);

      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const text = await res.text();
      let data: any = {};

      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        throw new Error(`Product save failed. Status: ${res.status}`);
      }

      if (!res.ok) {
        throw new Error(data.message || "Product save failed");
      }

      alert("✅ Product Added");
      router.push("/admin/product");
    } catch (err: any) {
      alert(err?.message || "Something went wrong");
      console.error(err);
    }
  };

  return (
    <>
      <div className={Styles.page}>
        <div className={Styles.card}>
          <h2 className={Styles.title}>Add Product</h2>

          <form onSubmit={addProduct} className={Styles.form}>
            <div className={Styles.field}>
              <label className={Styles.label}>Title</label>
              <input
                className={Styles.input}
                name="title"
                value={form.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className={Styles.row2}>
              <div className={Styles.field}>
                <label className={Styles.label}>Price</label>
                <input
                  className={Styles.input}
                  name="price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.price}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className={Styles.field}>
                <label className={Styles.label}>Old Price</label>
                <input
                  className={Styles.input}
                  name="oldPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.oldPrice}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className={Styles.row2}>
              <div className={Styles.field}>
                <label className={Styles.label}>Discount</label>
                <input
                  className={Styles.input}
                  name="discount"
                  type="number"
                  min="0"
                  value={form.discount}
                  onChange={handleChange}
                />
              </div>

              <div className={Styles.field}>
                <label className={Styles.label}>Stock</label>
                <input
                  className={Styles.input}
                  name="stock"
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className={Styles.field}>
              <label className={Styles.label}>Product Image</label>
              <input
                className={Styles.input}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                required
              />

              {previewUrl ? (
                <div style={{ marginTop: 10 }}>
                  <p style={{ fontSize: 12, opacity: 0.7, marginBottom: 6 }}>
                    Preview:
                  </p>
                  <img
                    src={previewUrl}
                    alt="preview"
                    style={{
                      width: 140,
                      height: 140,
                      objectFit: "cover",
                      borderRadius: 10,
                      border: "1px solid #ddd",
                    }}
                  />
                </div>
              ) : null}
            </div>

            <div className={Styles.field}>
              <label className={Styles.label}>Category</label>
              <input
                className={Styles.input}
                name="category"
                value={form.category}
                onChange={handleChange}
              />
            </div>

            <div className={Styles.field}>
              <label className={Styles.label}>Description</label>
              <textarea
                className={Styles.textarea}
                name="desc"
                value={form.desc}
                onChange={handleChange}
              />
            </div>

            <div className={Styles.field}>
              <label className={Styles.label}>
                Bullets (comma separated)
              </label>
              <input
                className={Styles.input}
                name="bullets"
                value={form.bullets}
                onChange={handleChange}
              />
            </div>

            <div className={Styles.actions}>
              <button
                type="button"
                className={Styles.secondaryBtn}
                onClick={() => router.back()}
              >
                Cancel
              </button>

              <button type="submit" className={Styles.primaryBtn}>
                Add Product
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
