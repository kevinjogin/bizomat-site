-- Purchase contracts and blanket purchase orders (batch B2; docs/erp/purchase-contracts.md). The contract itself is a
-- modules-framework record (erp_objects, object 'pc_contract'); a purchase order released under it names it here, so
-- what has been released against each agreed line is worked out from the purchase orders themselves, never copied.
ALTER TABLE erp_purchase_orders ADD COLUMN contract_id TEXT;
CREATE INDEX erp_purchase_orders_contract ON erp_purchase_orders(company_id, contract_id) WHERE contract_id IS NOT NULL;
