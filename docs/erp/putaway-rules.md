# Putaway rules

Batch B2 (17 Dec 2026). Code: `apps/work/src/worker/erp/putaway.ts` (the suggestion and the rules' routes; the
replenishment code in `replenish.ts` re-exports `putawayFor` for older callers), the location capacity in
`apps/work/src/worker/erp/inventory.ts`, the screen `apps/work/src/client/system/erp/Putaway.tsx` (Warehouse, Stock,
Putaway rules) and the Capacity column on a warehouse's locations (`Inventory.tsx`); migration
`0064_erp_putaway_rules.sql` (`erp_locations.capacity`, `erp_putaway_rules`); tests `apps/work/test/erp-putaway.test.ts`.
Catalogue module 49 (Putaway and warehouse location management), on the Inventory module's existing switch: no new flag.

## Where received goods go

When a goods receipt line has no location chosen, the server works one out, in this order. The first that gives a
place wins.

| Step | What it looks at | Notes |
| --- | --- | --- |
| 1. Default location | The product's Usual location (stock settings) | A person chose it for this product, so it comes before every rule |
| 2. Putaway rules | The company's active rules, from the top | The first rule that matches the product and finds a place with room |
| 3. Where it is stored the most | Open normal and finished goods locations holding the product | As before this release |
| 4. Receiving area | The first open receiving location | As before this release |

Nothing found: the receipt asks the person to choose (as before).

## A rule

| Field | Values |
| --- | --- |
| For | Every product; a product type (services are refused: they are not stocked); a category or a family (compared without case) |
| Location | An open location of the company, usually a zone or a rack; its warehouse is stored with the rule |
| Puts away | In this location (`fixed`); With the same product, inside it (`with_product`: the place holding the most of it); Where there is most free space, inside it (`free_space`: only places with a capacity) |
| Active | Paused rules are passed over |

"Inside it" means the location and every open location under it in the tree (at most ten levels). Quarantine, work in
progress and dispatch locations are never chosen; a fixed rule on one, or a rule of any kind pointing into one, is
refused.

## Capacity and room

A location may have a capacity in stock units of any product (`erp_locations.capacity`, empty for no limit). Free space
is the capacity less everything on hand there. When the quantity is known (a receipt line's quantity in the stock unit,
after any unit conversion; Try a product's quantity), a place is passed over unless its free space covers all of it; a
rule that finds no such place is passed over and the next one is tried. Without a quantity, any free space will do.

Capacity guides putaway only. A move, a receipt or an adjustment to a location a person chose is never refused for
capacity. Several lines of one receipt are each worked out from the stock before that receipt, so two lines of one
receipt can be suggested the same nearly full bin. Capacity by volume or weight is not built.

## Who

| Action | Permission | Why |
| --- | --- | --- |
| See the rules, Try a product | `inventory.view` | Reading only |
| Add, change, pause, move, archive a rule; set a capacity | `inventory.setup` (warehouse manager, ERP administrator) | Set-up, like warehouses and locations |

Rules move no stock and value nothing, so they need no second person. Every change is an `erp_events` row
(`putaway_rule.created`, `.updated`, `.moved`, `.archived`; `location.updated` for a capacity). A move swaps the order
numbers of two rules only if both still hold the numbers read, so two people moving rules at once never leave a gap or a
duplicate. A company has at most 200 rules.

## Routes

All under `/api/erp/c/<company>`, company-scoped:

- `GET /inventory/putaway-rules`: the rules in order, the choices (types, the categories and families the company's
  products use) and whether the person may set them up.
- `POST /inventory/putaway-rules`, `PATCH /inventory/putaway-rules/:id` (`archived: true` archives),
  `POST /inventory/putaway-rules/:id/move` (`direction: up | down`).
- `GET /inventory/putaway?productIds=` (the receipt screen's suggestions, unchanged) and
  `GET /inventory/putaway/try?productId=&qty=&warehouseId=`: the suggestion with each step tried and what it found.
- `POST /locations` and `PATCH /locations/:id` take `capacity` (a number from zero, or null).

## Not built

- Capacity by volume, weight or pallet positions, and mixing rules (one product per bin).
- Directed putaway tasks on the warehouse screen (the receiving person still confirms the location).
- Rules for returns, production output and transfers: they keep choosing their location as before.
