class ApiError(Exception):
    """Business error returned as {"code", "message", "details"} (DJ-09)."""

    def __init__(self, status: int, code: str, message: str, details: dict | None = None):
        super().__init__(message)
        self.status = status
        self.code = code
        self.message = message
        self.details = details or {}
