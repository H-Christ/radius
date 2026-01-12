/**
 * User-friendly error handler to prevent leaking database structure
 */
export const getUserFriendlyError = (error: unknown): string => {
  // Log full error for debugging (in production, send to logging service)
  console.error('Application error:', error);
  
  if (!error) return 'An unexpected error occurred';
  
  const errorObj = error as { code?: string; message?: string };
  const errorCode = errorObj.code;
  const errorMessage = errorObj.message?.toLowerCase() || '';
  
  // Map specific database errors to user-friendly messages
  if (errorCode === '23505') {
    return 'This action has already been completed';
  }
  
  if (errorCode === '23503') {
    return 'The requested resource does not exist';
  }
  
  if (errorMessage.includes('row-level security')) {
    return 'You do not have permission to access this resource';
  }
  
  if (errorMessage.includes('foreign key')) {
    return 'The requested resource does not exist';
  }
  
  if (errorMessage.includes('not found') || errorMessage.includes('no rows')) {
    return 'Resource not found';
  }
  
  if (errorMessage.includes('jwt') || errorMessage.includes('token')) {
    return 'Your session has expired. Please sign in again';
  }
  
  if (errorMessage.includes('network') || errorMessage.includes('fetch')) {
    return 'Network error. Please check your connection';
  }
  
  if (errorMessage.includes('invalid login') || errorMessage.includes('invalid password')) {
    return 'Invalid email or password';
  }
  
  if (errorMessage.includes('already registered') || errorMessage.includes('user already')) {
    return 'An account with this email already exists';
  }
  
  // Generic fallback - never expose raw error messages
  return 'An error occurred. Please try again or contact support if the problem persists';
};
