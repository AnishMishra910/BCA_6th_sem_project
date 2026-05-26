export function buildAssignmentsListUrl(page, limit, search, orderBy = "desc") {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    order_by: orderBy,
  });
  if (search) {
    params.set("search", search);
  }
  return `/assignments?${params.toString()}`;
}
