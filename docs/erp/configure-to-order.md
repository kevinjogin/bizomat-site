# Configure to order (catalogue module 63)

Completed 10 Dec 2026 (owner's request: complete the partly built modules). Code: `apps/work/src/shared/erp-config.ts`
(the rules, shared by the server and the screen), `apps/work/src/worker/erp/configurator.ts` (API),
`apps/work/src/client/system/erp/Configurator.tsx` (on a base product's Overview); migration `0050_partly_built.sql`
(`erp_config_options`, `erp_config_values`, `erp_config_rules`, `erp_products.config_key`); tests
`apps/work/test/erp-configure.test.ts`.

- **Options** of a base product, in order, required or optional; **values** with a price change, a standard cost change,
  an SKU suffix and whether they are still offered.
- **Rules**: when option A has value x, option B *requires* one of some values, or *excludes* them; an optional message.
  A design whose rules name options or values that do not exist is refused.
- **Configuring**: a selection is checked (required options, offered values, every rule) and priced as it is chosen
  (`POST .../configure?preview=1`, any reader of products). Making it (`products.configure`: engineers, engineering
  approvers, sales managers, ERP administrators) makes a variant of the base product: number `<base>-C<nnn>`, name with
  the chosen labels, price and standard cost from the base plus the changes, SKU from the base plus the suffixes. The
  canonical configuration is stored in `config_key`, unique per base product, so the same choice finds the same variant
  (also when two people make it at the same moment).

Not built: a bill of materials or routing generated from a configuration (the variant has its own, added as usual), a
visual configurator, configuration inside the CRM's quotes. Options live on the base product only.
