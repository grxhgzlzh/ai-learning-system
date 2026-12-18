function success(res, data = null, message = 'success') {
  res.json({
    code: 0,
    message,
    data,
    timestamp: Date.now(),
  });
}

function paginated(res, list, total, page, pageSize) {
  res.json({
    code: 0,
    message: 'success',
    data: {
      list,
      total,
      page: parseInt(page),
      pageSize: parseInt(pageSize),
      totalPages: Math.ceil(total / pageSize),
    },
    timestamp: Date.now(),
  });
}

module.exports = { success, paginated };
