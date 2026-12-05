# Changelog

## 0.3.0

- New `namespacePrefix` option (default `eve_agent`, same validation) names the prefix of the Supermemory v5 namespaces the provider derives. All calls use the v5 `/ns/{namespace}/...` routes.
- `containerTagPrefix` still works as a deprecated alias for `namespacePrefix` and warns once per process. Setting both to different values fails option validation.
