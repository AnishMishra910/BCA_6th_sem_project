export const CacheKeys = {
    categories: () => 'categories',

    categoryById: (id: number) => `categories:${id}`,

    complaints: () => 'complaints',

    complaintsByUser: (userId: number) => `complaints:user:${userId}`,

    complaintsByCategory: (categoryId: number) =>
        `complaints:category:${categoryId}`,

    dashboard: {
        complaintsByCategory: () => 'dashboard:complaints-by-category',
        stats: () => 'dashboard:stats',
    },
};
