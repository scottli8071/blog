export const paginate = (req, res, next) => {
  req.pagination = {
    page: Math.max(1, parseInt(req.query.page) || 1),
    limit: Math.min(50, Math.max(1, parseInt(req.query.limit) || 10)),
  };
  req.pagination.offset = (req.pagination.page - 1) * req.pagination.limit;
  next();
};

export const getPaginationResponse = (count, page, limit) => {
  return {
    page,
    limit,
    total: count,
    totalPages: Math.ceil(count / limit),
  };
};
