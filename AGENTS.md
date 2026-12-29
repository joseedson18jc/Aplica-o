# Instructions for AI tools

These cover `network-graph.html`, the NexaPay network graph. It is one self-contained page: no build step and no dependencies.

## This repository is public

Only add facts that anyone can read on a public web page. Never add leads, partner plans, competitor analysis, contact details, customer data or anything from an internal system. If you are unsure whether a fact is public, leave it out and say so.

## How to update the graph

The data is in four `<script>` blocks near the top of the page. The comment above them explains each column.

| Block | One line is |
| --- | --- |
| `nodes` | `id\|type\|region\|name\|place\|about\|sign\|size\|tags\|facts\|note` |
| `links` | `from>to\|label` |
| `more-info` | `node id\|heading\|one fact\|date\|https link\|language` |
| `steps` | the guide, as JSON |

1. Change only the lines the new information is about. Keep existing ids, because links, details and saved updates refer to them.
2. Give every new node at least one link.
3. Put each new fact in `more-info` with its date and the page it came from. Do not guess or round.
4. Write short, plain sentences. Write MQL, not ICP.
5. Do not use `|` inside a value. In `facts`, separate pairs with `;` and write each as `Label=Value`. `sign` has at most 3 characters. `tags` are words separated by spaces, with only a-z, 0-9 and hyphens.
6. If you change what a control does, update the matching guide step.
7. The questions that stay on screen are the `ask` list in the last step. Write each question and answer in English (`en`), Simplified Chinese (`zh`) and Brazilian Portuguese (`pt`).

Then run this. It must end with `OK`:

```
node network-graph.check.js
```

## Updates made in the page

“Update with AI” in the page saves accepted changes in the reader's browser, not in this file. To keep them for everyone, use “Copy the updated data” there and replace the contents of `nodes`, `links` and `more-info` with it.
