// Links to pages that show one record. Records created in the browser (orders, bookings, new
// products) can't have pre-built pages on a static host such as GitHub Pages, so those pages
// read the id from the query string. Always build these links with the helpers below.
const withQuery = (path: string, key: string, value: string) => `${path}?${key}=${encodeURIComponent(value)}`;

export const orderPath = (id: string) => withQuery("/order", "id", id);
export const trackPath = (id?: string) => (id ? withQuery("/track", "id", id) : "/track");
export const adminOrderPath = (id: string) => withQuery("/admin/orders/view", "id", id);
