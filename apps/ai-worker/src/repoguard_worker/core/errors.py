class ConfigError(Exception):
    """Raised when required configuration is missing."""


class StructuredOutputError(Exception):
    """Raised when the LLM keeps returning invalid structured output."""