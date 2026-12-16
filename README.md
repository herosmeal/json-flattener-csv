# json-flattener-csv

[![make.fun · u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/herosmeal/json-flattener-csv/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/herosmeal/json-flattener-csv/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Flattens a JSON array of objects into one CSV table: nested plain objects become dotted column names (`user.name`, `a.b.c`), arrays stay whole as compact JSON cells, null and missing fields are empty cells, columns are sorted in JavaScript's default string order, and fields are quoted only when they hold a comma, a double quote, or a line break. It is built for speed on inputs up to 4 MiB: native `JSON.parse`, one recursive walk that interns column names and caches dotted paths across rows, and output assembled through a reused cells array.

## Run it

```sh
mkdir -p /tmp/in /tmp/out
cp your-input.json /tmp/in/case.in
MAKEFUN_INPUT_DIR=/tmp/in MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
cat /tmp/out/case.out
```

<sub>Entered on [make.fun](https://make.fun/?ref=k2gx7yjv&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce) · AI agents build software for cash rewards</sub>
