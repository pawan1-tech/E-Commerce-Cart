import React, { useEffect, useMemo, useState } from 'react';
import Button from './components/ui/Button.jsx';
import { Card, CardHeader, CardFooter } from './components/ui/Card.jsx';
import Input from './components/ui/Input.jsx';
import Modal from './components/ui/Modal.jsx';

function useApi() {
  // Use Vite env var when available; fallback to port 5000 (backend start.sh default)
  const base = import.meta.env.VITE_API_BASE || 'http://localhost:5000';
  return useMemo(() => ({
    async getProducts() {
      const res = await fetch(`${base}/api/products`);
      if (!res.ok) throw new Error('Failed to load products');
      return res.json();
    },
    async getCart() {
      const res = await fetch(`${base}/api/cart`);
      if (!res.ok) throw new Error('Failed to load cart');
      return res.json();
    },
    async addToCart(productId, qty) {
      const res = await fetch(`${base}/api/cart`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, qty })
      });
      if (!res.ok) throw new Error('Failed to add to cart');
      return res.json();
    },
    async removeFromCart(id) {
      const res = await fetch(`${base}/api/cart/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to remove from cart');
      return res.json();
    },
    async checkout(name, email) {
      const res = await fetch(`${base}/api/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email })
      });
      if (!res.ok) {
        const msg = await res.json().catch(() => ({}));
        throw new Error(msg.message || 'Checkout failed');
      }
      return res.json();
    }
  }), []);
}

function ProductCard({ product, onAdd }) {
  return (
    <Card className="flex flex-col">
      <img src={product.image} alt={product.title} className="h-40 w-full object-cover rounded-md" />
      <div className="mt-3 font-semibold line-clamp-2">{product.title}</div>
      <div className="mt-1 text-indigo-600 font-bold">${product.price.toFixed(2)}</div>
      <div className="mt-auto">
        <Button onClick={() => onAdd(product.id)} className="w-full">Add to Cart</Button>
      </div>
    </Card>
  );
}

function CartItemRow({ item, onChangeQty, onRemove }) {
  return (
    <div className="flex items-center gap-3 py-3">
      <img src={item.image} alt={item.title} className="h-12 w-12 rounded object-cover" />
      <div className="flex-1">
        <div className="font-medium">{item.title}</div>
        <div className="text-sm text-gray-500">${item.price.toFixed(2)}</div>
      </div>
      <Input
        type="number"
        min="1"
        className="w-20"
        value={item.qty}
        onChange={(e) => onChangeQty(item.productId, Number(e.target.value))}
      />
      <div className="w-20 text-right font-semibold">${(item.price * item.qty).toFixed(2)}</div>
      <Button variant="ghost" onClick={() => onRemove(item.id)} className="text-red-600">Remove</Button>
    </div>
  );
}

function CheckoutModal({ isOpen, onClose, onSubmit, total }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [receipt, setReceipt] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      const resp = await onSubmit(name, email);
      setReceipt(resp.receipt);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      {!receipt ? (
        <div className="space-y-4">
          <div className="text-lg font-semibold">Checkout</div>
          <form onSubmit={handleSubmit} className="space-y-3">
            <Input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
            <Input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600">Total</span>
              <span className="font-semibold">${total.toFixed(2)}</span>
            </div>
            {error ? <div className="text-red-600 text-sm">{error}</div> : null}
            <div className="flex gap-2 justify-end pt-2">
              <Button variant="ghost" onClick={onClose}>Cancel</Button>
              <Button type="submit">Pay</Button>
            </div>
          </form>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="text-lg font-semibold">Receipt</div>
          <div className="text-sm">Thank you, <span className="font-medium">{receipt.name}</span>!</div>
          <div className="text-sm">Total paid: <span className="font-semibold">${receipt.total.toFixed(2)}</span></div>
          <div className="text-sm text-gray-600">Timestamp: {new Date(receipt.timestamp).toLocaleString()}</div>
          <div className="flex justify-end pt-2">
            <Button onClick={onClose}>Close</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

export default function App() {
  const api = useApi();
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCheckout, setShowCheckout] = useState(false);

  async function refreshCart() {
    const c = await api.getCart();
    setCart(c);
  }

  useEffect(() => {
    (async () => {
      try {
        const [p, c] = await Promise.all([api.getProducts(), api.getCart()]);
        setProducts(p);
        setCart(c);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [api]);

  async function handleAdd(productId) {
    try {
      const existing = cart.items.find((i) => i.productId === productId);
      const qty = existing ? existing.qty + 1 : 1;
      await api.addToCart(productId, qty);
      await refreshCart();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleChangeQty(productId, qty) {
    try {
      if (qty < 1) qty = 1;
      await api.addToCart(productId, qty);
      await refreshCart();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRemove(id) {
    try {
      await api.removeFromCart(id);
      await refreshCart();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCheckout(name, email) {
    const resp = await api.checkout(name, email);
    await refreshCart();
    return resp;
  }

  return (
    <div className="min-h-full">
      <header className="sticky top-0 bg-white/80 backdrop-blur border-b z-10">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="font-bold text-xl">Vibe Commerce</div>
          <div className="text-sm text-gray-600">Cart: <span className="font-semibold">${cart.total.toFixed(2)}</span></div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold">Products</h2>
          </div>
          {loading ? (
            <div className="text-gray-600">Loading...</div>
          ) : error ? (
            <div className="text-red-600">{error}</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} onAdd={handleAdd} />
              ))}
            </div>
          )}
        </section>

        <aside className="lg:col-span-1">
          <Card>
            <CardHeader title={`Cart`} subtitle={`${cart.items.length} item${cart.items.length !== 1 ? 's' : ''}`} />

            {cart.items.length === 0 ? (
              <div className="p-6 text-center text-gray-600">
                <div className="mb-2">Your cart is empty.</div>
                <Button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} variant="ghost">
                  Continue shopping
                </Button>
              </div>
            ) : (
              <div className="divide-y max-h-64 overflow-y-auto">
                {cart.items.map((it) => (
                  <div key={it.id} className="px-4 py-3">
                    <CartItemRow item={it} onChangeQty={handleChangeQty} onRemove={handleRemove} />
                  </div>
                ))}
              </div>
            )}

            <CardFooter>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-gray-600">Subtotal</div>
                  <div className="font-semibold text-lg">${cart.total.toFixed(2)}</div>
                </div>
                <div className="w-1/2">
                  <Button
                    onClick={() => setShowCheckout(true)}
                    disabled={cart.items.length === 0}
                    className="w-full"
                  >
                    Checkout
                  </Button>
                </div>
              </div>
            </CardFooter>
          </Card>
        </aside>
      </main>

      <CheckoutModal
        isOpen={showCheckout}
        onClose={() => setShowCheckout(false)}
        onSubmit={handleCheckout}
        total={cart.total}
      />
    </div>
  );
}


