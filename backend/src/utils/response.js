/**
 * Consistent JSON response envelope helper:
 * { success, data, meta, error }
 */
export function sendSuccess(res, data = null, { statusCode = 200, meta = null } = {}) {
  return res.status(statusCode).json({
    success: true,
    data,
    meta,
    error: null,
  });
}

export default { sendSuccess };
