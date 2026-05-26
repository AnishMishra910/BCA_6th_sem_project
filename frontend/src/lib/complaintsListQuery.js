export function buildComplaintsListUrl(page, limit, search, orderBy = "desc") {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    order_by: orderBy,
  });
  if (search) {
    params.set("search", search);
  }
  return `/complaints?${params.toString()}`;
}
