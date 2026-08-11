export const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value || '');

export const isValidPassword = (value) => (value || '').length >= 8;

export const isValidPhone = (value) => !value || /^[0-9+\-().\s]{7,20}$/.test(value);

export const validateRegisterForm = ({ name, email, password, confirmPassword, phone }) => {
  const errors = {};
  if (!name || !name.trim()) errors.name = 'Full name is required.';
  if (!email) errors.email = 'Email is required.';
  else if (!isValidEmail(email)) errors.email = 'Enter a valid email address.';
  if (!password) errors.password = 'Password is required.';
  else if (!isValidPassword(password)) errors.password = 'Password must be at least 8 characters.';
  if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match.';
  if (phone && !isValidPhone(phone)) errors.phone = 'Enter a valid phone number.';
  return errors;
};

export const validateLoginForm = ({ email, password }) => {
  const errors = {};
  if (!email) errors.email = 'Email is required.';
  else if (!isValidEmail(email)) errors.email = 'Enter a valid email address.';
  if (!password) errors.password = 'Password is required.';
  return errors;
};

export const validateResetForm = ({ password, confirmPassword }) => {
  const errors = {};
  if (!password) errors.password = 'Password is required.';
  else if (!isValidPassword(password)) errors.password = 'Password must be at least 8 characters.';
  if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match.';
  return errors;
};
