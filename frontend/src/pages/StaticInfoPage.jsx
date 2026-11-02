import { Link } from 'react-router-dom'

const PAGES = {
    faqs: {
        title: 'Hi! How can we help you?',
        blocks: [
            {
                heading: 'How can I contact customer support?',
                body: 'If your order has not yet shipped, you can contact us to change your shipping address. If your order has already shipped, we may not be able to change the address.',
            },
            {
                heading: 'How can I track my order?',
                body: 'Once your order has shipped, you will receive a tracking number via email. You can use this tracking number to track your order on our website or on the carrier\'s website.',
            },
            {
                heading: 'Can I cancel my order?',
                body: 'If your order has not yet shipped, you can cancel it by contacting us. If your order has already shipped, you will need to follow our return policy.',
            },
            {
                heading: 'Do you offer gift wrapping?',
                body: 'Yes, we offer gift wrapping for an additional fee. You can select this option during checkout.',
            },
        ],
    },
    payment: {
        title: 'Payment Policy',
        blocks: [
            {
                heading: '1. Accepted Payment Methods',
                body: 'We support the following payment options: Credit Card, Debit Card, Online Bank Transfer and Digital Wallet. All transactions are secured and encrypted to protect your payment information.',
            },
            {
                heading: '2. Payment Process',
                body: 'After you complete your order, you will be redirected to the secure payment page. Please finish payment within 24 hours, otherwise your order will be automatically canceled.',
            },
            {
                heading: '3. Payment Security',
                body: 'We do not store your full card details on our server. All payment data is processed by certified payment providers.',
            },
            {
                heading: '4. Refund & Payment Rules',
                body: 'Refunds will be returned to your original payment account within 3-7 working days after approval. Partial payment or installment is not supported for current orders.',
            },
        ],
    },
    shipping: {
        title: 'Shipping Information',
        blocks: [
            {
                heading: '1. Shipping Destinations',
                body: 'We currently ship within Hong Kong. For other destinations, check the shipping fee and delivery time during checkout.',
            },
            {
                heading: '2. Delivery Time',
                body: 'Standard shipping is 3-5 business days after processing. Express shipping is 1-2 business days. Processing takes 1-2 business days excluding weekends and holidays.',
            },
            {
                heading: '3. Order Tracking',
                body: 'Once your order is shipped, you will receive a confirmation email with a tracking number. You can also check status on the Orders page.',
            },
        ],
    },
    returns: {
        title: 'Return & Refund Policy',
        blocks: [
            {
                heading: '1. Return Eligibility',
                body: 'Items must be unused, unwashed, and in original packaging with tags. Request a return within 7 calendar days of receiving the order. Custom items are non-returnable unless defective.',
            },
            {
                heading: '2. How to Request a Return',
                body: 'Open your order history, tell us the reason, and wait for a return confirmation. After we receive and inspect the item, we process the refund or exchange.',
            },
            {
                heading: '3. Refund Information',
                body: 'Refunds go back to the original payment method within 3-5 business days after inspection. Return shipping is on the customer unless we sent the wrong item.',
            },
        ],
    },
}

export default function StaticInfoPage({ kind }) {
    const page = PAGES[kind] ?? PAGES.faqs

    return (
        <section className="info-page">
            <h1>{page.title}</h1>
            {page.blocks.map((block) => (
                <article key={block.heading}>
                    <h2>{block.heading}</h2>
                    <p className="muted">{block.body}</p>
                </article>
            ))}
            <p>
                <Link to="/" className="button-link">Back to Home</Link>
            </p>
        </section>
    )
}
