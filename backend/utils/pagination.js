/**
 * Global pagination helpers.
 * All list endpoints accept ?page=1&limit=10 (limit clamped to 1..50,
 * page clamped to >= 1) and return pagination metadata in the standard
 * response envelope meta: { page, limit, total, totalPages }.
 */

export function parsePagination(query = {}) {
  const rawPage = Number(query.page);
  const page = Number.isInteger(rawPage) ? Math.max(1, rawPage) : 1;

  const rawLimit = Number(query.limit);
  let limit = 10;
  if (Number.isInteger(rawLimit)) {
    limit = Math.min(50, Math.max(1, rawLimit));
  }

  return { page, limit };
}

export function paginationMeta(total, page, limit) {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}

export async function paginateQuery(query, { page, limit }) {
  const [total, items] = await Promise.all([
    query.clone().countDocuments().exec(),
    query
      .skip((page - 1) * limit)
      .limit(limit)
      .lean()
      .exec(),
  ]);
  return {
    items,
    meta: paginationMeta(total, page, limit),
  };
}
