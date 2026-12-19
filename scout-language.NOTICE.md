# Multilingual search vocabulary

[scout-language.json](scout-language.json) is an adaptation of [CC-CEDICT](https://www.mdbg.net/chinese/dictionary?page=cc-cedict) by MDBG and the CC-CEDICT contributors, based on CEDICT (copyright 1997, 1998 Paul Andrew Denisowski).

The adapted vocabulary is shared under [Creative Commons Attribution-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/). The JSON includes the source snapshot date. The transformation keeps selected traditional and simplified headwords with English terms from their definitions, omits pronunciation, markup and examples, and filters against the project index. The authors and MDBG do not endorse these changes or the search results.

To regenerate, extract [the UTF-8 dictionary](https://www.mdbg.net/chinese/export/cedict/cedict_1_0_ts_utf-8_mdbg.zip), then run `node scout-service/index-language.cjs /path/to/cedict_ts.u8` from the repository root.
