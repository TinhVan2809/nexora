-- Apply once to existing databases before deploying variant CRUD changes.
ALTER TABLE product_variants
  ADD COLUMN specifications JSON DEFAULT NULL AFTER gpu;
