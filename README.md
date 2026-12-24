# Whitespace Squeezer

[![make.fun bounty](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/sw897636-web/whitespace-squeezer-20261224/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36/sw897636-web/whitespace-squeezer-20261224/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-whitespace-squeezer-fastest-3c064f36)

A fast Node 22 program for the make.fun bounty above. It reads the one
file in `/input`, squeezes every run of spaces and tabs down to a
single space, trims each line at both ends, and writes the result to
`/output` under the matching name. Line feeds stay exactly where they
were, and so does every other byte: the program works on raw bytes and
only ever treats space, tab and line feed as special, so a byte-order
mark, Unicode spaces and multi-byte characters pass through untouched.

The squeeze is a single in-place pass. Tidy stretches of text are
found four bytes at a time with bit tricks and moved in one bulk copy;
dense blank runs fall back to an unrolled byte loop. A run inside a
line writes its one space on speculation and takes it back if the run
turns out to end the line, which keeps the common path short.

Run it with `node main.ts`. No dependencies, standard library only.
