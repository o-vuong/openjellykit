# image-density

The DPI a JPEG or PNG records: how large its pixels print. Reads it and rewrites it without
touching the picture. Pure functions over bytes. Import from `@/engines/image-density`.

| Function             | Does                                                                                                                                               |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `setDpi(bytes, dpi)` | A copy of the file that records `dpi`: JFIF and EXIF for JPEG, pHYs for PNG, added where missing. Throws a `ToolError` for other or damaged files. |
| `readDensity(bytes)` | What the file records now, per place it can be recorded.                                                                                           |
| `effectiveDpi(info)` | The DPI a typical reader would report, or null.                                                                                                    |
| `formatOf(bytes)`    | `'jpeg'`, `'png'` or null.                                                                                                                         |
