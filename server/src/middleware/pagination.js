function pagination(req, res, next) {
  const page = parseInt(req.query.page) || 1;
  const pageSize = parseInt(req.query.pageSize) || 10;

  req.pagination = {
    page: Math.max(1, page),
    pageSize: Math.min(100, Math.max(1, pageSize)),
    offset: (Math.max(1, page) - 1) * Math.min(100, Math.max(1, pageSize)),
  };

  next();
}

module.exports = pagination;
