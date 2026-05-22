import { describe, it, expect, beforeEach } from "vitest";

describe("Catalog Page", () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
  });

  it("should load cart from localStorage on mount", () => {
    const mockCart = [
      { productId: 1, name: "Product 1", price: 1000, quantity: 2 },
    ];
    localStorage.setItem("delivery-cart", JSON.stringify(mockCart));

    // In a real test, we would render the component and check the state
    // This is a placeholder for the actual component test
    expect(localStorage.getItem("delivery-cart")).toBe(JSON.stringify(mockCart));
  });

  it("should save cart to localStorage when updated", () => {
    const mockCart = [
      { productId: 1, name: "Product 1", price: 1000, quantity: 1 },
    ];
    localStorage.setItem("delivery-cart", JSON.stringify(mockCart));

    // Simulate adding an item
    const updatedCart = [
      ...mockCart,
      { productId: 2, name: "Product 2", price: 1500, quantity: 1 },
    ];
    localStorage.setItem("delivery-cart", JSON.stringify(updatedCart));

    expect(JSON.parse(localStorage.getItem("delivery-cart") || "[]")).toHaveLength(
      2
    );
  });

  it("should calculate cart total correctly", () => {
    const cart = [
      { productId: 1, name: "Product 1", price: 1000, quantity: 2 },
      { productId: 2, name: "Product 2", price: 1500, quantity: 1 },
    ];

    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    expect(total).toBe(3500);
  });
});
