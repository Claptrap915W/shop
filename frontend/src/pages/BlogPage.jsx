import { Link } from 'react-router-dom'

export default function BlogPage() {
    return (
        <section>
            <header>
                <h1>Latest Fashion Trends 2026</h1>
                <p className="muted">By Admin | June 06, 2026 | Fashion, Style</p>
            </header>
            <div className="blog-layout">
                <article>
                    <div className="blog-figure" aria-hidden="true">NOVA</div>
                    <p>
                        Fashion is not just about clothing. It is a way to express yourself, show your
                        personality, and feel confident every single day. At Nova, we believe that every
                        outfit tells a story, and you deserve to wear something that truly represents you.
                    </p>
                    <p>
                        This year, the fashion world is focusing on individuality, comfort, and high-quality
                        materials. From casual daily wear to elegant formal outfits, you can find everything
                        you need at Nova.
                    </p>
                    <h2>How to Find Your Perfect Style</h2>
                    <p>
                        Finding your personal style can be easy. Just choose clothes that make you feel
                        comfortable, match your lifestyle, and reflect who you are. Don’t just follow
                        trends — create your own.
                    </p>
                    <ul>
                        <li>Choose high-quality fabrics</li>
                        <li>Wear colors that suit you</li>
                        <li>Keep your outfits simple but stylish</li>
                        <li>Express your true personality</li>
                        <li>Always feel confident</li>
                    </ul>
                    <p>
                        At Nova, we are here to help you redefine fashion with style, quality, and
                        individuality. Wear what defines you.
                    </p>
                </article>
                <aside className="blog-side">
                    <h2>In the shop</h2>
                    <p className="muted">Pieces you can actually check out.</p>
                    <p><Link to="/products">Browse Shop</Link></p>
                    <p><Link to="/about">About Nova</Link></p>
                </aside>
            </div>
        </section>
    )
}
