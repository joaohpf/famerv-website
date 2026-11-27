(function () {
  class ApiError extends Error {
    constructor(message, { status = 0, code = 'network_error', details = null } = {}) {
      super(message);
      this.name = 'ApiError';
      this.status = status;
      this.code = code;
      this.details = details;
    }
  }

  window.FamervApiError = ApiError;
})();
