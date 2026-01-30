-- Migration to add tracking columns to products table
ALTER TABLE products
ADD COLUMN created_by VARCHAR(255),
ADD COLUMN updated_by VARCHAR(255);

-- Also add tracking to user table for consistency
ALTER TABLE user
ADD COLUMN updated_by VARCHAR(255);