// config/site.ts
export const siteConfig = {
    name: "Lexora",
    description: "Learn Italian with interactive flashcards and translation exercises",
    url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    ogImage: "/og-image.png",
    links: {
        github: "https://github.com/...",
    },
    creator: {
        name: "Behnam Najafloo",
        url: "https://behnam.tech",
    },
};

export const dashboardConfig = {
    sidebarNav: [
        {
            title: "Dashboard",
            href: "/dashboard",
            icon: "dashboard",
        },
        {
            title: "Flashcards",
            href: "/flashcards",
            icon: "cards",
        },
        {
            title: "Translate",
            href: "/translate",
            icon: "translate",
        },
        {
            title: "Statistics",
            href: "/stats",
            icon: "stats",
        },
    ],
};

export const apiConfig = {
    rateLimit: {
        maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || "100"),
        windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || "900000"), // 15 minutes
    },
    pagination: {
        defaultLimit: 20,
        maxLimit: 100,
    },
};