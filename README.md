# Fastest Bulk IBAN Checksum Validator in Node

Single-pass byte scanner (`main.ts`, plain JS run by Node 22): strips
spaces, uppercases a-z, validates length 15-34 and the
`[A-Z]{2}[0-9]{2}[A-Z0-9]+` shape, then checks mod-97 on the rearranged
IBAN with incremental remainder (digits x10, letters x100). Reads the
single `/input/<id>.in`, writes `/output/<id>.out` (stdin/stdout fallback
for the public sample). Empty/space-only lines answer `XX INVALID`.

Local checks: public sample matches; 715-line fuzz vs a Python reference
(incl. 200 generated IBANs, corruptions, accents, empty lines) all match;
214,500 lines in ~0.32s including Node start, under the 1.9s cap.

Validation is the brief's generic checksum only (length 15-34, shape,
mod-97); no per-country length table is applied, per the brief. Only
the space character is stripped: a tab makes its line INVALID. CRLF,
a lone CR, a missing final LF, and a leading UTF-8 BOM are handled.
