export function SearchIcon({ title = 'Search' }) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden={title ? undefined : true}>
            {title ? <title>{title}</title> : null}
            <circle cx="11" cy="11" r="6" />
            <path d="M20 20l-4.2-4.2" />
        </svg>
    )
}

export function HeartIcon({ title = 'Favourites' }) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden={title ? undefined : true}>
            {title ? <title>{title}</title> : null}
            <path d="M12 20s-7-4.4-9.2-8.2C1 9.2 2.2 6 5.4 6c1.8 0 3 1.2 3.6 2.2C9.6 7.2 10.8 6 12.6 6c3.2 0 4.4 3.2 2.6 5.8C19 15.6 12 20 12 20z" />
        </svg>
    )
}

export function BagIcon({ title = 'Cart' }) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden={title ? undefined : true}>
            {title ? <title>{title}</title> : null}
            <path d="M6 8h12l-1 12H7L6 8z" />
            <path d="M9 8V6.5A3 3 0 0 1 15 6.5V8" />
        </svg>
    )
}
