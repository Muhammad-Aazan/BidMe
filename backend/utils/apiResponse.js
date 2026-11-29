/**
 * Standard uniform API response utilities
 */

export const sendResponse = (res, statusCode, success, message, data = null, meta = null) => {
  const response = {
    success,
    message
  };

  if (data !== null && data !== undefined) {
    response.data = data;
  }

  if (meta !== null && meta !== undefined) {
    response.meta = meta;
  }

  return res.status(statusCode).json(response);
};

export const sendSuccess = (res, message = 'Success', data = null, statusCode = 200) => {
  return sendResponse(res, statusCode, true, message, data);
};

export const sendCreated = (res, message = 'Resource created successfully', data = null) => {
  return sendResponse(res, 201, true, message, data);
};

export const sendPaginated = (res, message, data, page, limit, total) => {
  const totalPages = Math.ceil(total / limit) || 1;
  const meta = {
    page: parseInt(page, 10),
    limit: parseInt(limit, 10),
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1
  };

  return sendResponse(res, 200, true, message, data, meta);
};
