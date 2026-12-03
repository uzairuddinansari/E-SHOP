import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import toast from "react-hot-toast";
import "../../public/stylesheets/Article.css";

const BRAND = "BASTA COLLECTION";

const formatPrice = (amount) => `Rs. ${Number(amount).toLocaleString("en-PK")}`;

function Article() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [qty, setQty] = useState(1);
    const [adding, setAdding] = useState(false);

    useEffect(() => {
        api
            .get(`/article/${id}`)
            .then((res) => setProduct(res.data))
            .catch((err) => console.log(err))
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) {
        return (
            <div className="article-page">
                <p>Loading product...</p>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="article-page">
                <h2>Product not found</h2>
                <button className="article-back" onClick={() => navigate(-1)}>
                    ← Go Back
                </button>
            </div>
        );
    }

    const discount = product.discount || 0;
    const finalPrice = Math.round(product.price - (product.price * discount) / 100);

    const addToCart = async () => {
        if (adding || !product) return;
        setAdding(true);
        try {
            await api.get(`/add/products/${product._id}?qty=${qty}`);
            toast.success(`${qty} × ${product.name} added to bag`);
        } catch (err) {
        } finally {
            setAdding(false);
        }
    };

    const cardColors = {
        "--card-bg": product.bgColor,
        "--card-panel": product.panelColor,
        "--card-text": product.textColor,
    };

    return (
        <main className="article-page">
            <button className="article-back" onClick={() => navigate(-1)}>
                ← Back to Shop
            </button>

            <section className="article-container">
                {/* ---------- LEFT: colour wala card ---------- */}
                <div className="article-card" style={cardColors}>
                    <div className="article-image">
                        <img src={product.image} alt={product.name} />
                    </div>

                    <div className="article-card-footer">
                        <strong>{product.name}</strong>
                        <span>{formatPrice(finalPrice)}</span>
                    </div>
                </div>

                {/* ---------- RIGHT: khuli details, koi box nahi ---------- */}
                <div className="article-details">
                    <span className="article-label">{BRAND}</span>

                    <h1>{product.name}</h1>

                    <div className="article-prices">
                        <h2>{formatPrice(finalPrice)}</h2>

                        {discount > 0 && (
                            <>
                                <del>{formatPrice(product.price)}</del>
                                <span className="article-discount">{discount}% OFF</span>
                            </>
                        )}
                    </div>

                    <div className="article-description">
                        <h3>Product Description</h3>
                        <p>{product.article || "No description available."}</p>
                    </div>

                    <div className="article-actions">
                        <div className="article-qty" aria-label="Quantity">
                            <button
                                type="button"
                                className="article-qty-btn"
                                onClick={() => setQty((q) => Math.max(1, q - 1))}
                                disabled={qty <= 1 || adding}
                                aria-label="Decrease quantity"
                            >
                                −
                            </button>
                            <span className="article-qty-val">{qty}</span>
                            <button
                                type="button"
                                className="article-qty-btn"
                                onClick={() => setQty((q) => Math.min(100, q + 1))}
                                disabled={adding}
                                aria-label="Increase quantity"
                            >
                                +
                            </button>
                        </div>

                        <button
                            type="button"
                            className="article-buy"
                            onClick={addToCart}
                            disabled={adding}
                        >
                            {adding ? "Adding..." : `Add to Cart (${formatPrice(finalPrice * qty)})`}
                        </button>

                        <button
                            type="button"
                            className="article-bag-link"
                            onClick={() => navigate("/cart")}
                        >
                            Explore Your Bag
                        </button>
                    </div>
                </div>
            </section>
        </main>
    );
}

export default Article;