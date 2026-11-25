# Configure-to-order: what exists, and what must be decided before it is built

Phase 3 item 5 of the owner's brief of 25 Nov 2026 (catalogue module 63, "Product configuration and variant
management", partly built). The brief says to build it on the approved ERP roadmap and the existing product and
manufacturing architecture, and not to invent business rules where the specifications are insufficient. This note
records what the code already does and the requirements that are not specified anywhere in the repository, so the
owner can decide them. **Nothing of configure-to-order is built yet.**

## What exists today

- Product variants (ERP Release 1, `apps/work/src/worker/erp/products.ts`): a product family with variants by size,
  model, configuration, material, finish and options. Each variant is a product of its own with its own number, cost,
  revisions and bill of materials.
- Multi-level bills of materials on product revisions, released through change orders with segregation of duties
  (Release 1); routings with revisions (Release 3).
- Sales orders priced as Finance prices lines, with price lists (batch 2); make to order through a linked manufacturing
  order with job profitability (Release 5 part A).
- The catalogue's only specification is the gap "Configure-to-order rules" (`apps/work/src/shared/erp-catalogue.ts`,
  module 63). CAD Automation's configure-to-order (5.5) was deferred by the owner on 19 Nov 2026
  (`docs/cad/AUDIT-2026-11-20.md`).

## Decisions needed before building

1. **What a configuration makes.** Does a confirmed configuration create a new product (a variant with its own number,
   revision and bill of materials, as variants work today), or only a one-off bill of materials and routing on the sales
   order line and its manufacturing order? The first keeps traceability and costing as they are; the second avoids a
   product per order.
2. **Options and rules.** Which rule kinds are needed: one choice per option group, "requires", "excludes", numeric
   ranges (lengths, sizes) and formulas for quantities? Who maintains them (the engineering approver, under change
   control, or a sales manager)?
3. **Bill of materials and routing.** Is the configured bill of materials a base bill plus additions and removals per
   choice, or one bill with conditional lines? Do choices add operations or change their times on the routing?
4. **Price and cost.** Is the price a base price plus a price per choice, a price list, or cost plus margin? Is the
   cost worked out from the components' standard cost, their current average cost, or the routing's rates too?
5. **Approval.** Does a configuration need engineering approval before the sales order is confirmed (for example,
   choices outside the tested combinations)?
6. **Where it starts.** Sales orders only, or quotes in Finance and the CRM's deals too?
7. **CAD.** Should CAD Automation produce the configured model and drawing (the deferred 5.5), or is that separate?

Once these are decided, the existing records (products and variants, revisions, bills of materials, routings, sales
orders and manufacturing orders) carry most of the work; no rule will be invented before then.
