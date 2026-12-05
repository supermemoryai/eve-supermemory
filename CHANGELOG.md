# Changelog

## 0.3.0

- New `namespacePrefix` option (default `eve_agent`, same validation) names the prefix of the Supermemory v5 namespaces the provider derives. All calls use the v5 `/ns/{namespace}/...` routes.
- **Breaking:** `containerTagPrefix` is removed. Rename it to `namespacePrefix` with the same value to keep reading the same memory; an unrenamed option is ignored and the default `eve_agent` applies.
