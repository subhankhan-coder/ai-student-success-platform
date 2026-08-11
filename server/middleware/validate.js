const validator = require('validator');
const ApiError = require('../utils/apiError');

const isEmpty = (v) => v === undefined || v === null || String(v).trim() === '';

const rules = {
  required: (value, field) => (isEmpty(value) ? `${field} is required.` : null),
  email: (value, field) => (!isEmpty(value) && !validator.isEmail(value) ? `${field} must be a valid email.` : null),
  password: (value, field) =>
    !isEmpty(value) && !validator.isStrongPassword(value, { minLength: 8, minLowercase: 0, minUppercase: 0, minSymbols: 0 })
      ? `${field} must be at least 8 characters long.`
      : null,
  phone: (value, field) =>
    !isEmpty(value) && !validator.isMobilePhone(String(value), 'any') ? `${field} must be a valid phone number.` : null,
};

/**
 * validateBody({ email: ['required', 'email'], password: ['required', 'password'] })
 */
const validateBody = (schema) => (req, res, next) => {
  const errors = {};

  Object.entries(schema).forEach(([field, checks]) => {
    for (const check of checks) {
      const message = rules[check](req.body[field], field.charAt(0).toUpperCase() + field.slice(1));
      if (message) {
        errors[field] = message;
        break;
      }
    }
  });

  if (req.body.password && req.body.confirmPassword && req.body.password !== req.body.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  if (Object.keys(errors).length > 0) {
    throw new ApiError(400, 'Validation failed', errors);
  }

  next();
};

module.exports = { validateBody };
